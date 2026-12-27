/* ============================================================
   mickeytravelnote.kr · Grand Opening 팝업 ("드디어 사이트 오픈!")
   Mickey-Travel 대문 — index.html 안의 [data-mt-launch] 마크업과 함께 씁니다.

   - 첫 방문(세션)에 한 번 자동으로 뜹니다. '오늘 하루 보지 않기'는 KST 날짜 기준 localStorage 저장.
   - ?launch=1 쿼리로는 저장값과 상관없이 언제든 테스트할 수 있습니다.
   - 버튼 4개
       · '음악과 함께 둘러보기' → window.MTMusic.play() 호출 후 팝업 닫힘
       · '조용히 둘러보기'       → window.MTMusic.pause() 로 음악을 끄고 닫힘 (닫힌 뒤에도 재생되지 않음)
       · '공유하기'              → window.MTShare.quickShare(): 새 공유 시트(공유하기)를 연다.
                                   시트에서 기기 공유를 마치면 'shared'로 resolve 되어 팝업도 함께 닫힌다.
       · '오늘 하루 보지 않기'   → localStorage 저장 후 닫힘
   - X / 배경 클릭 / Esc → 조용히 닫힘. 이때도 '이어 듣기' 대기 중이던 음악은 시작되지 않게 정리합니다.
   - 닫히면 document 에 'mtlaunch:closed' 이벤트를 보냅니다.
   ============================================================ */
(function () {
  'use strict';

  var root = document.querySelector('[data-mt-launch]');
  if (!root) return;

  var SESSION_KEY = 'mt-launch-popup-seen';
  var HIDE_KEY = 'mt-launch-popup-hide-date';
  var card = root.querySelector('[data-mt-launch-card]');
  var isOpen = false;
  var lastFocus = null;

  function kstToday() {
    var d = new Date(Date.now() + 9 * 3600 * 1000);
    var m = d.getUTCMonth() + 1;
    var day = d.getUTCDate();
    return d.getUTCFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }
  function sGet(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function sSet(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }
  function sDel(k) { try { window.sessionStorage.removeItem(k); } catch (e) {} }
  function lGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  function forced() {
    try { return /(^|[?&])launch=1(&|$)/.test(window.location.search); } catch (e) { return false; }
  }

  /* ---------- 음악 — '조용히 둘러보기' 버그 수정 ----------
     이전 버그: 예전 방문에서 음악을 켜 두었으면(localStorage isPlaying:true) 페이지가 뜰 때
     MTMusic 이 '이어 듣기'를 시도하다 자동재생 차단(NotAllowedError)을 받고
     "첫 탭/클릭이면 이어서 재생" 대기 상태(pendingResume)로 들어갑니다.
     그 상태에서 팝업의 '조용히 둘러보기'를 누르면, 그 클릭이 '첫 탭'으로 잡혀
     팝업이 닫히는 순간 음악이 재생되기 시작했습니다.
     → (1) music-player.js 의 첫 탭 감지가 팝업 안 클릭은 무시하고
        (2) 조용히 닫는 모든 경로에서 MTMusic.pause()(또는 cancelResume())로 대기를 해제합니다. */
  function musicPause() {
    try {
      if (window.MTMusic && typeof window.MTMusic.pause === 'function') window.MTMusic.pause();
    } catch (e) {}
  }
  function musicCancelResume() {
    try {
      if (window.MTMusic && typeof window.MTMusic.cancelResume === 'function') window.MTMusic.cancelResume();
      else if (window.MTMusic && typeof window.MTMusic.pause === 'function' && !window.MTMusic.isPlaying()) window.MTMusic.pause();
    } catch (e) {}
  }

  function open() {
    if (isOpen || !card) return;
    lastFocus = document.activeElement;
    isOpen = true;
    window.__mtLaunchActive = true;
    root.hidden = false;
    document.documentElement.classList.add('mt-launch-lock');
    sSet(SESSION_KEY, '1');
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { root.classList.add('is-open'); });
    });
    try { card.focus({ preventScroll: true }); } catch (e) {}
  }

  function close(reason) {
    if (!isOpen) return;
    isOpen = false;
    window.__mtLaunchActive = false;
    root.classList.remove('is-open');
    document.documentElement.classList.remove('mt-launch-lock');
    sSet(SESSION_KEY, '1');
    window.setTimeout(function () {
      if (!isOpen) root.hidden = true;
    }, 560);
    var evt;
    try {
      evt = new CustomEvent('mtlaunch:closed', { detail: { reason: reason || 'close' } });
      document.dispatchEvent(evt);
    } catch (e) {
      /* 아주 오래된 브라우저: 이벤트 없이 진행 */
    }
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function focusables() {
    if (!card) return [];
    var nodes = card.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].offsetParent !== null) list.push(nodes[i]);
    }
    return list;
  }

  /* ---------- 공유하기 — share.js 의 같은 헬퍼 재사용 (새 공유 시트가 열린다) ---------- */
  function doShare(btn) {
    var share = window.MTShare;
    if (share && typeof share.quickShare === 'function') {
      var p = share.quickShare(btn);
      if (p && typeof p.then === 'function') {
        p.then(function (result) {
          /* 기기의 공유 시트에서 실제로 공유를 마쳤을 때만 팝업을 닫는다 (취소·복사는 열어 둔 채 토스트) */
          if (result === 'shared') close('share');
        }, function () {});
      }
      return;
    }
    /* share.js 가 없을 때의 최소 대체 — 링크 복사 + 토스트 */
    var url = (btn && btn.getAttribute('data-share-url')) || 'https://mickeytravelnote.kr/';
    var done = function () {
      if (share && typeof share.toast === 'function') share.toast('링크를 복사했어요!');
    };
    try {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, function () {});
      else {
        var ta = document.createElement('textarea');
        ta.value = url; ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta); done();
      }
    } catch (e) {}
  }

  /* ---------- 이벤트 ---------- */
  root.addEventListener('click', function (e) {
    var t = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentNode);
    if (!t || !t.closest) return;

    if (t.closest('[data-mt-launch-music]')) {
      /* 사용자가 고른 '음악과 함께' — 대기 상태가 아니라 실제 재생을 시작하고 닫는다 */
      if (window.MTMusic && typeof window.MTMusic.play === 'function') {
        try { window.MTMusic.play(); } catch (err) {}
      }
      sSet(SESSION_KEY, '1');
      close('music');
      return;
    }
    if (t.closest('[data-mt-launch-quiet]')) {
      musicPause();               /* 음악이 꺼진 채로 유지 — 재생 상태 저장까지 false 로 */
      close('quiet');
      return;
    }
    if (t.closest('[data-mt-launch-share]')) {
      doShare(t.closest('[data-mt-launch-share]'));
      return;
    }
    if (t.closest('[data-mt-launch-today]')) {
      lSet(HIDE_KEY, kstToday());
      musicCancelResume();
      close('today');
      return;
    }
    if (t.closest('[data-mt-launch-close]') || t === root.querySelector('[data-mt-launch-veil]')) {
      musicCancelResume();
      close('close');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      musicCancelResume();
      close('esc');
      return;
    }
    if (e.key === 'Tab') {
      var list = focusables();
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

  /* ---------- 노출 판단 ---------- */
  var testMode = forced();
  if (testMode) sDel(SESSION_KEY);
  var hideToday = lGet(HIDE_KEY) === kstToday();
  var seenThisSession = sGet(SESSION_KEY) === '1';
  var shouldShow = testMode || (!hideToday && !seenThisSession);

  window.__mtLaunchActive = shouldShow;

  if (shouldShow) {
    /* 첫 화면(폰트·대문)이 한 프레임 그려진 뒤 부드럽게 등장 */
    window.setTimeout(open, 320);
  }
})();
