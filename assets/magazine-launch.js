/* ============================================================
   mickeytravelnote.kr · 정식 오픈 매거진 팝업
   Mickey-Travel 대문 — index.html 안의 [data-mt-launch] 마크업과 함께 씁니다.

   - 첫 방문(세션)에 한 번 자동으로 뜹니다. '오늘 하루 보지 않기'는 KST 날짜 기준 localStorage 저장.
   - ?launch=1 쿼리로는 저장값과 상관없이 언제든 테스트할 수 있습니다.
   - '음악과 함께 둘러보기' → window.MTMusic.play() 호출 후 닫힘 (assets/music-player.js)
   - '조용히 둘러보기' / X / 배경 클릭 / Esc → 소리 없이 닫힘
   - 닫히면 document 에 'mtlaunch:closed' 이벤트를 보냅니다.
     (assets/christmas-event.js 의 산타버스 팝업이 이 신호를 기다렸다가 뜹니다.)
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

  /* ---------- 이벤트 ---------- */
  root.addEventListener('click', function (e) {
    var t = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentNode);
    if (!t || !t.closest) return;

    if (t.closest('[data-mt-launch-music]')) {
      if (window.MTMusic && typeof window.MTMusic.play === 'function') {
        try { window.MTMusic.play(); } catch (err) {}
      }
      sSet(SESSION_KEY, '1');
      close('music');
      return;
    }
    if (t.closest('[data-mt-launch-quiet]')) {
      close('quiet');
      return;
    }
    if (t.closest('[data-mt-launch-today]')) {
      lSet(HIDE_KEY, kstToday());
      close('today');
      return;
    }
    if (t.closest('[data-mt-launch-close]') || t === root.querySelector('[data-mt-launch-veil]')) {
      close('close');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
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
  /* christmas-event.js 가 이 값을 보고, 정식 오픈 팝업 뒤로 산타버스 팝업을 미룹니다. */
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
