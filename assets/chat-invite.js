/* 카카오톡 호텔 특가 오픈채팅방 — 플로팅 입장 버튼
   페이지 어디에서든 <script src="assets/chat-invite.js" defer></script> 한 줄로 붙습니다.
   닫으면 이번 방문(세션) 동안만 숨기고, 다음 방문에는 다시 보입니다. */
(function () {
  'use strict';

  var ROOM_URL = 'https://open.kakao.com/o/pFoLzt1i';
  var KEY = 'mt-chat-dock-dismissed';
  var LABEL = '호텔 특가방';

  function readDismissed() {
    try { return window.sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function writeDismissed() {
    try { window.sessionStorage.setItem(KEY, '1'); } catch (e) { /* 사파리 프라이빗 모드 등 */ }
  }

  function build() {
    var dock = document.createElement('div');
    dock.className = 'mt-chat-dock';
    dock.setAttribute('data-mt-chat-dock', '');

    var fab = document.createElement('a');
    fab.className = 'mt-chat-fab';
    fab.href = ROOM_URL;
    fab.target = '_blank';
    fab.rel = 'noopener';
    fab.setAttribute('data-chat', 'hotel-deals-fab');
    fab.setAttribute('aria-label', '카카오톡 호텔 특가 알림방 입장 (새 창)');

    var ic = document.createElement('span');
    ic.className = 'ic';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = '💬';

    var tx = document.createElement('span');
    tx.className = 'tx';
    tx.textContent = LABEL;

    fab.appendChild(ic);
    fab.appendChild(tx);

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'mt-chat-close';
    close.setAttribute('aria-label', '카톡방 바로가기 버튼 숨기기');
    close.textContent = '✕';

    dock.appendChild(fab);
    dock.appendChild(close);
    document.body.appendChild(dock);

    if (readDismissed()) dock.classList.add('is-hidden');

    close.addEventListener('click', function () {
      dock.classList.add('is-hidden');
      writeDismissed();
    });

    /* 페이지 안에 같은 카톡방 배너가 보이는 동안에는 흐리게 */
    var band = document.querySelector('.chatband');
    if (band && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          dock.classList.toggle('is-muted', entry.isIntersecting);
        });
      }, { threshold: 0.35 });
      io.observe(band);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
