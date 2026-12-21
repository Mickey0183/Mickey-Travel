/*!
 * Mickey Travel · 여행 기록별 방명록 (guestbook)
 * ---------------------------------------------------------------------------
 * 페이지에 아래 한 덩이만 넣으면 방명록이 그 자리에 그려집니다.
 *
 *   <div id="guestbook" data-page="hiroshima-2026"
 *        data-place="히로시마" data-date="2026.12.10~13"
 *        data-flight="tripcom-flights-icn-hij"
 *        data-hotel="tripcom-hiroshima-hotel"></div>
 *   <script src="../assets/guestbook.js"></script>
 *
 * 동작
 *   ① 읽기 : Apps Script 웹앱에 JSONP 로 요청 (로그인·API 키 없이 동작)
 *   ② 쓰기 : 닉네임 + 한 줄 소감을 POST 로 보내고, 실패하면 GET 으로 한 번 더 시도
 *   ③ 표시 : 서버가 돌려준 값을 textContent 로만 그립니다(HTML 주입 차단)
 *   ④ 시트에서 행을 지우거나 숨기면 → 서버가 그 행을 빼고 내려주므로 사이트에서도 사라집니다.
 *
 * 서버(Apps Script)는 구글 스프레드시트 「Mickey-Travel 방명록」에 쌓입니다.
 */

(function () {
  'use strict';

  /* ===== Apps Script 웹앱 주소 ===== */
  var WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbxGZOfa19j-n6A5rR0RBlp3G1gHxH0oPPFX0NqjBp5nxP_vkgox2jm555z9XIBgoyhHqg/exec';

  var MAX_NAME = 20;
  var MAX_BODY = 200;
  var MAX_META = 60;
  var PAGE_SIZE = 8;
  var SHOW_ALL_AFTER = 8;

  var host = document.getElementById('guestbook');
  if (!host) return;

  var cfg = {
    page: host.getAttribute('data-page') || (location.pathname.replace(/\/+$/, '').split('/').pop() || 'top'),
    place: host.getAttribute('data-place') || '',
    date: host.getAttribute('data-date') || '',
    flight: host.getAttribute('data-flight') || '',
    flightLabel: host.getAttribute('data-flight-label') || '이 여행 항공권 보기',
    hotel: host.getAttribute('data-hotel') || '',
    hotelLabel: host.getAttribute('data-hotel-label') || '숙소 요금 보기',
    hintBody: host.getAttribute('data-hint-body') || '',
    hintMeta: host.getAttribute('data-hint-meta') || ''
  };

  var FALLBACK = {
    'tripcom-flights': 'https://kr.trip.com/t/5RAP2z63NX2',
    'tripcom-flights-icn-hij': 'https://kr.trip.com/t/aT7CTl43NX2',
    'tripcom-flights-icn-nrt': 'https://www.trip.com/t/TtYC0U53NX2',
    'tripcom-flights-icn-cts': 'https://www.trip.com/t/e6gGUJ63NX2',
    'tripcom-hiroshima-hotel': 'https://kr.trip.com/t/midL4083NX2',
    'tripcom-hotel-intergate-hiroshima': 'https://www.trip.com/t/x4pkRr6yeX2',
    'tripcom-hiroshima-classic-tour': 'https://www.trip.com/t/wiuL5Y8yeX2',
    'tripcom-tokyo-hotel': 'https://www.trip.com/t/HHIBmS93NX2',
    'tripcom-sapporo-hotel': 'https://www.trip.com/t/AObVkk83NX2',
    'tripcom-lescape-hotel': 'https://www.trip.com/t/ZzUxGTB3NX2',
    'tripcom-ambassador-pullman-hotel': 'https://www.trip.com/t/ZzUxGTB3NX2',
    'tripcom-inspire-hotel': 'https://www.trip.com/t/ZzUxGTB3NX2',
    'tripcom-paradise-hotel': 'https://www.trip.com/t/ZzUxGTB3NX2',
    'niagara-hotel': 'https://accommodation.myrealtrip.com/union/products?keyword=%EB%82%98%EC%9D%B4%EC%95%84%EA%B0%80%EB%9D%BC%20%ED%8F%AD%ED%8F%AC&isDomestic=false&mrtKeyName=Niagara-Falls',
    'tripcom-hotel-keio-plaza': 'https://www.trip.com/t/d5MnqPi2zW2',
    'tripcom-shanghai-novotel': 'https://www.trip.com/t/F0unfoS7GX2',
    'tripcom-flights-icn-pvg': 'https://kr.trip.com/t/5RAP2z63NX2'
  };

  var state = { items: [], shown: PAGE_SIZE, busy: false };

  /* 공항 코드 → 도시 이름 (항공권 버튼 부제에 '인천 → 히로시마' 처럼 표시) */
  var AIRPORT = {
    ICN: '인천', GMP: '김포', PUS: '부산',
    HIJ: '히로시마', NRT: '도쿄/나리타', HND: '도쿄/하네다',
    CTS: '삿포로/신치토세', KIX: '오사카', FUK: '후쿠오카',
    PVG: '상하이/푸둥', JFK: '뉴욕/JFK', EWR: '뉴욕/뉴저지'
  };

  /* ---------------- 작은 도움 함수 ---------------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function qs(params) {
    return Object.keys(params)
      .filter(function (k) { return params[k] !== undefined && params[k] !== null; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); })
      .join('&');
  }

  function browserToken() {
    try {
      var key = 'mickey-gb-token';
      var v = localStorage.getItem(key);
      if (!v || v.length < 10) {
        v = Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem(key, v);
      }
      return v;
    } catch (e) {
      return 'no-storage';
    }
  }

  function fmtDate(v) {
    if (!v) return '';
    var s = String(v);

    /* 시트에는 '2026-11-30 20:40 KST' 처럼 한국 시간 글자로도 쌓입니다.
       이 경우는 이미 한국 시간이므로 그대로 날짜만 뽑습니다. */
    var plain = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    if (plain && !/(z|[+-]\d{2}:?\d{2})$/i.test(s)) {
      return plain[1] + '.' + plain[2] + '.' + plain[3];
    }

    var d = new Date(v);
    if (isNaN(d.getTime())) return s.slice(0, 10).replace(/-/g, '.');
    // UTC(ISO)로 쌓인 값은 한국 날짜로 보여 줍니다.
    var k = new Date(d.getTime() + 9 * 3600 * 1000);
    var y = k.getUTCFullYear();
    var m = ('0' + (k.getUTCMonth() + 1)).slice(-2);
    var dd = ('0' + k.getUTCDate()).slice(-2);
    return y + '.' + m + '.' + dd;
  }

  var jsonpSeq = 0;
  function jsonp(params, done) {
    if (!WEBAPP_URL || WEBAPP_URL.indexOf('__') === 0) {
      done(new Error('아직 방명록 서버 주소가 연결되지 않았습니다.'));
      return;
    }
    var name = '__mickeyGb' + Date.now().toString(36) + (jsonpSeq++);
    var script = document.createElement('script');
    var timer = setTimeout(function () { finish(); done(new Error('응답이 늦어 지연되고 있습니다. 잠시 뒤 다시 시도해 주세요.')); }, 15000);
    var finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try { delete window[name]; } catch (e) { window[name] = undefined; }
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[name] = function (data) { finish(); done(null, data); };
    script.onerror = function () { finish(); done(new Error('방명록을 불러오지 못했습니다.')); };
    script.src = WEBAPP_URL + (WEBAPP_URL.indexOf('?') > -1 ? '&' : '?') + qs(params) + '&callback=' + name;
    document.head.appendChild(script);
  }

  /* ---------------- 여행 예약 카드 ---------------- */
  /* data-flight / data-hotel 의 trip.targets 키는 그대로 두고,
     화면만 '아이콘 + 제목 + 부제'의 큰 카드형 버튼으로 키웠습니다. */
  function flightRoute(key) {
    var m = /^tripcom-flights-([a-z]{3})-([a-z]{3})$/.exec(key || '');
    if (!m) return '';
    var a = AIRPORT[m[1].toUpperCase()];
    var b = AIRPORT[m[2].toUpperCase()];
    return (a && b) ? a + ' → ' + b : '';
  }

  function tripCta(kind, key, title, sub, icon, label) {
    var a = el('a', 'gb-trip-cta gb-trip-cta--' + kind);
    a.href = FALLBACK[key] || 'https://kr.trip.com/';
    a.setAttribute('data-trip', key);
    a.target = '_blank';
    a.rel = 'noopener sponsored';
    if (label) a.setAttribute('aria-label', label);

    var ic = el('span', 'gb-trip-ico', icon);
    ic.setAttribute('aria-hidden', 'true');
    a.appendChild(ic);

    var tx = el('span', 'gb-trip-tx');
    tx.appendChild(el('span', 'gb-trip-t', title));
    tx.appendChild(el('span', 'gb-trip-s', sub));
    a.appendChild(tx);

    var go = el('span', 'gb-trip-go', '→');
    go.setAttribute('aria-hidden', 'true');
    a.appendChild(go);
    return a;
  }

  function buildTripCard() {
    var card = el('section', 'gb-trip');
    card.setAttribute('aria-labelledby', 'gb-trip-title');

    var chip = el('span', 'gb-trip-chip');
    chip.appendChild(el('i', null, '✈'));
    chip.appendChild(document.createTextNode('TRIP.COM · 실시간 최저가 비교'));
    card.appendChild(chip);

    var t = el('h3', 'gb-trip-title', (cfg.place ? cfg.place + ' 여행' : '이 여행') + ', 예약까지 한 번에');
    t.id = 'gb-trip-title';
    card.appendChild(t);

    var descTail = cfg.flight && cfg.hotel
      ? '이 기록에 나온 도시의 항공권과 숙소를 트립닷컴에서 바로 비교하세요.'
      : (cfg.flight
        ? '이 기록에 나온 도시의 항공권을 트립닷컴에서 바로 비교하세요.'
        : '이 기록에 나온 숙소를 트립닷컴에서 바로 비교하세요.');
    card.appendChild(el('p', 'gb-trip-desc', (cfg.date ? cfg.date + ' · ' : '') + descTail));

    var grid = el('div', 'gb-trip-grid');
    if (!cfg.flight || !cfg.hotel) grid.className = 'gb-trip-grid gb-trip-grid--single';

    if (cfg.flight) {
      var route = flightRoute(cfg.flight);
      grid.appendChild(tripCta(
        'primary', cfg.flight,
        '최저가 항공권 확인',
        route ? route + ' · 날짜별 최저가' : '날짜별 최저가 비교',
        '✈️', cfg.flightLabel
      ));
    }
    if (cfg.hotel) {
      grid.appendChild(tripCta(
        cfg.flight ? 'line' : 'primary', cfg.hotel,
        '위치 좋은 호텔 보기',
        '지도·리뷰·가격 비교',
        '🏨', cfg.hotelLabel
      ));
    }
    card.appendChild(grid);

    card.appendChild(el('p', 'gb-trip-note', '제휴 링크 · 예약이 이루어지면 이 사이트에 일부 수수료가 지급될 수 있습니다.'));
    return card;
  }

  /* ---------------- 화면 뼈대 ---------------- */
  var wrap = el('section', 'gb');
  wrap.id = 'guestbook';
  wrap.setAttribute('aria-labelledby', 'gb-title');

  var head = el('div', 'gb-head');
  var kicker = el('span', 'gb-kicker', '✍️ Guestbook');
  head.appendChild(kicker);

  var title = el('h2', 'gb-title');
  title.id = 'gb-title';
  if (cfg.place) {
    title.appendChild(document.createTextNode(cfg.place));
    title.appendChild(el('em', null, ' 다녀오신 분들의 한 줄'));
  } else {
    title.appendChild(document.createTextNode('다녀오신 분들의 한 줄'));
  }
  head.appendChild(title);

  var lead = el('p', 'gb-lead');
  lead.appendChild(document.createTextNode('이 여행을 다녀왔거나, 지금 계획 중이라면 '));
  lead.appendChild(el('b', null, '한 줄'));
  lead.appendChild(document.createTextNode('만 남겨 주세요. 다음 여행자분들께 도움이 됩니다.'));
  head.appendChild(lead);
  wrap.appendChild(head);

  /* 목록 */
  var listHead = el('div', 'gb-list-head');
  listHead.appendChild(el('h3', 'gb-list-title', '남겨 주신 글'));
  var countEl = el('span', 'gb-count', '');
  listHead.appendChild(countEl);
  wrap.appendChild(listHead);

  var list = el('ul', 'gb-list');
  list.setAttribute('aria-live', 'polite');
  wrap.appendChild(list);

  var emptyEl = el('p', 'gb-empty', '불러오는 중…');
  wrap.appendChild(emptyEl);

  var moreBtn = el('button', 'gb-more', '이전 글 더 보기');
  moreBtn.type = 'button';
  moreBtn.style.display = 'none';
  wrap.appendChild(moreBtn);

  /* 쓰기 폼 */
  var form = el('form', 'gb-form');
  form.setAttribute('novalidate', 'novalidate');

  form.appendChild(el('h3', 'gb-form-title', '한 줄 남기기'));

  var row = el('div', 'gb-row');

  var fName = el('label', 'gb-field');
  var lName = el('span', 'gb-label');
  lName.appendChild(document.createTextNode('닉네임'));
  lName.appendChild(el('span', null, ' (필수, 최대 ' + MAX_NAME + '자)'));
  fName.appendChild(lName);
  var iName = el('input', 'gb-input');
  iName.type = 'text';
  iName.name = 'name';
  iName.maxLength = MAX_NAME;
  iName.placeholder = '예: 여행하는 미키';
  iName.autocomplete = 'nickname';
  iName.required = true;
  fName.appendChild(iName);
  row.appendChild(fName);
  form.appendChild(row);

  var fBody = el('label', 'gb-field');
  var lBody = el('span', 'gb-label');
  lBody.appendChild(document.createTextNode('한 줄 소감'));
  lBody.appendChild(el('span', null, ' (필수, 최대 ' + MAX_BODY + '자)'));
  fBody.appendChild(lBody);
  var iBody = el('textarea', 'gb-textarea');
  iBody.name = 'body';
  iBody.maxLength = MAX_BODY;
  iBody.rows = 3;
  iBody.placeholder = cfg.hintBody || '예: 미야지마 오전 배가 한산해서 신사 사진을 여유 있게 찍었어요. 로프웨이는 15시 전에 내려오세요.';
  iBody.required = true;
  fBody.appendChild(iBody);
  fBody.appendChild(el('span', 'gb-hint', '0 / ' + MAX_BODY));
  form.appendChild(fBody);

  var fMeta = el('label', 'gb-field');
  var lMeta = el('span', 'gb-label');
  lMeta.appendChild(document.createTextNode('한 줄 메모'));
  lMeta.appendChild(el('span', null, ' (선택 — 다녀온 시기·항공편·숙소 등)'));
  fMeta.appendChild(lMeta);
  var iMeta = el('input', 'gb-input');
  iMeta.type = 'text';
  iMeta.name = 'meta';
  iMeta.maxLength = MAX_META;
  iMeta.placeholder = cfg.hintMeta || '예: 2026.12 · 인천→히로시마 · 인터게이트';
  fMeta.appendChild(iMeta);
  form.appendChild(fMeta);

  /* 허니팟 (사람에게는 숨김) */
  var pot = el('label', 'gb-pot');
  pot.setAttribute('aria-hidden', 'true');
  var iPot = el('input', 'gb-input');
  iPot.type = 'text';
  iPot.name = 'website';
  iPot.tabIndex = -1;
  iPot.autocomplete = 'off';
  iPot.setAttribute('aria-hidden', 'true');
  pot.appendChild(iPot);
  form.appendChild(pot);

  var actions = el('div', 'gb-actions');
  var submit = el('button', 'gb-submit', '한 줄 남기기');
  submit.type = 'submit';
  actions.appendChild(submit);
  form.appendChild(actions);

  var msg = el('p', 'gb-msg', '');
  msg.setAttribute('role', 'status');
  msg.setAttribute('aria-live', 'polite');
  form.appendChild(msg);

  var note = el('p', 'gb-note', '');
  note.appendChild(document.createTextNode('닉네임과 소감만 저장합니다. 이메일·전화번호는 받지 않고, 남긴 글은 이 페이지에만 보입니다. 운영자가 스프레드시트에서 지우면 바로 내려갑니다.'));
  form.appendChild(note);
  wrap.appendChild(form);

  /* 항공권·숙소 예약 카드 (기존 트립닷컴 제휴 링크 재사용, data-trip 키 그대로) */
  var tripCard = null;
  if (cfg.flight || cfg.hotel) {
    tripCard = buildTripCard();
  }

  host.parentNode.replaceChild(wrap, host);
  /* 방명록 카드 바깥, 바로 아래에 별도 카드로 붙입니다. */
  if (tripCard) wrap.parentNode.insertBefore(tripCard, wrap.nextSibling);

  /* partner-links.js 가 이미 초기화된 경우에도 주소를 채웁니다. */
  try {
    if (window.MickeyPartner && typeof window.MickeyPartner.apply === 'function') {
      window.MickeyPartner.apply(wrap);
      if (tripCard) window.MickeyPartner.apply(tripCard);
    }
  } catch (e) { /* 기본 href 로 동작 */ }

  /* ---------------- 목록 그리기 ---------------- */
  function render() {
    list.textContent = '';
    var total = state.items.length;
    countEl.textContent = total ? total + '개의 한 줄' : '';
    emptyEl.textContent = '아직 남겨진 글이 없습니다. 첫 번째 한 줄을 남겨 주세요.';
    emptyEl.style.display = total ? 'none' : '';
    moreBtn.style.display = total > state.shown ? '' : 'none';
    moreBtn.textContent = '이전 글 더 보기 (' + (total - state.shown) + ')';

    state.items.slice(0, state.shown).forEach(function (it) {
      var li = el('li', 'gb-item');

      var top = el('div', 'gb-item-top');
      top.appendChild(el('span', 'gb-who', it.name || '익명'));
      top.appendChild(el('span', 'gb-when', fmtDate(it.created)));
      if (it.meta) top.appendChild(el('span', 'gb-tag', it.meta));
      li.appendChild(top);

      li.appendChild(el('p', 'gb-body', it.body || ''));
      list.appendChild(li);
    });
  }

  moreBtn.addEventListener('click', function () {
    state.shown += SHOW_ALL_AFTER;
    render();
  });

  function load() {
    jsonp({ action: 'list', page: cfg.page, t: Date.now() }, function (err, data) {
      if (err) {
        if (!state.items.length) {
          emptyEl.textContent = '방명록을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.';
        }
        return;
      }
      if (data && data.ok && Array.isArray(data.items)) {
        state.items = data.items;
        render();
      } else if (!state.items.length) {
        /* 서버의 PAGES 화이트리스트에 아직 없는 페이지(재배포 전)일 때 */
        emptyEl.textContent = (data && data.error === '알 수 없는 페이지입니다.')
          ? '방명록을 준비하고 있습니다. 곧 열립니다.'
          : '방명록을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.';
      }
    });
  }

  /* ---------------- 쓰기 ---------------- */
  function setMsg(text, kind) {
    msg.textContent = text || '';
    if (kind) msg.setAttribute('data-state', kind);
    else msg.removeAttribute('data-state');
  }

  var bodyHint = fBody.querySelector('.gb-hint');
  iBody.addEventListener('input', function () {
    bodyHint.textContent = iBody.value.length + ' / ' + MAX_BODY;
  });

  function submitPayload(payload, done) {
    /* Apps Script 웹앱은 POST 뒤 302 로 응답을 돌려주는 구조라,
       어느 브라우저에서나 확실히 동작하는 JSONP(GET) 방식으로 보냅니다.
       t=... 는 브라우저·CDN 캐시를 피하기 위한 값입니다. */
    jsonp(Object.assign({ action: 'create', t: Date.now() }, payload), done);
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (state.busy) return;

    var name = iName.value.trim().replace(/\s+/g, ' ');
    var body = iBody.value.trim();
    var meta = iMeta.value.trim().replace(/\s+/g, ' ');

    if (iPot.value) { /* 봇: 조용히 성공한 척 */ setMsg('남겨 주셔서 고맙습니다!', 'ok'); return; }
    if (!name) { setMsg('닉네임을 적어 주세요.', 'err'); iName.focus(); return; }
    if (!body) { setMsg('한 줄 소감을 적어 주세요.', 'err'); iBody.focus(); return; }
    if (body.length < 2) { setMsg('두 글자 이상 적어 주세요.', 'err'); iBody.focus(); return; }
    if (/https?:\/\/|www\./i.test(body) || /https?:\/\/|www\./i.test(meta)) {
      setMsg('링크가 들어간 글은 남길 수 없습니다. 링크 없이 적어 주세요.', 'err');
      return;
    }

    state.busy = true;
    submit.disabled = true;
    submit.textContent = '남기는 중…';
    setMsg('');

    submitPayload({ page: cfg.page, name: name, body: body, meta: meta, tk: browserToken() }, function (err, data) {
      state.busy = false;
      submit.disabled = false;
      submit.textContent = '한 줄 남기기';

      if (err) {
        setMsg('지금은 남기지 못했습니다. 잠시 뒤 다시 시도해 주세요.', 'err');
        return;
      }
      if (!data || data.ok === false) {
        setMsg((data && data.error) || '남기지 못했습니다. 잠시 뒤 다시 시도해 주세요.', 'err');
        return;
      }

      setMsg('남겨 주셔서 고맙습니다! 소중한 한 줄 잘 받았습니다.', 'ok');
      form.reset();
      bodyHint.textContent = '0 / ' + MAX_BODY;

      var item = data.item || { name: name, body: body, meta: meta, created: new Date().toISOString() };
      state.items.unshift(item);
      state.shown = Math.max(state.shown, 1);
      render();

      /* 서버에 실제로 쌓였는지 한 번 더 확인 */
      setTimeout(load, 1500);
    });
  });

  render();
  load();
})();
