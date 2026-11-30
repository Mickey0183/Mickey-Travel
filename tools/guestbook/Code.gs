/**
 * Mickey-Travel · 여행 기록별 방명록 — Google Apps Script 웹앱
 * ---------------------------------------------------------------------------
 * 이 파일 하나를 Apps Script 프로젝트(스프레드시트에 붙은 것이 아니어도 됨)에
 * 통째로 넣고, 웹앱으로 배포하면 끝입니다.
 *
 *   · 실행 계정(Execute as)  : 나
 *   · 액세스 권한(Who has access): 모든 사용자(Anyone)   ← 로그인 없이 보는 방문자용
 *
 * 저장 위치: 구글 스프레드시트 「Mickey-Travel 방명록」
 *   A 접수번호 · B 페이지 · C 닉네임 · D 한 줄 소감 · E 메모 · F 남긴 시각
 *   G 공개(Y/N) · H 토큰해시 · I 중복방지해시
 *
 * 시트에서 관리하는 법
 *   - 행을 지우면        → 사이트에서 바로 사라집니다.
 *   - 행을 숨기면(우클릭 → 행 숨기기) → 사이트에서 사라집니다.
 *   - G열 '공개'에 N 을 적으면     → 사이트에서 사라집니다(기록은 남김).
 *   필터로 숨긴 행도 똑같이 빠집니다.
 */

var SPREADSHEET_ID = '1cz7NNfaopkn6VZO_CMI3OIJtMZJkWNTqv6pGOst08v8';
var SHEET_NAME = '방명록';

var MAX_NAME = 20;
var MAX_BODY = 200;
var MAX_META = 60;
var MAX_ITEMS = 200;          // 한 페이지에 내려줄 최대 글 수
var MIN_INTERVAL_SEC = 20;    // 같은 브라우저에서 연속으로 남길 때 최소 간격
var MAX_PER_HOUR = 6;         // 같은 브라우저에서 한 시간에 남길 수 있는 글 수
var MAX_PER_HOUR_ALL = 80;    // 사이트 전체 한 시간 상한(도배 차단)
var DUP_WINDOW_SEC = 600;     // 같은 내용 중복 차단 시간

var PAGES = {
  'hiroshima-2026': true,
  'tokyo-2026': true,
  'sapporo-2026': true,
  'lescape-hocance': true
};

/* ========================================================================== */
/*  GET — 목록 읽기 / (막힌 환경용) 글쓰기                                        */
/* ========================================================================== */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = String(p.action || 'list');
  var result;

  try {
    if (action === 'create') {
      result = createEntry_(p);
    } else if (action === 'ping') {
      result = { ok: true, pong: true, sheet: SHEET_NAME, pages: Object.keys(PAGES) };
    } else {
      result = listEntries_(p);
    }
  } catch (err) {
    result = { ok: false, error: '잠시 뒤 다시 시도해 주세요.', detail: String(err) };
  }

  return respond_(result, p.callback);
}

/* ========================================================================== */
/*  POST — 글쓰기                                                              */
/* ========================================================================== */
function doPost(e) {
  var p = {};
  try {
    if (e && e.postData && e.postData.contents) {
      p = JSON.parse(e.postData.contents);
    }
  } catch (err) {
    p = {};
  }
  if (e && e.parameter) {
    Object.keys(e.parameter).forEach(function (k) {
      if (p[k] === undefined) p[k] = e.parameter[k];
    });
  }
  if (e && e.postData && e.postData.type === 'application/x-www-form-urlencoded' && e.postData.contents) {
    e.postData.contents.split('&').forEach(function (pair) {
      var i = pair.indexOf('=');
      if (i < 0) return;
      var k = decodeURIComponent(pair.slice(0, i).replace(/\+/g, ' '));
      var v = decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' '));
      if (p[k] === undefined) p[k] = v;
    });
  }

  var result;
  try {
    result = createEntry_(p);
  } catch (err) {
    result = { ok: false, error: '잠시 뒤 다시 시도해 주세요.', detail: String(err) };
  }
  return respond_(result, p.callback);
}

/* ========================================================================== */
/*  글 읽기                                                                    */
/* ========================================================================== */
function listEntries_(p) {
  var page = clean_(p.page, 40);
  if (page && !PAGES[page]) return { ok: false, error: '알 수 없는 페이지입니다.' };

  var cache = CacheService.getScriptCache();
  var cacheKey = 'gb:list:' + (page || 'all');
  if (!p.fresh) {
    var hit = cache.get(cacheKey);
    if (hit) return JSON.parse(hit);
  }

  var sheet = getSheet_();
  var last = sheet.getLastRow();
  if (last < 2) {
    return { ok: true, page: page, items: [], total: 0 };
  }

  var values = sheet.getRange(2, 1, last - 1, 9).getValues();
  var items = [];

  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var rowNumber = i + 2;
    var rowPage = String(row[1] || '').trim();

    if (page && rowPage !== page) continue;
    if (!isPublic_(row[6])) continue;
    if (isRowHidden_(sheet, rowNumber)) continue;

    var body = String(row[3] || '').trim();
    if (!body) continue;

    items.push({
      name: String(row[2] || '').trim().slice(0, MAX_NAME),
      body: body.slice(0, MAX_BODY),
      meta: String(row[4] || '').trim().slice(0, MAX_META),
      created: toIso_(row[5])
    });
  }

  items.reverse();                       // 최신 글이 위로
  var total = items.length;
  if (items.length > MAX_ITEMS) items = items.slice(0, MAX_ITEMS);

  var out = { ok: true, page: page, total: total, items: items };
  try { cache.put(cacheKey, JSON.stringify(out), 20); } catch (err) {}
  return out;
}

/* ========================================================================== */
/*  글쓰기                                                                    */
/* ========================================================================== */
function createEntry_(p) {
  /* 1) 허니팟 — 사람에게는 보이지 않는 칸. 봇이면 저장하지 않고 성공한 척. */
  if (clean_(p.website, 200)) {
    return { ok: true, item: { name: '', body: '', meta: '', created: new Date().toISOString() }, spam: true };
  }

  var page = clean_(p.page, 40);
  var name = oneLine_(p.name, MAX_NAME);
  var body = oneLine_(p.body, MAX_BODY);
  var meta = oneLine_(p.meta, MAX_META);
  var tk = clean_(p.tk, 64) || 'none';

  if (!page || !PAGES[page]) return { ok: false, error: '알 수 없는 페이지입니다.' };
  if (!name) return { ok: false, error: '닉네임을 적어 주세요.' };
  if (!body) return { ok: false, error: '한 줄 소감을 적어 주세요.' };
  if (body.length < 2) return { ok: false, error: '두 글자 이상 적어 주세요.' };

  var linkish = /https?:\/\/|www\.|<|>/i;
  if (linkish.test(body) || linkish.test(meta) || linkish.test(name)) {
    return { ok: false, error: '링크나 태그가 들어간 글은 남길 수 없습니다.' };
  }

  /* 2) 도배 제한 */
  var cache = CacheService.getScriptCache();
  var tkHash = hash_(tk);
  var now = Math.floor(Date.now() / 1000);
  var hourKey = Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');

  var lastPost = Number(cache.get('gb:last:' + tkHash) || 0);
  if (lastPost && now - lastPost < MIN_INTERVAL_SEC) {
    return { ok: false, error: '조금 전에 남기셨습니다. ' + (MIN_INTERVAL_SEC - (now - lastPost)) + '초 뒤에 다시 남겨 주세요.' };
  }

  var perHour = Number(cache.get('gb:cnt:' + tkHash + ':' + hourKey) || 0);
  if (perHour >= MAX_PER_HOUR) {
    return { ok: false, error: '한 시간에 남길 수 있는 글 수를 넘었습니다. 잠시 뒤 다시 시도해 주세요.' };
  }

  var allHour = Number(cache.get('gb:cnt:all:' + hourKey) || 0);
  if (allHour >= MAX_PER_HOUR_ALL) {
    return { ok: false, error: '지금 남기는 분이 많습니다. 잠시 뒤 다시 시도해 주세요.' };
  }

  var dupKey = 'gb:dup:' + hash_(page + '|' + name + '|' + body);
  if (cache.get(dupKey)) {
    return { ok: false, error: '같은 글을 방금 남기셨습니다.' };
  }

  /* 3) 시트에 저장 */
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);

  var entry;
  try {
    var sheet = getSheet_();
    var created = new Date();
    var id = Utilities.formatDate(created, 'Asia/Seoul', 'yyyyMMdd-HHmmss') + '-' + Math.random().toString(36).slice(2, 6);

    sheet.appendRow([id, page, name, body, meta, created, 'Y', hash_(tk).slice(0, 12), hash_(name + body).slice(0, 12)]);

    entry = {
      name: name,
      body: body,
      meta: meta,
      created: created.toISOString()
    };
  } finally {
    lock.releaseLock();
  }

  /* 4) 제한 기록 + 목록 캐시 비우기 */
  try {
    cache.put('gb:last:' + tkHash, String(now), 3600);
    cache.put('gb:cnt:' + tkHash + ':' + hourKey, String(perHour + 1), 3600);
    cache.put('gb:cnt:all:' + hourKey, String(allHour + 1), 3600);
    cache.put(dupKey, '1', DUP_WINDOW_SEC);
    cache.remove('gb:list:' + page);
  } catch (err) {}

  return { ok: true, item: entry };
}

/* ========================================================================== */
/*  도우미                                                                     */
/* ========================================================================== */
function getSheet_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['접수번호', '페이지', '닉네임', '한 줄 소감', '메모', '남긴 시각', '공개', '토큰해시', '중복해시']);
    sheet.getRange(1, 1, 1, 9).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function isRowHidden_(sheet, rowNumber) {
  try {
    if (sheet.isRowHiddenByUser(rowNumber)) return true;
    var maxCol = sheet.getMaxColumns();
    if (maxCol > 0 && sheet.isRowHiddenByFilter(rowNumber)) return true;
  } catch (err) {}
  return false;
}

function isPublic_(v) {
  var s = String(v == null ? '' : v).trim().toUpperCase();
  if (!s) return true;
  return !(s === 'N' || s === 'NO' || s === 'X' || s === 'FALSE' || s === '비공개' || s === '숨김');
}

function clean_(v, max) {
  if (v === undefined || v === null) return '';
  return String(v).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max || 200);
}

function oneLine_(v, max) {
  if (v === undefined || v === null) return '';
  return String(v)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max || 200);
}

function toIso_(v) {
  if (v instanceof Date) return v.toISOString();
  var s = String(v || '').trim();
  if (!s) return new Date().toISOString();
  var d = new Date(s);
  if (!isNaN(d.getTime())) return d.toISOString();
  return s;
}

function hash_(s) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8);
  return raw.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function respond_(result, callback) {
  var json = JSON.stringify(result);
  if (callback && /^[A-Za-z0-9_.$]{1,64}$/.test(String(callback))) {
    return ContentService
      .createTextOutput(String(callback) + '(' + json + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/* ========================================================================== */
/*  시트 정리 (처음 한 번만, 또는 서식을 되돌리고 싶을 때 편집기에서 실행)          */
/*  편집기 상단 함수 선택에서 setupSheet 를 고르고 [실행] 을 누르면 됩니다.        */
/* ========================================================================== */
function setupSheet() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  ss.setSpreadsheetTimeZone('Asia/Seoul');

  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['접수번호', '페이지', '닉네임', '한 줄 소감', '메모', '남긴 시각', '공개', '토큰해시', '중복해시']);
  }

  var head = sheet.getRange(1, 1, 1, 9);
  head.setFontWeight('bold').setBackground('#efece6').setFontColor('#3d3a35').setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 34);

  sheet.setColumnWidth(1, 150);
  sheet.setColumnWidth(2, 160);
  sheet.setColumnWidth(3, 130);
  sheet.setColumnWidth(4, 420);
  sheet.setColumnWidth(5, 240);
  sheet.setColumnWidth(6, 130);
  sheet.setColumnWidth(7, 70);
  sheet.setColumnWidth(8, 120);
  sheet.setColumnWidth(9, 120);

  sheet.getRange(2, 4, sheet.getMaxRows() - 1, 1).setWrap(true);
  sheet.getRange(2, 5, sheet.getMaxRows() - 1, 1).setWrap(true);
  sheet.getRange(2, 6, sheet.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm');

  var pageRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(Object.keys(PAGES), true).setAllowInvalid(true).build();
  sheet.getRange(2, 2, sheet.getMaxRows() - 1, 1).setDataValidation(pageRule);

  var publicRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Y', 'N'], true).setAllowInvalid(true).build();
  sheet.getRange(2, 7, sheet.getMaxRows() - 1, 1).setDataValidation(publicRule);

  return 'done';
}
