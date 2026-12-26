/* ============================================================
   mickeytravelnote.kr · Winter Lounge Beats 플레이어
   assets/christmas-upbeat-lounge.mp3 (105초 · 1.6MB · 128kbps · 44.1kHz stereo · loop)
   모던 크리스마스 라운지 · 보컬 없음 · 약 110~116 BPM · -14 LUFS

   - 우측 하단 알약형 컨트롤(.mt-music) 하나만 둡니다. (스타일: assets/magazine-launch.css)
   - 기본 볼륨 0.32, 재생 시 1.8초 페이드인, 일시정지 시 0.55초 페이드아웃 후 정지.
   - 브라우저가 자동재생을 막아도 에러 없이 조용히 대기합니다. 모든 재생은 클릭에서 시작됩니다.
   - window.MTMusic.play() / pause() / toggle() / isPlaying() 제공
     (정식 오픈 팝업의 '음악과 함께 둘러보기' 버튼이 play() 를 호출합니다.)
   ============================================================ */
(function () {
  'use strict';

  var SRC = 'assets/christmas-upbeat-lounge.mp3';
  var TARGET_VOLUME = 0.32;
  var FADE_IN_MS = 1800;
  var FADE_OUT_MS = 550;

  var audio = null;
  var pill = null;
  var btn = null;
  var stateEl = null;
  var rafId = null;
  var fade = null;

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'none';
    audio.loop = true;
    audio.volume = 0;
    try { audio.setAttribute('playsinline', ''); } catch (e) {}
    audio.src = SRC;
    audio.addEventListener('play', render);
    audio.addEventListener('playing', render);
    audio.addEventListener('pause', render);
    audio.addEventListener('ended', render);
    return audio;
  }

  function render() {
    if (!btn) return;
    var playing = !!(audio && !audio.paused && !audio.ended);
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    if (stateEl) stateEl.textContent = playing ? '일시정지' : '재생';
  }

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
    var from = a.volume;
    var start = null;
    var f = { to: target, done: done };
    fade = f;

    if (ms <= 0) {
      a.volume = Math.max(0, Math.min(1, target));
      if (done) { cancelFade(); done(); }
      return;
    }

    function step(ts) {
      if (fade !== f) return;
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / ms);
      /* ease-out quad */
      var eased = 1 - (1 - p) * (1 - p);
      a.volume = Math.max(0, Math.min(1, from + (target - from) * eased));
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

  function play() {
    var a = ensureAudio();
    cancelFade();
    a.volume = Math.min(a.volume > 0 ? a.volume : 0.02, TARGET_VOLUME);
    var p;
    try { p = a.play(); } catch (e) { p = null; }
    if (p && typeof p.then === 'function') {
      p.then(function () {
        render();
        rampTo(TARGET_VOLUME, FADE_IN_MS);
      }).catch(function () {
        /* 자동재생 차단 등: 조용히 대기, 상태는 '재생' 그대로 */
        cancelFade();
        try { a.volume = 0; } catch (e) {}
        render();
      });
    } else {
      render();
      rampTo(TARGET_VOLUME, FADE_IN_MS);
    }
  }

  function pause() {
    var a = ensureAudio();
    if (a.paused) { render(); return; }
    cancelFade();
    var finish = function () {
      try { a.pause(); } catch (e) {}
      render();
    };
    if (typeof window.requestAnimationFrame !== 'function' ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      a.volume = 0;
      finish();
      return;
    }
    rampTo(0, FADE_OUT_MS, finish);
  }

  function toggle() {
    var a = ensureAudio();
    if (a.paused || a.ended) play();
    else pause();
  }

  function isPlaying() {
    return !!(audio && !audio.paused && !audio.ended);
  }

  function build() {
    if (document.querySelector('[data-mt-music]')) return;
    pill = document.createElement('div');
    pill.className = 'mt-music';
    pill.setAttribute('data-mt-music', '');

    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mt-music-btn';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Winter Lounge Beats — 세련된 크리스마스 라운지 뮤직 재생 및 일시정지');
    btn.innerHTML =
      '<span class="mt-music-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<span class="mt-music-name">Winter Lounge Beats</span>' +
      '<span class="mt-music-name-short">Winter Lounge</span>' +
      '<span class="mt-music-div" aria-hidden="true"></span>' +
      '<span class="mt-music-state">재생</span>';

    stateEl = btn.querySelector('.mt-music-state');
    btn.addEventListener('click', toggle);
    pill.appendChild(btn);
    document.body.appendChild(pill);
    render();
  }

  window.MTMusic = {
    play: play,
    pause: pause,
    toggle: toggle,
    isPlaying: isPlaying
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
