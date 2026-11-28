/*!
 * Mickey Travel · 마이리얼트립 파트너 링크 설정
 * ---------------------------------------------------------------------------
 * 이 파일 하나만 고치면 대문(index.html)과 히로시마 가이드
 * (hiroshima-2026/index.html)의 모든 '마이리얼트립에서 예약하기' 버튼
 * 주소가 한꺼번에 바뀝니다. 다른 파일은 건드릴 필요가 없습니다.
 *
 * ── 지금 상태 ─────────────────────────────────────────────────────────────
 *   partner.code 와 partner.trackingTemplate 이 비어 있습니다.
 *   그래서 지금은 각 버튼이 myrealtrip.com 의 공식 검색·홈 주소로 열립니다.
 *
 * ── 파트너스 링크를 받으면 (여기 두 곳만) ─────────────────────────────────
 *   ① partner.trackingTemplate — 파트너스 전용 링크 형식이 나온 경우
 *        예) 'https://link.myrealtrip.com/aff?u={url}&pid={code}'
 *        {url}  → 각 버튼의 기본 주소 (URL 인코딩됨)
 *        {url_raw} → 인코딩하지 않은 기본 주소
 *        {code} → partner.code 값
 *      파트너스 콘솔이 이런 형식을 안내하면 이 방식이 가장 정확합니다.
 *
 *   ② partner.code — 파트너 코드(추적 ID)만 받은 경우
 *      trackingTemplate 이 비어 있으면, 기본 주소 뒤에
 *        utm_source=mickey-travel & utm_medium=partner
 *        utm_campaign=travel-notes & utm_content=<code>
 *      가 자동으로 붙습니다. (이미 같은 값이 있으면 덮어쓰지 않음)
 *
 * ── 개별 주소 바꾸기 ─────────────────────────────────────────────────────
 *   아래 targets 안의 항목을 고치면 그 버튼에만 적용됩니다.
 *     url    : 완성된 주소 (있으면 가장 우선)
 *     path   : site 뒤에 붙는 경로
 *     params : 쿼리 파라미터 (q, tab, selected …)
 *     label  : 문서·화면용 이름
 *   새 항목을 추가하면 HTML 에서 data-mrt="새키" 로 바로 쓸 수 있습니다.
 *
 * ── HTML 에서 쓰는 법 ───────────────────────────────────────────────────
 *   <a href="https://www.myrealtrip.com/" data-mrt="hiroshima-tours">
 *     마이리얼트립에서 예약하기
 *   </a>
 *   → 이 스크립트가 href 를 위 설정으로 채우고 target="_blank",
 *     rel="noopener sponsored" 를 붙입니다.
 *     자바스크립트가 막혀 있어도 기본 href(마이리얼트립 홈)로 열리므로
 *     버튼은 그대로 동작합니다.
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';

  var SITE = 'https://www.myrealtrip.com';

  var CONFIG = {
    site: SITE,

    /* ① 파트너스 설정 — 지금은 비어 있음 */
    partner: {
      trackingTemplate: '',   // 예: 'https://link.myrealtrip.com/aff?u={url}&pid={code}'
      code: '',               // 예: 'mickey0612'
      utm: {
        source: 'mickey-travel',
        medium: 'partner',
        campaign: 'travel-notes'
      }
    },

    /* ② 버튼별 목적지 */
    targets: {
      'mrt-home': {
        label: '마이리얼트립 홈',
        url: SITE + '/'
      },

      /* 히로시마 — 키워드 검색 + 카테고리 */
      'hiroshima-tours': {
        label: '히로시마 투어·티켓 전체',
        path: '/search',
        params: { q: '히로시마', tab: 'tour' }
      },
      'hiroshima-transit': {
        label: '히로시마 교통·이동 (타비 패스, JR 패스, 리무진)',
        path: '/search',
        params: { q: '히로시마', tab: 'tour', selected: 'themeGrid:3053836' }
      },
      'hiroshima-tickets': {
        label: '히로시마 입장권 모음',
        path: '/search',
        params: { q: '히로시마', tab: 'tour', selected: 'themeGrid:3132614' }
      },
      'hiroshima-experience': {
        label: '히로시마 체험·클래스',
        path: '/search',
        params: { q: '히로시마', tab: 'tour', selected: 'themeGrid:3053839' }
      },
      'hiroshima-nearby': {
        label: '히로시마 근교투어 (미야지마·이와쿠니)',
        path: '/search',
        params: { q: '히로시마', tab: 'tour', selected: 'themeGrid:3053833' }
      },
      'hiroshima-food': {
        label: '히로시마 미식 (오코노미야키·굴)',
        path: '/search',
        params: { q: '히로시마', tab: 'tour', selected: 'themeGrid:3053849' }
      },
      'hiroshima-hotel': {
        label: '히로시마 숙소',
        url: 'https://accommodation.myrealtrip.com/union/products'
          + '?keyword=' + encodeURIComponent('히로시마')
          + '&isDomestic=false&mrtKeyName=Hiroshima'
      },

      /* 공통 */
      'japan-esim': {
        label: '일본 eSIM (마이심)',
        url: SITE + '/mysim'
      },

      /* 다음 여행 후보 */
      'sapporo-tours': {
        label: '삿포로 투어·티켓',
        path: '/search',
        params: { q: '삿포로', tab: 'tour' }
      },
      'osaka-tours': {
        label: '오사카 투어·티켓',
        path: '/search',
        params: { q: '오사카', tab: 'tour' }
      },
      'tokyo-tours': {
        label: '도쿄 투어·티켓',
        path: '/search',
        params: { q: '도쿄', tab: 'tour' }
      },
      'fukuoka-tours': {
        label: '후쿠오카 투어·티켓',
        path: '/search',
        params: { q: '후쿠오카', tab: 'tour' }
      }
    }
  };

  function baseUrl(target) {
    if (!target) return SITE + '/';
    if (target.url) return target.url;
    var url;
    try {
      url = new URL(target.path || '/', SITE);
    } catch (e) {
      return SITE + '/';
    }
    if (target.params) {
      Object.keys(target.params).forEach(function (key) {
        var value = target.params[key];
        if (value !== null && value !== undefined && value !== '') {
          url.searchParams.set(key, value);
        }
      });
    }
    return url.toString();
  }

  function finalUrl(key) {
    var target = CONFIG.targets[key] || CONFIG.targets['mrt-home'];
    var url = baseUrl(target);
    var partner = CONFIG.partner || {};

    /* ① 파트너스 링크 형식이 설정되어 있으면 그것으로 감쌉니다. */
    if (partner.trackingTemplate) {
      return partner.trackingTemplate
        .replace(/\{url_raw\}/g, url)
        .replace(/\{url\}/g, encodeURIComponent(url))
        .replace(/\{code\}/g, encodeURIComponent(partner.code || ''));
    }

    /* ② 코드만 있으면 UTM 파라미터를 붙입니다. */
    try {
      var parsed = new URL(url);
      var utm = partner.utm || {};
      Object.keys(utm).forEach(function (k) {
        if (utm[k] && !parsed.searchParams.has('utm_' + k)) {
          parsed.searchParams.set('utm_' + k, utm[k]);
        }
      });
      if (partner.code) parsed.searchParams.set('utm_content', partner.code);
      return parsed.toString();
    } catch (e) {
      return url;
    }
  }

  function apply(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-mrt]');
    Array.prototype.forEach.call(nodes, function (el) {
      var key = el.getAttribute('data-mrt');
      el.setAttribute('href', finalUrl(key));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener sponsored');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(); });
  } else {
    apply();
  }

  /* 콘솔에서 확인하거나 다른 스크립트에서 쓸 때 */
  window.MickeyPartner = {
    config: CONFIG,
    url: finalUrl,
    apply: apply
  };
})();
