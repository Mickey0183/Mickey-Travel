/* ==========================================================================
   Mickey Travel — editorial share sheet (assets/share.js)
   - Magazine ticket preview → link copy box → channel grid
     (기기 공유 · X · 페이스북 · 이메일 · 카카오톡/단톡방 복사)
   - Desktop (≥641px): centered fade + scale modal
     Mobile  (≤640px): bottom sheet with grabber + safe-area padding
   - Builds from og: tags / data-share-* attributes
   - Renders the editorial story-share card on each story page
   - KO·EN·中文 via window.MTI18n when present (assets/i18n.js)
   - window.MTShare API: open · close · toast · quickShare · copy · site
   No dependencies. Safe to include on every page (idempotent).
   ========================================================================== */
(function () {
  'use strict';

  var SITE = 'https://mickeytravelnote.kr/';

  /* ---------------------------------------------------------------- icons */
  var ICON = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.3 10.8 15.7 6.8M8.3 13.2l7.4 3.9"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.2 13.8a4 4 0 0 0 5.7 0l2.9-2.9a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M13.8 10.2a4 4 0 0 0-5.7 0l-2.9 2.9a4 4 0 0 0 5.7 5.7l1.2-1.2"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="1.2"/><path d="M5 15V5.8A1.8 1.8 0 0 1 6.8 4H15"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 12.6 4.6 4.6L19.5 6.8"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.2 12h17.6M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.6 4h5.1l3.2 5.1L17.5 4h1.9l-4.7 6.4L19.6 20h-5.1l-3.4-5.4L7.3 20H5.4l5-6.7L5.6 4Z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.4 21v-7.1h2.4l.4-2.8h-2.8V9.3c0-.8.2-1.4 1.4-1.4h1.5V5.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2H7.9v2.8h2.5V21h3Z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.6 7.2 8.4 5.8 8.4-5.8"/></svg>',
    kakao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.2c-4.6 0-8.3 2.8-8.3 6.3 0 2.1 1.3 3.9 3.4 5.1l-.9 3.2 3.9-2.1c.6.1 1.3.2 1.9.2 4.6 0 8.3-2.8 8.3-6.4S16.6 4.2 12 4.2Z"/><circle cx="8.4" cy="10.5" r=".85" fill="currentColor" stroke="none"/><circle cx="12" cy="10.5" r=".85" fill="currentColor" stroke="none"/><circle cx="15.6" cy="10.5" r=".85" fill="currentColor" stroke="none"/></svg>',
    device: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="m8 8 4-4 4 4"/><path d="M5 12.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6.5"/></svg>'
  };

  var modal = null;
  var current = null;
  var lastFocus = null;
  var closeTimer = null;
  var toastTimer = null;
  var sheetOutcome = null;
  var pendingQuick = null;

  /* ---------------------------------------------------------------- utils */
  /* KO·EN·中文 문구 — assets/i18n.js (MTI18n) 가 있으면 사용, 없으면 한국어 기본값 */
  function tr(key, fallback) {
    try {
      var I = window.MTI18n;
      if (I && typeof I.t === 'function') {
        var v = I.t(key, fallback);
        if (v && v !== key) return v;
      }
    } catch (e) {}
    return fallback;
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function attr(s) { return esc(s).replace(/"/g, '&quot;'); }
  function absolute(u) {
    if (!u) return '';
    try { return new URL(u, document.baseURI).href; } catch (e) { return u; }
  }
  function pretty(u) {
    var s = String(u || '').replace(/^https?:\/\//, '');
    return s.replace(/\/$/, '') || SITE.replace(/^https?:\/\//, '');
  }
  function domainOf(u) {
    try { return new URL(u, document.baseURI).hostname.replace(/^www\./, ''); }
    catch (e) { return 'mickeytravelnote.kr'; }
  }
  function meta(prop) {
    var el = document.querySelector('meta[property="' + prop + '"]') ||
             document.querySelector('meta[name="' + prop + '"]');
    var v = el ? el.getAttribute('content') : '';
    return v ? v.trim() : '';
  }
  function firstImage() {
    var imgs = document.querySelectorAll('.hero img, header img, main img, img');
    for (var i = 0; i < imgs.length; i++) {
      var src = imgs[i].currentSrc || imgs[i].getAttribute('src');
      if (src) return absolute(src);
    }
    return '';
  }

  /* --------------------------------------------------------------- source */
  var pageCache = null;
  function pageSource() {
    if (pageCache) return pageCache;
    var h1 = document.querySelector('h1');
    var canonical = document.querySelector('link[rel="canonical"]');
    pageCache = {
      title: meta('og:title') ||
             (h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : '') ||
             document.title,
      desc: meta('og:description') || meta('description') || '',
      img: meta('og:image') || firstImage(),
      url: (canonical && canonical.href) || meta('og:url') || location.href
    };
    return pageCache;
  }
  function resolve(el) {
    var p = pageSource();
    var d = el && el.dataset ? el.dataset : {};
    if (!d || (!d.shareTitle && !d.shareDesc && !d.shareImg && !d.shareUrl)) return p;
    return {
      title: d.shareTitle || p.title,
      desc: d.shareDesc || p.desc,
      img: d.shareImg ? absolute(d.shareImg) : p.img,
      url: d.shareUrl || p.url
    };
  }

  /* ---------------------------------------------------------------- toast */
  function toast(msg) {
    var el = document.querySelector('.mt-share-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'mt-share-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = ICON.check + '<span>' + esc(msg) + '</span>';
    // force reflow so the transition replays on repeat copies
    void el.offsetWidth;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }

  /* --------------------------------------------------------------- copy */
  function nativeAvailable(data) {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
    if (typeof navigator.canShare === 'function') {
      try { return navigator.canShare({ url: data && data.url ? data.url : undefined }); } catch (e) { return true; }
    }
    return true;
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { ta.setSelectionRange(0, text.length); } catch (e) {}
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    if (!ok) throw new Error('copy-unavailable');
    return true;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  /* 복사 피드백 — 아이콘을 골드 체크로, 라벨을 '복사됨!'으로 잠깐 바꿔 준다 */
  function flashCopied(btn, flashText) {
    if (!btn) return;
    var label = btn.querySelector('.mt-share-btn-label, .mt-share-label');
    var ic = btn.querySelector('.mt-share-btn-ic, .mt-share-tile-ic, svg');
    if (ic && !btn._mtIconHTML) btn._mtIconHTML = ic.outerHTML;
    btn.classList.add('is-copied');
    if (ic) ic.outerHTML = ICON.check;
    if (label) {
      if (!btn.dataset.mtLabel) btn.dataset.mtLabel = label.textContent;
      label.textContent = flashText || tr('share.copiedBang', '복사됨!');
    }
    clearTimeout(btn._mtTimer);
    btn._mtTimer = setTimeout(function () {
      btn.classList.remove('is-copied');
      var cur = btn.querySelector('.mt-share-btn-ic, .mt-share-tile-ic, svg');
      if (cur && btn._mtIconHTML) cur.outerHTML = btn._mtIconHTML;
      if (label) label.textContent = btn.dataset.mtLabel || '';
    }, 2400);
  }

  function openIntent(url) {
    var w = window.open(url, '_blank', 'noopener,noreferrer,width=640,height=580');
    if (w) { try { w.opener = null; } catch (e) {} }
  }

  /* 카카오톡·단톡방에 붙여넣을 텍스트 — 제목 / 한 줄 설명 / 링크 */
  function shareText(d) {
    var lines = [];
    if (d && d.title) lines.push(d.title);
    if (d && d.desc) lines.push(d.desc);
    lines.push((d && d.url) || SITE);
    return lines.join('\n');
  }

  function openMailto(d) {
    var href = 'mailto:?subject=' + encodeURIComponent((d && d.title) || document.title || '') +
               '&body=' + encodeURIComponent(shareText(d || { url: SITE }));
    var a = document.createElement('a');
    a.href = href;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    try { a.click(); } catch (e) {}
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 0);
  }

  function nativeShare(data) {
    if (!nativeAvailable(data)) {
      toast(tr('share.nativeFail', '기기의 공유 창을 열 수 없습니다. 링크를 복사해 보내세요.'));
      return;
    }
    try {
      var p = navigator.share({ title: data.title, text: data.desc, url: data.url });
      if (p && typeof p.then === 'function') {
        p.then(function () {
          sheetOutcome = 'shared';
        }, function (err) {
          if (err && err.name === 'AbortError') return;
          toast(tr('share.nativeFail', '기기의 공유 창을 열 수 없습니다. 링크를 복사해 보내세요.'));
        });
      } else {
        sheetOutcome = 'shared';
      }
    } catch (e) {
      toast(tr('share.nativeFail', '기기의 공유 창을 열 수 없습니다. 링크를 복사해 보내세요.'));
    }
  }

  function handleAction(action, btn, data) {
    if (!data) data = resolve(null);
    if (action === 'share') {
      openModal(data);
      return;
    }
    if (action === 'native') {
      nativeShare(data);
      return;
    }
    if (action === 'copy') {
      copyText(data.url).then(function () {
        sheetOutcome = sheetOutcome || 'copied';
        toast(tr('share.copied', '링크를 복사했어요!'));
        flashCopied(btn, tr('share.copiedBang', '복사됨!'));
      }).catch(function () {
        toast(tr('share.copyFail', '복사가 되지 않았습니다. 주소를 직접 선택해 주세요.'));
      });
      return;
    }
    if (action === 'x') {
      openIntent('https://twitter.com/intent/tweet?url=' + encodeURIComponent(data.url) +
        '&text=' + encodeURIComponent(data.title || ''));
      return;
    }
    if (action === 'facebook') {
      openIntent('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(data.url));
      return;
    }
    if (action === 'email') {
      openMailto(data);
      return;
    }
    if (action === 'kakao') {
      copyText(shareText(data)).then(function () {
        sheetOutcome = sheetOutcome || 'copied';
        toast(tr('share.kakaoCopied', '카카오톡·단톡방에 붙여넣어 보내세요!'));
        flashCopied(btn, tr('share.copiedBang', '복사됨!'));
      }).catch(function () {
        toast(tr('share.copyFail', '복사가 되지 않았습니다. 주소를 직접 선택해 주세요.'));
      });
      return;
    }
    if (action === 'naver') {
      openIntent('https://share.naver.com/web/shareView?url=' + encodeURIComponent(data.url) +
        '&title=' + encodeURIComponent(data.title || ''));
    }
  }

  /* ------------------------------------------------------------ quick share */
  /* 헤더·모바일 메뉴·히어로·PR #54 팝업의 '공유하기' — 새 공유 시트를 연다.
     결과는 시트가 닫힐 때 Promise 로 돌려준다: 'shared' | 'copied' | 'closed'
     (팝업은 'shared' 일 때만 닫히므로, 시트에서 공유를 마치면 팝업도 함께 닫힌다) */
  function quickShare(el) {
    var data = resolve(el || null);
    openModal(data);
    return new Promise(function (resolve) {
      if (pendingQuick) {
        var old = pendingQuick;
        pendingQuick = null;
        try { old('opened'); } catch (e) {}
      }
      pendingQuick = resolve;
    });
  }

  /* --------------------------------------------------------------- sheet */
  function tile(action, icon, label, primary) {
    return '<button type="button" class="mt-share-tile' + (primary ? ' mt-share-tile--native' : '') + '"' +
      ' data-mt-share-action="' + action + '">' +
        '<span class="mt-share-tile-ic">' + icon + '</span>' +
        '<span class="mt-share-tile-label mt-share-label">' + esc(label) + '</span>' +
      '</button>';
  }

  function sheetHTML(d) {
    var url = d.url || SITE;
    var title = d.title || domainOf(url);
    var desc = d.desc || '';
    var hasImg = !!d.img;
    var tiles = '';
    if (nativeAvailable(d)) tiles += tile('native', ICON.device, tr('share.native', '기기 공유'), true);
    tiles += tile('x', ICON.x, tr('share.x', 'X (트위터)'));
    tiles += tile('facebook', ICON.facebook, tr('share.facebook', '페이스북'));
    tiles += tile('email', ICON.email, tr('share.email', '이메일'));
    tiles += tile('kakao', ICON.kakao, tr('share.kakao', '카카오톡 복사'));

    return '' +
      '<div class="mt-share-handle" aria-hidden="true"><span></span></div>' +
      '<div class="mt-share-sheet-head">' +
        '<span class="mt-share-sheet-kicker">Mickey Travel Note</span>' +
        '<button type="button" class="mt-share-close" data-mt-share-close aria-label="' + attr(tr('share.close', '공유 시트 닫기')) + '">' + ICON.close + '</button>' +
      '</div>' +
      '<div class="mt-share-sheet-body">' +
        '<article class="mt-share-ticket' + (hasImg ? '' : ' is-plain') + '">' +
          (hasImg
            ? '<div class="mt-share-ticket-media">' +
                '<img class="mt-share-ticket-img" src="' + attr(d.img) + '" alt="" loading="eager" decoding="async">' +
                '<span class="mt-share-ticket-tag">Travel Note</span>' +
                '<span class="mt-share-ticket-stamp" aria-hidden="true"><i>MT</i></span>' +
              '</div>'
            : '') +
          '<div class="mt-share-ticket-body">' +
            '<span class="mt-share-ticket-kicker">' + esc(tr('share.ticketKicker', '이 기록 공유하기')) + '</span>' +
            '<h2 class="mt-share-ticket-title" id="mt-share-sheet-title">' + esc(title) + '</h2>' +
            (desc ? '<p class="mt-share-ticket-desc" id="mt-share-sheet-desc">' + esc(desc) + '</p>' : '') +
          '</div>' +
          '<div class="mt-share-ticket-foot">' +
            '<span class="mt-share-ticket-url">' + ICON.globe + '<span>' + esc(pretty(url)) + '</span></span>' +
            '<span class="mt-share-ticket-brand">Mickey Travel Note</span>' +
          '</div>' +
        '</article>' +
        '<div class="mt-share-copybox">' +
          '<div class="mt-share-copyfield" title="' + attr(url) + '">' + ICON.link +
            '<span class="mt-share-copyurl">' + esc(pretty(url)) + '</span>' +
          '</div>' +
          '<button type="button" class="mt-share-copybtn" data-mt-share-action="copy" aria-label="' + attr(tr('share.copyAria', '공유 링크 복사')) + '">' +
            '<span class="mt-share-btn-ic">' + ICON.copy + '</span>' +
            '<span class="mt-share-btn-label mt-share-label">' + esc(tr('share.copy', '복사')) + '</span>' +
          '</button>' +
        '</div>' +
        '<div class="mt-share-sect"><span>' + esc(tr('share.toLabel', '보낼 곳')) + '</span><i></i></div>' +
        '<div class="mt-share-grid" role="group" aria-label="' + attr(tr('share.toLabel', '보낼 곳')) + '">' + tiles + '</div>' +
        '<p class="mt-share-note">' + esc(tr('share.note', '공유 링크는 mickeytravelnote.kr 주소로 열립니다. 직접 다녀오고 확인한 기록만 담았습니다.')) + '</p>' +
      '</div>';
  }

  function buildModal() {
    modal = document.createElement('div');
    modal.className = 'mt-share-modal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="mt-share-scrim" data-mt-share-close></div>' +
      '<div class="mt-share-dialog" role="dialog" aria-modal="true" ' +
        'aria-labelledby="mt-share-sheet-title" aria-describedby="mt-share-sheet-desc">' +
        '<div class="mt-share-sheet-inner"></div>' +
      '</div>';
    document.body.appendChild(modal);
  }

  function fillSheet(data) {
    if (!modal) return;
    var inner = modal.querySelector('.mt-share-sheet-inner');
    inner.innerHTML = sheetHTML(data);
    var img = inner.querySelector('.mt-share-ticket-img');
    if (img) {
      img.addEventListener('error', function () {
        var media = img.closest('.mt-share-ticket-media');
        var ticket = img.closest('.mt-share-ticket');
        if (media && media.parentNode) media.parentNode.removeChild(media);
        if (ticket) ticket.classList.add('is-plain');
      });
    }
  }

  function lock(on) {
    if (on) document.body.classList.add('mt-share-locked');
    else document.body.classList.remove('mt-share-locked');
  }

  function openModal(data) {
    if (!data) return;
    if (!modal) buildModal();
    current = data;
    sheetOutcome = null;
    clearTimeout(closeTimer);
    fillSheet(data);

    lastFocus = (document.activeElement && document.activeElement !== document.body) ? document.activeElement : null;
    modal.hidden = false;
    lock(true);
    // two frames so the entry transition plays even when re-opening
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { if (modal) modal.classList.add('is-open'); });
    });
    setTimeout(function () {
      var btn = modal && modal.querySelector('.mt-share-close');
      if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); } }
    }, 80);
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      if (!modal) return;
      modal.hidden = true;
      lock(false);
      var r = pendingQuick;
      pendingQuick = null;
      if (r) { try { r(sheetOutcome || 'closed'); } catch (e) {} }
    }, 440);
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    lastFocus = null;
  }

  function trapFocus(e) {
    if (!modal || modal.hidden) return;
    var f = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------------------------------------------------------- story card */
  function storyCard(d) {
    var hasImg = !!d.img;
    return '' +
      '<div class="mt-share-story-inner' + (hasImg ? '' : ' is-plain') + '">' +
        (hasImg
          ? '<figure class="mt-share-story-media">' +
              '<img src="' + attr(d.img) + '" alt="" loading="lazy" decoding="async">' +
              '<span class="mt-share-story-tag">Travel Note</span>' +
            '</figure>'
          : '') +
        '<div class="mt-share-story-body">' +
          '<span class="mt-share-story-kicker">Share this note</span>' +
          '<h2>' + esc(d.title) + '</h2>' +
          (d.desc ? '<p class="mt-share-story-desc">' + esc(d.desc) + '</p>' : '') +
          '<span class="mt-share-story-url">' + ICON.globe + '<span>' + esc(pretty(d.url)) + '</span></span>' +
          '<div class="mt-share-story-actions">' +
            '<button type="button" class="mt-share-btn mt-share-btn--solid" data-mt-share-action="share">' +
              ICON.share + '<span class="mt-share-btn-label">공유하기</span></button>' +
            '<button type="button" class="mt-share-btn mt-share-btn--line" data-mt-share-action="copy">' +
              ICON.link + '<span class="mt-share-btn-label">링크 복사</span></button>' +
            '<div class="mt-share-story-channels">' +
              '<button type="button" class="mt-share-iconbtn" data-mt-share-action="x" aria-label="X에 공유">' + ICON.x + '</button>' +
              '<button type="button" class="mt-share-iconbtn" data-mt-share-action="facebook" aria-label="페이스북에 공유">' + ICON.facebook + '</button>' +
              '<button type="button" class="mt-share-iconbtn" data-mt-share-action="email" aria-label="이메일로 보내기">' + ICON.email + '</button>' +
              '<button type="button" class="mt-share-iconbtn" data-mt-share-action="kakao" aria-label="카카오톡용으로 복사">' + ICON.kakao + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function init() {
    var cards = document.querySelectorAll('[data-mt-share-story]');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].getAttribute('data-mt-share-ready') === '1') continue;
      cards[i].innerHTML = storyCard(resolve(cards[i]));
      cards[i].setAttribute('data-mt-share-ready', '1');
    }
  }

  /* --------------------------------------------------------------- wiring */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    if (t.closest('[data-mt-share-close]')) {
      e.preventDefault();
      closeModal();
      return;
    }
    var quick = t.closest('[data-mt-share-quick]');
    if (quick) {
      e.preventDefault();
      quickShare(quick);
      return;
    }
    var opener = t.closest('[data-mt-share-card],[data-mt-share-page]');
    if (opener) {
      e.preventDefault();
      openModal(resolve(opener));
      return;
    }
    var act = t.closest('[data-mt-share-action]');
    if (act) {
      e.preventDefault();
      var inModal = !!act.closest('.mt-share-modal');
      var scope = inModal ? null :
        (act.closest('[data-mt-share-source],[data-mt-share-story],[data-mt-share-page]') || null);
      handleAction(act.getAttribute('data-mt-share-action'), act, inModal ? current : resolve(scope));
    }
  }, false);

  document.addEventListener('keydown', function (e) {
    if (!modal || modal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') trapFocus(e);
  }, false);

  /* KO · EN · 中文 전환 시 열려 있는 시트 문구도 바로 바꾼다 */
  document.addEventListener('mti18n:change', function () {
    if (!modal || modal.hidden || !current) return;
    var hadFocus = modal.contains(document.activeElement);
    fillSheet(current);
    if (hadFocus) {
      var btn = modal.querySelector('.mt-share-close');
      if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) {} }
    }
  }, false);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, false);
  } else {
    init();
  }

  window.MTShare = {
    open: openModal,
    close: closeModal,
    toast: toast,
    quickShare: quickShare,
    copy: copyText,
    text: shareText,
    site: SITE
  };
})();
