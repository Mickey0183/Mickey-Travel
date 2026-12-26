/* ============================================================
   미키 여행노트 · 크리스마스 산타버스 팝업 (2026.12.24 ~ 12.27, KST)
   Mickey-Travel 대문 — <script src="assets/christmas-event.js" defer></script> 한 줄로 붙습니다.

   - 노출 기간(KST): 2026-12-24 00:00 ~ 2026-12-27 24:00 까지. 기간이 지나면 자동으로 비노출.
   - ?xmas=1 쿼리로는 기간과 상관없이 언제든 테스트할 수 있습니다.
   - 방문(세션)당 1회 자동 팝업. '오늘은 다시 보지 않기'는 오늘 하루(localStorage, KST 날짜)만 숨김.
   - 기간 중 좌측 하단 '🎄 산타버스' 버튼으로 언제든 다시 열 수 있습니다.
   - 영상은 사용자가 '산타버스 출발하기 🚌'를 누를 때 소리 켜짐으로 재생합니다.
   ============================================================ */
(function () {
  'use strict';

  var START = Date.parse('2026-12-23T15:00:00Z'); /* 2026-12-24 00:00 KST */
  var END   = Date.parse('2026-12-27T15:00:00Z'); /* 2026-12-28 00:00 KST */
  var SESSION_KEY = 'mt-xmas-santabus-seen-2026';
  var TODAY_KEY   = 'mt-xmas-santabus-hide-date';
  var VIDEO_SRC   = 'assets/christmas-santa-bus-2026.mp4';
  var POSTER_SRC  = 'assets/christmas-santa-bus-2026-poster.jpg';
  var DEALS_URL   = './deals/';

  function inWindow() {
    var now = Date.now();
    return now >= START && now < END;
  }

  function forced() {
    try {
      return /(^|[?&])xmas=1(&|$)/.test(window.location.search);
    } catch (e) { return false; }
  }

  function kstToday() {
    var d = new Date(Date.now() + 9 * 3600 * 1000);
    var m = d.getUTCMonth() + 1;
    var day = d.getUTCDate();
    return d.getUTCFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  function sGet(key) { try { return window.sessionStorage.getItem(key); } catch (e) { return null; } }
  function sSet(key, val) { try { window.sessionStorage.setItem(key, val); } catch (e) {} }
  function lGet(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function lSet(key, val) { try { window.localStorage.setItem(key, val); } catch (e) {} }

  function el(tag, cls, attrs) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
      }
    }
    return node;
  }

  function build() {
    if (document.querySelector('[data-mt-xmas-overlay]')) return;

    /* ---------- 오버레이 + 카드 ---------- */
    var overlay = el('div', 'mt-xmas-overlay', {
      'data-mt-xmas-overlay': '',
      'hidden': ''
    });

    var card = el('section', 'mt-xmas-card', {
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'mt-xmas-title',
      'aria-describedby': 'mt-xmas-sub',
      tabindex: '-1'
    });

    var closeBtn = el('button', 'mt-xmas-x', {
      type: 'button',
      'aria-label': '크리스마스 이벤트 닫기'
    });
    closeBtn.textContent = '×';

    var top = el('div', 'mt-xmas-top');
    var kicker = el('span', 'mt-xmas-kicker');
    kicker.textContent = '✦ Merry Christmas · 2026 ✦';
    var title = el('h2', 'mt-xmas-title', { id: 'mt-xmas-title' });
    title.textContent = '미키 여행노트 · 메리 크리스마스';
    var sub = el('p', 'mt-xmas-sub', { id: 'mt-xmas-sub' });
    sub.textContent = '2026년 함께 여행해 주셔서 감사합니다. 깜짝 산타버스를 준비했어요!';
    top.appendChild(kicker);
    top.appendChild(title);
    top.appendChild(sub);

    var body = el('div', 'mt-xmas-body');

    var stage = el('div', 'mt-xmas-stage', { 'data-mt-xmas-stage': '' });
    var video = el('video', 'mt-xmas-video', {
      'data-mt-xmas-video': '',
      playsinline: '',
      preload: 'none',
      poster: POSTER_SRC,
      width: '1280',
      height: '720',
      'aria-label': '산타클로스가 운전하는 크리스마스 산타버스 영상 (8초)'
    });
    video.setAttribute('webkit-playsinline', '');
    video.muted = false;
    video.controls = false;
    var source = document.createElement('source');
    source.src = VIDEO_SRC;
    source.type = 'video/mp4';
    video.appendChild(source);

    var veil = el('div', 'mt-xmas-veil', { 'data-mt-xmas-veil': '', 'aria-hidden': 'true' });
    var veilNote = el('span', 'mt-xmas-veil-note');
    veilNote.textContent = '🎄 8초 깜짝 영상 · 소리 켜짐';
    veil.appendChild(veilNote);

    stage.appendChild(video);
    stage.appendChild(veil);

    var playBtn = el('button', 'mt-xmas-go', {
      type: 'button',
      'data-mt-xmas-play': ''
    });
    var playIc = el('span', 'mt-xmas-go-ic', { 'aria-hidden': 'true' });
    playIc.textContent = '🚌';
    var playTx = el('span', 'mt-xmas-go-tx');
    playTx.textContent = '산타버스 출발하기';
    playBtn.appendChild(playIc);
    playBtn.appendChild(playTx);

    var status = el('p', 'mt-xmas-status', {
      'data-mt-xmas-status': '',
      role: 'status',
      'aria-live': 'polite'
    });

    var foot = el('div', 'mt-xmas-foot');
    var deals = el('a', 'mt-xmas-deals', { href: DEALS_URL });
    deals.appendChild(document.createTextNode('연말 호텔 특가 보기 '));
    var dealsAr = el('span', '', { 'aria-hidden': 'true' });
    dealsAr.textContent = '→';
    deals.appendChild(dealsAr);

    var todayLabel = el('label', 'mt-xmas-today');
    var todayBox = el('input', '', { type: 'checkbox', 'data-mt-xmas-today': '' });
    var todayTx = el('span');
    todayTx.textContent = '오늘은 다시 보지 않기';
    todayLabel.appendChild(todayBox);
    todayLabel.appendChild(todayTx);

    foot.appendChild(deals);
    foot.appendChild(todayLabel);

    body.appendChild(stage);
    body.appendChild(playBtn);
    body.appendChild(status);
    body.appendChild(foot);

    card.appendChild(closeBtn);
    card.appendChild(top);
    card.appendChild(body);
    overlay.appendChild(card);

    /* ---------- 좌측 하단 다시보기 버튼 ---------- */
    var fab = el('button', 'mt-xmas-fab', {
      type: 'button',
      'data-mt-xmas-fab': '',
      'aria-label': '크리스마스 산타버스 영상 다시 보기',
      hidden: ''
    });
    var fabIc = el('span', '', { 'aria-hidden': 'true' });
    fabIc.textContent = '🎄';
    fab.appendChild(fabIc);
    fab.appendChild(document.createTextNode(' 산타버스'));

    document.body.appendChild(overlay);
    document.body.appendChild(fab);

    /* ---------- 상태 ---------- */
    var isOpen = false;
    var started = false;
    var lastFocus = null;
    var DEFAULT_LABEL = '산타버스 출발하기';
    var REPLAY_LABEL = '다시 보기';

    function setStatus(msg) { status.textContent = msg || ''; }

    function resetVideo() {
      try { video.pause(); } catch (e) {}
      try { video.currentTime = 0; } catch (e) {}
      video.controls = false;
      stage.classList.remove('is-playing', 'is-ended');
      started = false;
      playBtn.hidden = false;
      playIc.textContent = '🚌';
      playTx.textContent = DEFAULT_LABEL;
      setStatus('');
    }

    function startVideo() {
      if (!video.querySelector('source')) return;
      if (video.readyState === 0) { try { video.load(); } catch (e) {} }
      if (started && video.currentTime > 0.05 && !video.ended) {
        try { video.currentTime = 0; } catch (e) {}
      }
      started = true;
      video.muted = false;
      video.controls = true;
      video.setAttribute('controls', '');
      playBtn.hidden = true;
      stage.classList.remove('is-ended');
      stage.classList.add('is-playing');
      setStatus('');

      var p;
      try { p = video.play(); } catch (e) { p = null; }
      if (p && typeof p.then === 'function') {
        p.then(function () {
          setStatus('');
        }).catch(function () {
          stage.classList.remove('is-playing');
          playBtn.hidden = false;
          playIc.textContent = '▶';
          playTx.textContent = '영상을 눌러 재생하기';
          setStatus('브라우저가 자동 재생을 막았어요. 버튼을 한 번 더 눌러 주세요.');
        });
      }
    }

    function open(reason) {
      if (isOpen) return;
      lastFocus = document.activeElement;
      isOpen = true;
      overlay.hidden = false;
      document.documentElement.classList.add('mt-xmas-lock');
      /* 다음 프레임에 is-open → 페이드인 */
      window.requestAnimationFrame(function () { overlay.classList.add('is-open'); });
      resetVideo();
      if (reason === 'auto') sSet(SESSION_KEY, '1');
      card.focus({ preventScroll: true });
    }

    function close(opts) {
      if (!isOpen) return;
      isOpen = false;
      overlay.classList.remove('is-open');
      document.documentElement.classList.remove('mt-xmas-lock');
      try { video.pause(); } catch (e) {}
      window.setTimeout(function () {
        if (isOpen) return;
        overlay.hidden = true;
        resetVideo();
      }, 280);
      sSet(SESSION_KEY, '1');
      if (opts && opts.today) lSet(TODAY_KEY, kstToday());
      if (lastFocus && typeof lastFocus.focus === 'function') {
        try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    /* ---------- 이벤트 ---------- */
    closeBtn.addEventListener('click', function () { close(); });

    /* 배경(오버레이) 클릭으로 닫기 — 카드 안 클릭은 무시 */
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === 'Tab') {
        var focusables = card.querySelectorAll('button:not([hidden]), a[href], input:not([hidden]), video[controls], [tabindex]:not([tabindex="-1"])');
        var list = [];
        for (var i = 0; i < focusables.length; i++) {
          var f = focusables[i];
          if (f.offsetParent !== null || f === document.activeElement) list.push(f);
        }
        if (!list.length) return;
        var first = list[0];
        var last = list[list.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === card)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    playBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      startVideo();
    });

    stage.addEventListener('click', function () {
      if (!started) startVideo();
    });

    video.addEventListener('playing', function () {
      stage.classList.add('is-playing');
      stage.classList.remove('is-ended');
      playBtn.hidden = true;
      setStatus('');
    });

    video.addEventListener('ended', function () {
      stage.classList.remove('is-playing');
      stage.classList.add('is-ended');
      playBtn.hidden = false;
      playIc.textContent = '🔁';
      playTx.textContent = REPLAY_LABEL;
      setStatus('');
    });

    video.addEventListener('error', function () {
      stage.classList.remove('is-playing');
      playBtn.hidden = false;
      playIc.textContent = '🚌';
      playTx.textContent = DEFAULT_LABEL;
      setStatus('영상을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
    });

    todayBox.addEventListener('change', function () {
      if (todayBox.checked) {
        window.setTimeout(function () { close({ today: true }); }, 180);
      }
    });

    fab.addEventListener('click', function () {
      open('manual');
    });

    /* ---------- 노출 판단 ---------- */
    var testMode = forced();
    var showNow = testMode || inWindow();

    if (testMode) {
      /* 테스트 모드에서도 저장값 때문에 자동 팝업이 막히지 않게 세션 기록을 비움 */
      try { window.sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
    }

    if (showNow) {
      fab.hidden = false;

      function autoOpen() {
        if (isOpen) return;
        if (sGet(SESSION_KEY) !== '1' && lGet(TODAY_KEY) !== kstToday()) open('auto');
      }

      if (testMode || (sGet(SESSION_KEY) !== '1' && lGet(TODAY_KEY) !== kstToday())) {
        if (window.__mtLaunchActive) {
          /* 정식 오픈 매거진 팝업이 먼저 떠 있으면, 그 팝업이 닫힌 뒤에 산타버스 팝업을 띄웁니다.
             (assets/magazine-launch.js 가 닫힐 때 mtlaunch:closed 이벤트를 보냅니다) */
          document.addEventListener('mtlaunch:closed', function onLaunchClosed() {
            document.removeEventListener('mtlaunch:closed', onLaunchClosed);
            window.setTimeout(autoOpen, 500);
          });
        } else {
          /* 대문이 그려진 뒤에 살짝 늦게 띄워 첫 화면 로딩을 방해하지 않게 함 */
          window.setTimeout(autoOpen, 650);
        }
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
