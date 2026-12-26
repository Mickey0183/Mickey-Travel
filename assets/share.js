/* ==========================================================================
   Mickey Travel — share module (assets/share.js)
   - Builds the share modal from og: tags / data-share-* attributes
   - Renders the editorial share card on each story page
   - Native share sheet when available, copy link + toast, X / Naver intents
   No dependencies. Safe to include on every page (idempotent).
   ========================================================================== */
(function () {
  'use strict';

  var SITE = 'https://mickeytravelnote.kr/';

  var ICON = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="M8.4 10.7 15.6 6.8M8.4 13.3l7.2 3.9"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.2 13.8a4 4 0 0 0 5.7 0l2.9-2.9a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M13.8 10.2a4 4 0 0 0-5.7 0l-2.9 2.9a4 4 0 0 0 5.7 5.7l1.2-1.2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 12.6 4.6 4.6L19.5 6.8"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.2 12h17.6M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',
    mark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.6 4h5.1l3.2 5.1L17.5 4h1.9l-4.7 6.4L19.6 20h-5.1l-3.4-5.4L7.3 20H5.4l5-6.7L5.6 4Z"/></svg>'
  };

  var modal = null;
  var current = null;
  var lastFocus = null;
  var closeTimer = null;
  var toastTimer = null;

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

  /* --------------------------------------------------------------- action */
  function actionButtons(variant) {
    var solid = variant === 'bar' ? 'mt-share-btn--solid' : 'mt-share-btn--solid';
    return '' +
      '<button type="button" class="mt-share-btn ' + solid + '" data-mt-share-action="share">' +
        ICON.share + '<span class="mt-share-btn-label">공유하기</span></button>' +
      '<button type="button" class="mt-share-btn mt-share-btn--line" data-mt-share-action="copy">' +
        ICON.link + '<span class="mt-share-btn-label">링크 복사</span></button>' +
      '<button type="button" class="mt-share-chip" data-mt-share-action="x" aria-label="X에 공유">' +
        '<span class="mt-share-mark">X</span>X</button>' +
      '<button type="button" class="mt-share-chip" data-mt-share-action="naver" aria-label="네이버로 공유">' +
        '<span class="mt-share-mark">N</span>네이버</button>';
  }

  function nativeAvailable(data) {
    if (typeof navigator.share !== 'function') return false;
    if (typeof navigator.canShare === 'function') {
      try { return navigator.canShare({ url: data.url }); } catch (e) { return true; }
    }
    return true;
  }

  function shareNative(data) {
    try {
      var p = navigator.share({ title: data.title, text: data.desc, url: data.url });
      if (p && p.catch) {
        p.catch(function (err) {
          if (err && err.name === 'AbortError') return;
          openModal(data);
        });
      }
    } catch (e) {
      openModal(data);
    }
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

  function flashCopied(btn) {
    if (!btn) return;
    var label = btn.querySelector('.mt-share-btn-label');
    var svg = btn.querySelector('svg');
    if (svg && !btn._mtIconHTML) btn._mtIconHTML = svg.outerHTML;
    btn.classList.add('is-copied');
    if (svg) svg.outerHTML = ICON.check;
    if (label) {
      if (!btn.dataset.mtLabel) btn.dataset.mtLabel = label.textContent;
      label.textContent = tr('share.copiedBtn', '복사됨');
    }
    clearTimeout(btn._mtTimer);
    btn._mtTimer = setTimeout(function () {
      btn.classList.remove('is-copied');
      var cur = btn.querySelector('svg');
      if (cur && btn._mtIconHTML) cur.outerHTML = btn._mtIconHTML;
      if (label) label.textContent = btn.dataset.mtLabel || '링크 복사';
    }, 2400);
  }

  function openIntent(url) {
    var w = window.open(url, '_blank', 'noopener,noreferrer,width=640,height=580');
    if (w) { try { w.opener = null; } catch (e) {} }
  }

  function handleAction(action, btn, data) {
    if (action === 'share') {
      if (nativeAvailable(data)) shareNative(data);
      else openModal(data);
      return;
    }
    if (action === 'copy') {
      copyText(data.url).then(function () {
        toast(tr('share.copied', '링크를 복사했어요!'));
        flashCopied(btn);
      }).catch(function () {
        toast(tr('share.copyFail', '복사가 되지 않았습니다. 주소를 직접 선택해 주세요.'));
      });
      return;
    }
    if (action === 'x') {
      openIntent('https://twitter.com/intent/tweet?url=' + encodeURIComponent(data.url) +
        '&text=' + encodeURIComponent(data.title));
      return;
    }
    if (action === 'naver') {
      openIntent('https://share.naver.com/web/shareView?url=' + encodeURIComponent(data.url) +
        '&title=' + encodeURIComponent(data.title));
    }
  }

  /* ------------------------------------------------------------ quick share */
  /* 한 번에 보내기 — Web Share API(navigator.share) 우선, 미지원 PC 브라우저는 링크 복사 + 토스트.
     결과를 Promise 로 돌려준다: 'shared' | 'copied' | 'cancelled' | 'failed'
     - 정식 오픈 팝업의 '공유하기', 헤더·모바일 메뉴·히어로의 [data-mt-share-quick] 버튼이 함께 씁니다. */
  function copyAndToast(url) {
    return copyText(url).then(function () {
      toast(tr('share.copied', '링크를 복사했어요!'));
      return 'copied';
    }, function () {
      toast(tr('share.copyFail', '복사가 되지 않았습니다. 주소를 직접 선택해 주세요.'));
      return 'failed';
    });
  }

  function quickShare(el) {
    var data = resolve(el || null);
    var url = data.url || SITE;
    if (nativeAvailable(data)) {
      try {
        var p = navigator.share({ title: data.title, text: data.desc, url: url });
        if (p && typeof p.then === 'function') {
          return p.then(function () {
            return 'shared';
          }, function (err) {
            if (err && err.name === 'AbortError') return 'cancelled';
            return copyAndToast(url);
          });
        }
        return Promise.resolve('shared');
      } catch (e) {
        return copyAndToast(url);
      }
    }
    return copyAndToast(url);
  }

  /* --------------------------------------------------------------- modal */
  function buildModal() {
    modal = document.createElement('div');
    modal.className = 'mt-share-modal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="mt-share-scrim" data-mt-share-close></div>' +
      '<div class="mt-share-dialog" role="dialog" aria-modal="true" ' +
        'aria-labelledby="mt-share-modal-title" aria-describedby="mt-share-modal-desc">' +
        '<button type="button" class="mt-share-close" data-mt-share-close aria-label="공유 창 닫기">' + ICON.close + '</button>' +
        '<div class="mt-share-dialog-media"><img class="mt-share-dialog-img" alt="" width="880" height="660"></div>' +
        '<div class="mt-share-dialog-body">' +
          '<span class="mt-share-dialog-kicker">Share the note · 미키 여행노트</span>' +
          '<h2 class="mt-share-dialog-title" id="mt-share-modal-title"></h2>' +
          '<p class="mt-share-dialog-desc" id="mt-share-modal-desc"></p>' +
          '<div class="mt-share-dialog-url">' + ICON.globe + '<span></span></div>' +
          '<div class="mt-share-dialog-actions">' +
            '<div class="mt-share-actions-row">' +
              '<button type="button" class="mt-share-btn mt-share-btn--solid" data-mt-share-action="share">' +
                ICON.share + '<span class="mt-share-btn-label">공유하기</span></button>' +
              '<button type="button" class="mt-share-btn mt-share-btn--line" data-mt-share-action="copy">' +
                ICON.link + '<span class="mt-share-btn-label">링크 복사</span></button>' +
            '</div>' +
            '<div class="mt-share-actions-sns">' +
              '<button type="button" class="mt-share-chip" data-mt-share-action="x" aria-label="X에 공유">' +
                '<span class="mt-share-mark">X</span>X에 공유</button>' +
              '<button type="button" class="mt-share-chip" data-mt-share-action="naver" aria-label="네이버로 공유">' +
                '<span class="mt-share-mark">N</span>네이버</button>' +
            '</div>' +
          '</div>' +
          '<p class="mt-share-dialog-note">공유 링크는 mickeytravelnote.kr 주소로 열립니다. ' +
            '직접 다녀오고 확인한 기록만 담았습니다.</p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  }

  function lock(on) {
    if (on) document.body.classList.add('mt-share-locked');
    else document.body.classList.remove('mt-share-locked');
  }

  function openModal(data) {
    if (!data) return;
    if (!modal) buildModal();
    current = data;
    clearTimeout(closeTimer);

    var titleEl = modal.querySelector('.mt-share-dialog-title');
    var descEl = modal.querySelector('.mt-share-dialog-desc');
    var urlEl = modal.querySelector('.mt-share-dialog-url span');
    var imgEl = modal.querySelector('.mt-share-dialog-img');

    titleEl.textContent = data.title || '';
    descEl.textContent = data.desc || '';
    descEl.style.display = data.desc ? '' : 'none';
    urlEl.textContent = pretty(data.url);
    urlEl.parentNode.title = data.url;
    if (data.img) { imgEl.src = data.img; imgEl.style.visibility = ''; }
    else { imgEl.removeAttribute('src'); imgEl.style.visibility = 'hidden'; }

    lastFocus = document.activeElement;
    modal.hidden = false;
    lock(true);
    // two frames so the entry transition plays even when re-opening
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { if (modal) modal.classList.add('is-open'); });
    });
    setTimeout(function () {
      var btn = modal && modal.querySelector('.mt-share-close');
      if (btn) btn.focus();
    }, 70);
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      if (!modal) return;
      modal.hidden = true;
      lock(false);
    }, 340);
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus(); } catch (e) {}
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
    return '' +
      '<div class="mt-share-story-inner">' +
        '<figure class="mt-share-story-media">' +
          (d.img ? '<img src="' + attr(d.img) + '" alt="" loading="lazy">' : '') +
        '</figure>' +
        '<div class="mt-share-story-body">' +
          '<span class="mt-share-story-kicker">Share this note</span>' +
          '<h2>' + esc(d.title) + '</h2>' +
          '<p class="mt-share-story-desc">' + esc(d.desc) + '</p>' +
          '<span class="mt-share-story-url">' + ICON.globe + '<span>' + esc(pretty(d.url)) + '</span></span>' +
          '<div class="mt-share-story-actions">' + actionButtons('story') + '</div>' +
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
    site: SITE
  };
})();
