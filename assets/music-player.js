/* ============================================================
   mickeytravelnote.kr · 플레이리스트 음악 플레이어 (모든 페이지 공용)
   스타일: assets/music-player.css

   ▶ 곡 추가하는 법 (2단계)
     1) assets/ 에 MP3 파일을 넣는다.  예) assets/miyajima-ambient.mp3
     2) 아래 PLAYLIST 배열에 객체 한 줄만 추가한다.
        { id: 'miyajima-ambient', title: 'Miyajima Ambient', short: 'Miyajima', mood: 'Ambient', src: '/assets/miyajima-ambient.mp3' },
     (short 는 모바일에서 보이는 짧은 이름, mood 는 설명용 메타 정보)

   ▶ 페이지 이동 시 이어 듣기
     - localStorage 'mt-music-state-v1' 에 { trackIndex, currentTime, isPlaying, volume, updatedAt } 저장.
     - timeupdate(1초 throttle), play, pause, ended, beforeunload/pagehide, visibilitychange(hidden) 시 저장.
     - 새 페이지 로드 시 트랙·재생 위치 복원. 재생 중이었으면 자동 play() 시도.
     - 모바일 자동재생 정책으로 막히면 '탭하여 이어 듣기' 배지를 띄우고,
       화면 아무 곳이나 첫 탭/클릭/키 입력에 바로 이어 재생한다. (1회성 리스너)
     - 6시간 이상 지난 상태는 자동 이어 듣기 대상에서 제외한다.

   ▶ 공개 API: window.MTMusic.play() / pause() / toggle() / next() / prev() / isPlaying() / getState()
     (정식 오픈 팝업의 '음악과 함께 둘러보기' 버튼이 play() 를 호출)
   ============================================================ */
(function () {
  'use strict';

  /* ▼▼▼ 플레이리스트 — 곡 추가는 여기에 한 줄만 ▼▼▼ */
  var PLAYLIST = [
    { id: 'winter-lounge', title: 'Winter Lounge Beats', short: 'Winter Lounge', mood: 'Christmas Lounge', src: '/assets/christmas-upbeat-lounge.mp3' },
    { id: 'evening-cafe', title: 'Evening Café Jazz', short: 'Evening Café', mood: 'Evening Bossa Lounge', src: '/assets/evening-cafe-jazz.mp3' }
  ];
  /* ▲▲▲ 플레이리스트 ▲▲▲ */

  var STORAGE_KEY = 'mt-music-state-v1';
  var DEFAULT_VOLUME = 0.32;
  var MIN_VOLUME = 0.05;
  var MAX_VOLUME = 0.9;
  var FADE_IN_MS = 1800;
  var FADE_IN_RESUME_MS = 900;
  var FADE_OUT_MS = 550;
  var SAVE_THROTTLE_MS = 1000;
  var STATE_TTL_MS = 6 * 60 * 60 * 1000;
  var RESUME_EVENTS = ['pointerdown', 'touchstart', 'click', 'keydown'];
  /* ‹ › 셰브런 — 폰트 상관없이 어느 페이지에서나 같은 모양으로 */
  var SVG_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9.5 5.5 16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var audio = null;
  var pill = null;
  var playBtn = null;
  var prevBtn = null;
  var nextBtn = null;
  var nameEl = null;
  var nameShortEl = null;
  var stateEl = null;
  var countEl = null;
  var resumeBadge = null;
  var rafId = null;
  var fade = null;
  var trackIndex = 0;
  var wantsPlaying = false;   /* 사용자의 재생 의사 — 자동재생 대기 중에도 true 유지 */
  var pendingResume = false;  /* 자동재생 차단 → 첫 탭/클릭으로 이어 듣기 대기 */
  var resumeInFlight = false;
  var volumeLevel = DEFAULT_VOLUME;
  var lastKnownTime = 0;
  var pendingSeek = null;
  var lastSavedAt = 0;
  var gestureArmed = false;
  var playToken = 0;
  var reducedMotion = false;

  /* ---------- util ---------- */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function normalizeIndex(i) {
    var n = PLAYLIST.length;
    if (!n) return 0;
    i = parseInt(i, 10);
    if (!isFinite(i)) i = 0;
    return ((i % n) + n) % n;
  }

  function track() { return PLAYLIST[trackIndex] || PLAYLIST[0]; }

  function readReducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  function lGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  /* KO·EN·中文 문구 — assets/i18n.js (MTI18n) 가 있으면 사용, 없으면 한국어 기본값 */
  function tr(key, fallback, vars) {
    try {
      var I = window.MTI18n;
      if (I && typeof I.t === 'function') {
        var v = I.t(key, vars || null, fallback);
        if (v && v !== key) return v;
      }
    } catch (e) {}
    return fallback;
  }

  /* ---------- 저장 / 복원 ---------- */
  function saveState() {
    var t = lastKnownTime;
    if (audio && audio.readyState > 0 && isFinite(audio.currentTime)) t = audio.currentTime;
    /* 아직 복원 위치로 시킹되기 전(메타데이터 대기·버퍼링 중)에는 원래 저장 위치를 지킨다 */
    if (pendingSeek !== null && (!audio || audio.readyState < 1 ||
        (audio.currentTime < 1 && pendingSeek > 2))) t = pendingSeek;
    lastKnownTime = Math.max(0, t || 0);
    lastSavedAt = Date.now();
    var state = {
      trackIndex: trackIndex,
      currentTime: Math.round(lastKnownTime * 1000) / 1000,
      isPlaying: !!wantsPlaying,
      volume: volumeLevel,
      updatedAt: lastSavedAt
    };
    lSet(STORAGE_KEY, JSON.stringify(state));
  }

  function readState() {
    var raw = lGet(STORAGE_KEY);
    if (!raw) return null;
    var s;
    try { s = JSON.parse(raw); } catch (e) { return null; }
    if (!s || typeof s !== 'object') return null;
    if (typeof s.updatedAt !== 'number' || !isFinite(s.updatedAt)) return null;
    var age = Date.now() - s.updatedAt;
    if (age > STATE_TTL_MS || age < -60000) return null;
    return s;
  }

  /* ---------- audio ---------- */
  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'metadata';
    audio.loop = false; /* 곡이 끝나면 플레이리스트 다음 곡으로 */
    audio.volume = 0;
    try { audio.setAttribute('playsinline', ''); } catch (e) {}
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('play', render);
    audio.addEventListener('playing', render);
    audio.addEventListener('pause', onPauseEvent);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('loadedmetadata', applyPendingSeek);
    audio.addEventListener('loadeddata', applyPendingSeek);
    audio.addEventListener('canplay', applyPendingSeek);
    audio.addEventListener('canplaythrough', applyPendingSeek);
    audio.addEventListener('playing', applyPendingSeek);
    audio.addEventListener('error', function () { render(); });
    return audio;
  }

  function onTimeUpdate() {
    if (audio && audio.readyState > 0 && isFinite(audio.currentTime)) lastKnownTime = audio.currentTime;
    if (Date.now() - lastSavedAt >= SAVE_THROTTLE_MS) saveState();
  }

  function onPauseEvent() {
    render();
    saveState();
  }

  /* 이어 듣기 위치 복원 — 시킹이 실제로 먹힐 때까지(버퍼가 찰 때까지) 몇 번 더 시도한다.
     GitHub Pages 는 바이트 범위 요청(Range)을 지원해 loadedmetadata 에서 대개 한 번에 끝난다. */
  function applyPendingSeek() {
    var a = audio;
    if (!a) return;
    if (pendingSeek !== null && a.readyState >= 1) {
      var t = pendingSeek;
      var d = a.duration;
      if (isFinite(d) && d > 0) t = Math.min(t, Math.max(0, d - 0.35));
      if (t <= 0.05) {
        pendingSeek = null;
      } else {
        var canSeek = true;
        try {
          if (a.seekable && a.seekable.length > 0) canSeek = t <= a.seekable.end(a.seekable.length - 1) + 0.5;
          else canSeek = false;
        } catch (e) { canSeek = true; }
        if (canSeek) {
          try {
            a.currentTime = t;
            if (Math.abs(a.currentTime - t) < 0.75) {
              pendingSeek = null;
              lastKnownTime = t;
              saveState();
            }
          } catch (e) {}
        }
      }
    }
    render();
  }

  function onEnded() {
    if (PLAYLIST.length > 1) {
      goTo(trackIndex + 1);
    } else {
      var a = ensureAudio();
      try { a.currentTime = 0; } catch (e) {}
      play(FADE_IN_RESUME_MS);
    }
  }

  /* ---------- 페이드 ---------- */
  function cancelFade() {
    fade = null;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function rampTo(target, ms, done) {
    cancelFade();
    var a = ensureAudio();
    if (ms <= 0 || reducedMotion || typeof window.requestAnimationFrame !== 'function') {
      try { a.volume = clamp(target, 0, 1); } catch (e) {}
      if (done) done();
      return;
    }
    var from = a.volume;
    var start = null;
    var f = { to: target, done: done };
    fade = f;

    function step(ts) {
      if (fade !== f) return;
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / ms);
      /* ease-out quad */
      var eased = 1 - (1 - p) * (1 - p);
      try { a.volume = clamp(from + (target - from) * eased, 0, 1); } catch (e) {}
      if (p < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
        fade = null;
        if (done) done();
      }
    }
    rafId = window.requestAnimationFrame(step);
  }

  /* ---------- 재생 제어 ---------- */
  function play(fadeMs) {
    var a = ensureAudio();
    var token = ++playToken;
    wantsPlaying = true;
    cancelFade();
    try { a.volume = Math.min(a.volume > 0 ? a.volume : 0.02, volumeLevel); } catch (e) {}
    var p;
    try { p = a.play(); } catch (e) { p = null; }
    var ms = (typeof fadeMs === 'number') ? fadeMs : FADE_IN_MS;

    if (p && typeof p.then === 'function') {
      p.then(function () {
        if (token !== playToken) return;
        pendingResume = false;
        resumeInFlight = false;
        hideResumeBadge();
        render();
        saveState();
        if (!wantsPlaying) return;
        rampTo(volumeLevel, ms);
      }).catch(function (err) {
        if (token !== playToken) return;
        cancelFade();
        try { a.volume = 0; } catch (e) {}
        resumeInFlight = false;
        if (err && err.name === 'NotAllowedError') {
          /* 모바일/브라우저 자동재생 차단 → 첫 탭으로 이어 듣기 */
          showResumeBadge();
        }
        render();
        saveState();
      });
    } else {
      pendingResume = false;
      resumeInFlight = false;
      hideResumeBadge();
      render();
      saveState();
      rampTo(volumeLevel, ms);
    }
  }

  function pause() {
    var a = ensureAudio();
    playToken++;
    wantsPlaying = false;
    pendingResume = false;
    resumeInFlight = false;
    hideResumeBadge();
    cancelFade();
    if (a.paused) { render(); saveState(); return; }
    var finish = function () {
      try { a.pause(); } catch (e) {}
      try { a.volume = 0; } catch (e) {}
      render();
      saveState();
    };
    if (reducedMotion) { finish(); return; }
    rampTo(0, FADE_OUT_MS, finish);
  }

  function toggle() {
    var a = ensureAudio();
    if (!a.paused && !a.ended) pause();
    else play();
  }

  /* '이어 듣기'(자동재생 차단 → 첫 탭 대기)만 조용히 해제한다.
     실제로 소리가 나고 있으면 건드리지 않는다. 정식 오픈 팝업을 X·배경·Esc 로 닫을 때 사용. */
  function cancelResume() {
    if (isPlaying()) return;
    playToken++;
    wantsPlaying = false;
    pendingResume = false;
    resumeInFlight = false;
    hideResumeBadge();
    cancelFade();
    try { if (audio) { audio.pause(); audio.volume = 0; } } catch (e) {}
    render();
    saveState();
  }

  function isPlaying() {
    return !!(audio && !audio.paused && !audio.ended);
  }

  function goTo(index) {
    var a = ensureAudio();
    var idx = normalizeIndex(index);
    var same = (idx === trackIndex);
    playToken++;
    cancelFade();
    pendingResume = false;
    resumeInFlight = false;
    hideResumeBadge();
    trackIndex = idx;
    pendingSeek = 0;
    lastKnownTime = 0;
    if (same && a.readyState > 0) {
      try { a.currentTime = 0; } catch (e) {}
    } else {
      a.src = track().src;
      try { a.load(); } catch (e) {}
    }
    updateTrackUI();
    play(FADE_IN_RESUME_MS);
  }

  function next() { goTo(trackIndex + 1); }
  function prev() { goTo(trackIndex - 1); }

  /* ---------- 자동재생 차단 → 첫 탭으로 이어 듣기 ---------- */
  function armResumeGesture() {
    if (gestureArmed) return;
    gestureArmed = true;
    for (var i = 0; i < RESUME_EVENTS.length; i++) {
      try { document.addEventListener(RESUME_EVENTS[i], onFirstGesture, { capture: true, passive: true }); }
      catch (e) { document.addEventListener(RESUME_EVENTS[i], onFirstGesture, true); }
    }
  }

  function disarmResumeGesture() {
    if (!gestureArmed) return;
    gestureArmed = false;
    for (var i = 0; i < RESUME_EVENTS.length; i++) {
      try { document.removeEventListener(RESUME_EVENTS[i], onFirstGesture, { capture: true }); }
      catch (e) { document.removeEventListener(RESUME_EVENTS[i], onFirstGesture, true); }
    }
  }

  function onFirstGesture(e) {
    if (!pendingResume) { disarmResumeGesture(); return; }
    var t = e && e.target;
    var el = t && t.nodeType === 1 ? t : (t && t.parentNode);
    /* 플레이어 버튼·배지 자체는 각자 클릭 핸들러가 재생을 시작한다 */
    if (el && el.closest && (el.closest('[data-mt-music]') || el.closest('.mt-music-resume'))) return;
    /* 정식 오픈 팝업 안의 클릭은 '이어 듣기' 제스처로 보지 않는다.
       (팝업의 '조용히 둘러보기' 클릭이 닫히는 순간 음악을 재생시켜 버리던 버그) */
    if (el && el.closest && el.closest('[data-mt-launch]')) return;
    resumeFromGesture();
  }

  function resumeFromGesture() {
    if (!pendingResume || resumeInFlight) return;
    resumeInFlight = true;
    disarmResumeGesture();
    play(FADE_IN_RESUME_MS);
  }

  function showResumeBadge() {
    pendingResume = true;
    armResumeGesture();
    if (!resumeBadge) buildResumeBadge();
    if (resumeBadge) resumeBadge.hidden = false;
  }

  function hideResumeBadge() {
    if (resumeBadge) resumeBadge.hidden = true;
    disarmResumeGesture();
  }

  function buildResumeBadge() {
    if (resumeBadge || !document.body) return;
    resumeBadge = document.createElement('button');
    resumeBadge.type = 'button';
    resumeBadge.className = 'mt-music-resume';
    resumeBadge.hidden = true;
    resumeBadge.setAttribute('aria-label', tr('music.resumeAria', '음악 이어 듣기 — 여기를 누르거나 화면을 탭하면 이어서 재생됩니다'));
    resumeBadge.textContent = tr('music.resumeBadge', '탭하여 이어 듣기');
    resumeBadge.addEventListener('click', function (e) {
      e.stopPropagation();
      resumeFromGesture();
    });
    document.body.appendChild(resumeBadge);
  }

  /* ---------- UI ---------- */
  function render() {
    if (!playBtn) return;
    var playing = isPlaying();
    var waiting = pendingResume && !playing;
    playBtn.classList.toggle('is-playing', playing);
    playBtn.classList.toggle('is-pending', waiting);
    playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    var t = track();
    var stateWord = playing ? tr('music.pause', '일시정지') : tr('music.play', '재생');
    var trackLabel = tr('music.trackLabel', '트랙 ' + (trackIndex + 1) + '/' + PLAYLIST.length, { n: trackIndex + 1, total: PLAYLIST.length });
    playBtn.setAttribute('aria-label', t.title + ' — ' + stateWord + ' (' + trackLabel + ')');
    if (stateEl) stateEl.textContent = stateWord;
    if (resumeBadge) resumeBadge.hidden = !waiting;
  }

  function updateTrackUI() {
    var t = track();
    if (nameEl) nameEl.textContent = t.title;
    if (nameShortEl) nameShortEl.textContent = t.short || t.title;
    if (countEl) {
      while (countEl.firstChild) countEl.removeChild(countEl.firstChild);
      var b = document.createElement('b');
      b.textContent = String(trackIndex + 1);
      countEl.appendChild(b);
      countEl.appendChild(document.createTextNode('/' + PLAYLIST.length));
    }
    if (playBtn) playBtn.setAttribute('data-track-id', t.id || '');
    if (pill) pill.setAttribute('data-track-id', t.id || '');
    render();
  }

  function build() {
    if (document.querySelector('[data-mt-music]')) return;
    reducedMotion = readReducedMotion();

    pill = document.createElement('div');
    pill.className = 'mt-music';
    pill.setAttribute('data-mt-music', '');
    pill.setAttribute('role', 'group');
    pill.setAttribute('aria-label', tr('music.playerAria', 'mickeytravelnote 플레이리스트 음악 플레이어'));

    prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'mt-music-skip mt-music-prev';
    prevBtn.setAttribute('aria-label', tr('music.prev', '이전 곡'));
    prevBtn.innerHTML = SVG_PREV;
    prevBtn.addEventListener('click', prev);

    playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'mt-music-btn';
    playBtn.setAttribute('aria-pressed', 'false');
    playBtn.innerHTML =
      '<span class="mt-music-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<span class="mt-music-name"></span>' +
      '<span class="mt-music-name-short"></span>' +
      '<span class="mt-music-state">재생</span>';
    nameEl = playBtn.querySelector('.mt-music-name');
    nameShortEl = playBtn.querySelector('.mt-music-name-short');
    stateEl = playBtn.querySelector('.mt-music-state');
    playBtn.addEventListener('click', toggle);

    nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'mt-music-skip mt-music-next';
    nextBtn.setAttribute('aria-label', tr('music.next', '다음 곡'));
    nextBtn.innerHTML = SVG_NEXT;
    nextBtn.addEventListener('click', next);

    var div = document.createElement('span');
    div.className = 'mt-music-div';
    div.setAttribute('aria-hidden', 'true');

    countEl = document.createElement('span');
    countEl.className = 'mt-music-count';
    countEl.setAttribute('aria-hidden', 'true');

    pill.appendChild(prevBtn);
    pill.appendChild(playBtn);
    pill.appendChild(nextBtn);
    pill.appendChild(div);
    pill.appendChild(countEl);
    document.body.appendChild(pill);
    buildResumeBadge();

    /* 상태 복원 */
    var a = ensureAudio();
    var saved = readState();
    if (saved) {
      trackIndex = normalizeIndex(saved.trackIndex);
      volumeLevel = (typeof saved.volume === 'number' && isFinite(saved.volume))
        ? clamp(saved.volume, MIN_VOLUME, MAX_VOLUME) : DEFAULT_VOLUME;
      var savedTime = (typeof saved.currentTime === 'number' && isFinite(saved.currentTime))
        ? Math.max(0, saved.currentTime) : 0;
      pendingSeek = savedTime;
      lastKnownTime = savedTime;
      wantsPlaying = saved.isPlaying === true;
      a.preload = wantsPlaying ? 'auto' : 'metadata';
      a.src = track().src;
    } else {
      trackIndex = 0;
      volumeLevel = DEFAULT_VOLUME;
      wantsPlaying = false;
      pendingSeek = null;
      a.src = track().src;
    }

    updateTrackUI();
    if (wantsPlaying) play(FADE_IN_RESUME_MS);
    else render();
    bindVisualViewport();
  }

  /* ---------- 언어 전환 (KO·EN·中文) — 배지·버튼 문구 갱신 ---------- */
  document.addEventListener('mti18n:change', function () {
    if (resumeBadge) {
      resumeBadge.textContent = tr('music.resumeBadge', '탭하여 이어 듣기');
      resumeBadge.setAttribute('aria-label', tr('music.resumeAria', '음악 이어 듣기 — 여기를 누르거나 화면을 탭하면 이어서 재생됩니다'));
    }
    if (pill) pill.setAttribute('aria-label', tr('music.playerAria', 'mickeytravelnote 플레이리스트 음악 플레이어'));
    if (prevBtn) prevBtn.setAttribute('aria-label', tr('music.prev', '이전 곡'));
    if (nextBtn) nextBtn.setAttribute('aria-label', tr('music.next', '다음 곡'));
    render();
    syncVisualViewport();
  });

  /* ---------- 핀치 확대 대응 — 확대·패닝 중에도 알약이 보이는 화면 안에 남도록 ----------
     position:fixed 는 레이아웃 뷰포트 기준이라, 손가락으로 확대(visual viewport)하면
     우하단 알약의 오른쪽·아래쪽이 화면 밖으로 밀려 잘린다. 확대 중에는
     visualViewport 의 사각형 안 우하단으로 다시 붙여 준다. 확대가 풀리면 CSS 로 되돌린다. */
  var vvBase = null;

  function readVvBase() {
    var pr = parseFloat(getComputedStyle(pill).right);
    var pb = parseFloat(getComputedStyle(pill).bottom);
    var br = resumeBadge ? parseFloat(getComputedStyle(resumeBadge).right) : pr;
    var bb = resumeBadge ? parseFloat(getComputedStyle(resumeBadge).bottom) : pb;
    if (!isFinite(pr) || pr < 0) pr = 12;
    if (!isFinite(pb) || pb < 0) pb = 16;
    if (!isFinite(br) || br < 0) br = pr;
    if (!isFinite(bb) || bb < 0) bb = pb;
    return { pr: pr, pb: pb, br: br, bb: bb };
  }

  function placeInVisualViewport(el, rightGap, bottomGap, vv) {
    /* 아주 좁게 확대돼 보이는 폭이 여백보다 작아지면 여백을 줄이고 max-width로 말줄임 */
    var gapX = Math.min(rightGap, Math.max(2, vv.width * 0.03));
    var gapY = Math.min(bottomGap, Math.max(2, vv.height * 0.03));
    el.style.left = (vv.offsetLeft + vv.width - gapX) + 'px';
    el.style.top = (vv.offsetTop + vv.height - gapY) + 'px';
    el.style.right = 'auto';
    el.style.bottom = 'auto';
    el.style.transform = 'translate(-100%, -100%)';
    el.style.maxWidth = Math.max(120, Math.round(vv.width - gapX * 2)) + 'px';
  }

  function clearVisualViewportPlacement(el) {
    el.style.left = '';
    el.style.top = '';
    el.style.right = '';
    el.style.bottom = '';
    el.style.transform = '';
    el.style.maxWidth = '';
  }

  function syncVisualViewport() {
    var vv = window.visualViewport;
    if (!vv || !pill) return;
    var zoomed = Math.abs(vv.scale - 1) > 0.01 || vv.offsetLeft > 0.5 || vv.offsetTop > 0.5;
    if (!zoomed) {
      if (vvBase) {
        clearVisualViewportPlacement(pill);
        if (resumeBadge) clearVisualViewportPlacement(resumeBadge);
        vvBase = null;
      }
      return;
    }
    if (!vvBase) vvBase = readVvBase();
    placeInVisualViewport(pill, vvBase.pr, vvBase.pb, vv);
    if (resumeBadge) placeInVisualViewport(resumeBadge, vvBase.br, vvBase.bb, vv);
  }

  function bindVisualViewport() {
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncVisualViewport);
      window.visualViewport.addEventListener('scroll', syncVisualViewport);
    }
    window.addEventListener('resize', syncVisualViewport);
    window.addEventListener('orientationchange', function () { setTimeout(syncVisualViewport, 250); });
    syncVisualViewport();
  }

  /* ---------- 저장 시점 ---------- */
  window.addEventListener('pagehide', saveState);
  window.addEventListener('beforeunload', saveState);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') saveState();
  });

  window.MTMusic = {
    play: function () { return play(); },
    pause: pause,
    cancelResume: cancelResume,
    toggle: toggle,
    next: next,
    prev: prev,
    isPlaying: isPlaying,
    getState: function () {
      return {
        trackIndex: trackIndex,
        trackId: track().id,
        trackTitle: track().title,
        currentTime: audio ? audio.currentTime : lastKnownTime,
        isPlaying: isPlaying(),
        pendingResume: pendingResume,
        volume: volumeLevel,
        playlistLength: PLAYLIST.length
      };
    },
    playlist: function () {
      return PLAYLIST.map(function (t) { return { id: t.id, title: t.title, mood: t.mood, src: t.src }; });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
