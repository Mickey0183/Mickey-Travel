/*!
 * Mickey Travel · 마이리얼트립 파트너 링크 설정
 * ---------------------------------------------------------------------------
 * 이 파일 하나만 고치면 대문(index.html)과 히로시마 가이드
 * (hiroshima-2026/index.html)의 모든 '마이리얼트립에서 예약하기' 버튼
 * 주소가 한꺼번에 바뀝니다. 다른 파일은 건드릴 필요가 없습니다.
 *
 * ── 지금 상태 ─────────────────────────────────────────────────────────────
 *   삿포로·eSIM·항공권은 블로그에 실제로 걸려 있는 파트너 링크를 그대로 씁니다.
 *   (myrealt.rip 단축 URL 과 experiences.myrealtrip.com 의 mylink_id 주소 — raw:true)
 *   히로시마 등 나머지 버튼은 partner.code 가 비어 있어 마이리얼트립 공식
 *   검색·홈 주소로 열립니다.
 *
 *   raw:true 인 항목은 주소를 손대지 않고 그대로 씁니다. 단축 URL 자체에
 *   파트너 추적이 걸려 있어 UTM 을 덧붙이면 오히려 추적이 흐려지기 때문입니다.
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

    /* ① 파트너스 설정 — 히로시마 검색 링크용. 지금은 비어 있음 */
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

      /* 공통 — 실제 파트너 링크 (블로그에 걸린 단축 URL 그대로) */
      'japan-esim': {
        label: '일본 eSIM (마이심)',
        url: 'https://myrealt.rip/18Jmy0c',
        raw: true
      },
      'japan-flights': {
        label: '일본 항공권 최저가·할인',
        url: 'https://myrealt.rip/18Jnb7a',
        raw: true
      },
      /* 시즌 프로모션 — 파트너 단축 링크가 나오면 url만 바꾸면 됩니다. */
      'mrt-promo-dec': {
        label: '12월 마이리얼특가(마리특) 사전 오픈',
        url: 'https://www.myrealtrip.com/promotions/myrealspecial_2026_12_pre',
        raw: true
      },

      /* 삿포로 — 블로그 원문에 걸린 실제 파트너 링크 */
      'sapporo-hotel': {
        label: '그랑벨 호텔 스스키노',
        url: 'https://myrealt.rip/xMSF10',
        raw: true
      },
      'sapporo-oshio-tour': {
        label: '호헤이쿄 온천 + 오타루 + 시로이 코이비토 파크 (오시호 버스투어)',
        url: 'https://experiences.myrealtrip.com/products/3412122?utm_source=mktpartner&t_scope=604800&mylink_id=6254279',
        raw: true
      },
      'sapporo-nikka-tour': {
        label: '니카 위스키 증류소 + 호헤이쿄 온천 소규모 투어',
        url: 'https://myrealt.rip/xMTW39',
        raw: true
      },
      'sapporo-city-tour': {
        label: '삿포로 & 오타루 감성 일일투어 (모에레누마 + 맥주박물관)',
        url: 'https://experiences.myrealtrip.com/products/5523182',
        raw: true
      },

      /* 도쿄 — 블로그 원문에 걸린 실제 파트너 링크 */
      'tokyo-skytree-ticket': {
        label: '도쿄 스카이트리 E티켓 (당일권·날짜지정)',
        url: 'https://myrealt.rip/wo6Hb5',
        raw: true
      },
      'tokyo-tower-ticket': {
        label: '도쿄 타워 전망대 입장권 (150m)',
        url: 'https://myrealt.rip/wo6Td3',
        raw: true
      },
      'shibuya-sky-ticket': {
        label: '시부야 스카이 입장권 (클룩 제휴)',
        url: 'https://affiliate.klook.com/sl/647QHdg',
        raw: true
      },
      'tokyo-hotel': {
        label: '도쿄 숙소 (도쿄돔호텔·스이도바시)',
        url: 'https://accommodation.myrealtrip.com/union/products'
          + '?keyword=' + encodeURIComponent('도쿄돔호텔')
          + '&isDomestic=false&mrtKeyName=Tokyo-Dome-Hotel',
        raw: true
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

    /* ⓪ 실제 파트너 링크는 원문 그대로 — UTM·템플릿을 덧붙이지 않습니다. */
    if (target.raw) return url;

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
