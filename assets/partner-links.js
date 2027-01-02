/*!
 * Mickey Travel · 예약 링크 설정 (트립닷컴 + 마이리얼트립)
 * ---------------------------------------------------------------------------
 * 이 파일 하나만 고치면 대문(index.html)과 여행 가이드 일곱 편
 * (hiroshima-2026 · tokyo-2026 · sapporo-2026 · lescape-hocance · inspire-resort
 *  · tokyo-disney · shanghai-disney · niagara-falls)의 예약 버튼 주소가 한꺼번에 바뀝니다.
 * HTML 은 건드릴 필요가 없습니다.
 *
 * ── 세 가지 버튼 ───────────────────────────────────────────────────────────
 *   [data-trip="키"]  → 트립닷컴 (항공권·호텔)         아래 ①·②·③
 *   [data-mrt="키"]   → 마이리얼트립 (투어·티켓)       아래 ④
 *   [data-aff="키"]   → 클룩 등 기타 제휴 링크         아래 ⑤
 *
 *   같은 상품에 링크가 여러 개(추적 코드만 다른 경우)면 페이지마다
 *   대표 링크 하나만 씁니다. 아래 aff.targets 주석 참고.
 *
 *   스크립트가 href 를 채우고 target="_blank" rel="sponsored nofollow noopener" 를 붙입니다.
 *   자바스크립트가 막혀 있어도 HTML 에 적어 둔 기본 href 로 열리므로 버튼은
 *   그대로 동작합니다(기본 href 는 각 사이트 공식 홈).
 *
 * ===========================================================================
 * ① 트립닷컴 — 지금 상태
 * ---------------------------------------------------------------------------
 *   Mickey-Travel 전용으로 새로 발급받은 트립닷컴 어필리에이트 단축 링크
 *   (https://kr.trip.com/t/…)를 목적지별로 넣었고 모두 raw:true 입니다.
 *   단축 링크 안에 이미 파트너 추적(Allianceid 11055675 · SID 337270900)이
 *   걸려 있으므로 allianceid·sid·utm 을 뒤에 덧붙이지 않습니다.
 *   (덧붙이면 추적이 흐려집니다.)
 *
 *   항공권·호텔·지역별 주소는 아래 trip.targets 참고. 단축 링크를 다시
 *   발급받으면 해당 항목의 url 만 새 링크로 바꾸고 raw:true 는 그대로 두세요.
 *   히로시마 호텔은 이전 링크 t/Wxr4w7IgMX2 대신 새로 받은 t/midL4083NX2 를
 *   씁니다(둘 다 302 로 정상 응답하고 도착지는 같은 히로시마 호텔 목록).
 *
 * ② 단축 링크를 쓰지 않는 항목이 생기면 — trip.affiliate 에 AID·SID
 * ---------------------------------------------------------------------------
 *   raw:true 가 아닌 항목에만 아래 값이 자동으로 붙습니다.
 *      allianceid: '11055675',     // Alliance ID (AID)
 *      sid:        '337270900',    // Site ID (SID)
 *
 * ③ 대시보드에서 '딥링크'를 통째로 받았다면 — trackingTemplate
 * ---------------------------------------------------------------------------
 *   트립닷컴 파트너 도구는 AID·SID 가 붙은 완성 URL 을 만들어 줍니다.
 *   그 형식이 고정 템플릿이면 여기에 한 줄만 넣으면 됩니다.
 *      예) 'https://kr.trip.com/hotels/list?city={city}&allianceid={allianceid}&sid={sid}'
 *   {url}·{url_raw} 로 각 버튼의 기본 주소를 감쌀 수도 있습니다.
 *      예) 'https://link.example/aff?u={url}&a={allianceid}&s={sid}'
 *   특정 버튼만 완성된 딥링크로 바꾸고 싶으면 그 항목에
 *      url: 'https://kr.trip.com/…&allianceid=…&sid=…',
 *      raw: true
 *   를 넣으세요. raw:true 는 주소를 손대지 않고 그대로 씁니다.
 *
 * ===========================================================================
 * ④ 마이리얼트립 — 지금 상태
 * ---------------------------------------------------------------------------
 *   삿포로·eSIM·항공권은 블로그에 실제로 걸려 있는 파트너 링크를 그대로 씁니다.
 *   (myrealt.rip 단축 URL 과 experiences.myrealtrip.com 의 mylink_id 주소 — raw:true)
 *   나머지 버튼은 partner.code 가 비어 있어 마이리얼트립 공식 검색·홈으로 열립니다.
 *   raw:true 인 항목은 주소를 손대지 않고 그대로 씁니다. 단축 URL 자체에
 *   파트너 추적이 걸려 있어 UTM 을 덧붙이면 오히려 추적이 흐려지기 때문입니다.
 *
 *   파트너스 링크를 받으면 ① partner.trackingTemplate 또는 ② partner.code
 *   를 채우면 됩니다. (자세한 형식은 아래 partner 주석 참고)
 *
 * ===========================================================================
 * ⑤ 새 버튼 추가하기
 * ---------------------------------------------------------------------------
 *   trip.targets / targets 안에 항목을 추가하고 HTML 에서
 *     <a href="https://kr.trip.com/" data-trip="새키">…</a>
 *     <a href="https://www.myrealtrip.com/" data-mrt="새키">…</a>
 *   로 쓰면 됩니다.
 *     url    : 완성된 주소 (있으면 가장 우선)
 *     path   : site 뒤에 붙는 경로
 *     params : 쿼리 파라미터
 *     label  : 문서·화면용 이름
 *     raw    : true 면 추적 파라미터를 덧붙이지 않고 그대로 사용
 * ---------------------------------------------------------------------------
 */
(function () {
  'use strict';

  var SITE = 'https://www.myrealtrip.com';
  var TRIP = 'https://kr.trip.com';

  var CONFIG = {
    site: SITE,

    /* ① 마이리얼트립 파트너스 설정 — 지금은 비어 있음 */
    partner: {
      trackingTemplate: '',   // 예: 'https://link.myrealtrip.com/aff?u={url}&pid={code}'
      code: '',               // 예: 'mickey0612'
      utm: {
        source: 'mickey-travel',
        medium: 'partner',
        campaign: 'travel-notes'
      }
    },

    /* ② 버튼별 목적지 (마이리얼트립) */
    targets: {
      /* 나이아가라 — 2026년 8월 실제로 이용한 타미스 1박 2일 상품 */
      'niagara-1n2d': {
        label: '타미스 나이아가라 1박 2일 (마이리얼트립 3509784 · 스카이론 런치·폭포뷰 호텔)',
        url: 'https://myrealt.rip/1A7rL6c',
        raw: true
      },
      'niagara-hotel': {
        label: '나이아가라 폭포 숙소 (마이리얼트립 해외 숙소 검색)',
        url: 'https://accommodation.myrealtrip.com/union/products'
          + '?keyword=' + encodeURIComponent('나이아가라 폭포')
          + '&isDomestic=false&mrtKeyName=Niagara-Falls',
        raw: true
      },

      /* 디즈니 — 블로그 원문에 걸린 실제 파트너 링크 */
      'shanghai-disney-ticket': {
        label: '상하이 디즈니랜드 입장권 (마이리얼트립 체험 4454757)',
        url: 'https://myrealt.rip/14UXd07',
        raw: true
      },
      'shanghai-disney-guide-tour': {
        label: '상하이 디즈니랜드 프라이빗 가이드 투어 (체험 3933666)',
        url: 'https://myrealt.rip/14RLHdf',
        raw: true
      },
      'disney-cruise-package': {
        label: '디즈니 어드벤처 크루즈 (마이리얼트립 7306867 · 맘편한 패키지)',
        url: 'https://myrealt.rip/zIy024',
        raw: true
      },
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
      /* 히로시마 한판정리 (2026.12 진행 중) — 소도시 히로시마 패스·입장권 기획전 단축 링크 */
      'hiroshima-hanpan-2026-12': {
        label: '히로시마 한판정리 · 패스·입장권 기획전 (마이리얼트립)',
        url: 'https://myrealt.rip/1GuYyf7',
        raw: true
      },
      /* 노보텔 앰배서더 서울 용산 — 사용자가 보내준 전용 예약 링크 (2026-12-30) */
      'novotel-yongsan-hotel': {
        label: '노보텔 앰배서더 서울 용산 (마이리얼트립 전용 예약 링크)',
        url: 'https://myrealt.rip/1MNhl21',
        raw: true
      },
      /* 롤링힐스 호텔 화성 — 사용자가 보내준 전용 예약 링크 (2026-12-30, 상품 ID 2680935) */
      'rollinghills-hotel': {
        label: '롤링힐스 호텔 화성 겨울방학 특가 (마이리얼트립 전용 예약 링크)',
        url: 'https://myrealt.rip/1MNso87',
        raw: true
      },
      /* 앰배서더 서울 풀만 — 사용자가 보내준 새 전용 예약 링크 (2027-01-02, 상품 ID 2680384) */
      'ambassador-pullman-hotel': {
        label: '앰배서더 서울 풀만 (마이리얼트립 전용 예약 링크)',
        url: 'https://myrealt.rip/1NAMn70',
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
    },

    /* =======================================================================
     * ③ 트립닷컴 — 항공권 · 호텔
     * ===================================================================== */
    trip: {
      site: TRIP,

      affiliate: {
        allianceid: '11055675',   // Alliance ID (AID)
        sid: '337270900',         // Site ID (SID)
        ouid: '',                 // 선택: 채널·캠페인 구분용
        trackingTemplate: ''      // 선택: 완성형 딥링크 템플릿 (위 ③ 참고)
      },

      targets: {
        /* 공통 — Mickey-Travel 전용 단축 링크 */
        'tripcom-flights': {
          label: '트립닷컴 항공권 검색',
          url: 'https://kr.trip.com/t/5RAP2z63NX2',
          raw: true
        },
        'tripcom-home': {
          label: '트립닷컴 홈',
          url: 'https://kr.trip.com/t/5RAP2z63NX2',
          raw: true
        },
        'tripcom-hotels': {
          label: '트립닷컴 호텔 검색 (대한민국 호텔)',
          url: 'https://www.trip.com/t/ZzUxGTB3NX2',
          raw: true
        },

        /* 히로시마 (인천 ICN ↔ 히로시마 HIJ) */
        'tripcom-affiliate-hiroshima-hotel': {
          label: '히로시마 숙소 (Trip.com 제휴 단축 링크)',
          url: 'https://kr.trip.com/t/midL4083NX2',
          raw: true
        },
        'tripcom-flights-icn-hij': {
          label: '인천 → 히로시마 항공권',
          url: 'https://kr.trip.com/t/aT7CTl43NX2',
          raw: true
        },
        'tripcom-flights-hij-icn': {
          label: '히로시마 → 인천 항공권',
          url: 'https://kr.trip.com/t/aT7CTl43NX2',
          raw: true
        },
        'tripcom-hiroshima-hotel': {
          label: '히로시마 호텔 목록',
          url: 'https://kr.trip.com/t/midL4083NX2',
          raw: true
        },
        'tripcom-hotel-intergate-hiroshima': {
          label: '호텔 인터게이트 히로시마 (Trip.com 전용 단축 링크)',
          url: 'https://www.trip.com/t/x4pkRr6yeX2',
          raw: true
        },
        'tripcom-hiroshima-classic-tour': {
          label: '히로시마 클래식 당일치기 여행 · 이쓰쿠시마 신사 + 평화공원 버스 투어 (히로시마 출발)',
          url: 'https://www.trip.com/t/wiuL5Y8yeX2',
          raw: true
        },

        /* 도쿄 (인천 ICN ↔ 나리타 NRT) */
        'tripcom-flights-icn-nrt': {
          label: '인천 → 도쿄/나리타 항공권',
          url: 'https://www.trip.com/t/TtYC0U53NX2',
          raw: true
        },
        'tripcom-flights-nrt-icn': {
          label: '도쿄/나리타 → 인천 항공권',
          url: 'https://www.trip.com/t/TtYC0U53NX2',
          raw: true
        },
        'tripcom-tokyo-hotel': {
          label: '도쿄 호텔 목록',
          url: 'https://www.trip.com/t/HHIBmS93NX2',
          raw: true
        },
        'tripcom-hotel-tokyo-dome': {
          label: '도쿄 돔 호텔 (Trip.com 제휴 단축 링크)',
          url: 'https://www.trip.com/t/HHIBmS93NX2',
          raw: true
        },

        /* 삿포로 (인천 ICN ↔ 신치토세 CTS) */
        'tripcom-flights-icn-cts': {
          label: '인천 → 삿포로/신치토세 항공권',
          url: 'https://www.trip.com/t/e6gGUJ63NX2',
          raw: true
        },
        'tripcom-flights-cts-icn': {
          label: '삿포로/신치토세 → 인천 항공권',
          url: 'https://www.trip.com/t/e6gGUJ63NX2',
          raw: true
        },
        'tripcom-sapporo-hotel': {
          label: '삿포로 호텔 목록',
          url: 'https://www.trip.com/t/AObVkk83NX2',
          raw: true
        },
        'tripcom-hotel-granbell-susukino': {
          label: '그랑벨 호텔 스스키노 (Trip.com 제휴 단축 링크)',
          url: 'https://www.trip.com/t/AObVkk83NX2',
          raw: true
        },

        /* 서울 (레스케이프 명동) */
        'tripcom-lescape-hotel': {
          label: '레스케이프 서울 명동 (대한민국 호텔 단축 링크)',
          url: 'https://www.trip.com/t/ZzUxGTB3NX2',
          raw: true
        },

        /* 인천 영종도 (인스파이어 리조트) — 전용 단축 링크가 오면 url 한 줄만 교체 */
        'tripcom-inspire-hotel': {
          label: '인스파이어 엔터테인먼트 리조트 (대한민국 호텔 단축 링크)',
          url: 'https://www.trip.com/t/ZzUxGTB3NX2',
          raw: true
        },

        /* 서울 장충동 (앰배서더 서울 풀만) — 대한민국 호텔 단축 링크 재사용 */
        'tripcom-ambassador-pullman-hotel': {
          label: '앰배서더 서울 풀만 (대한민국 호텔 단축 링크)',
          url: 'https://www.trip.com/t/ZzUxGTB3NX2',
          raw: true
        },

        /* 인천 영종도 (파라다이스시티) — 전용 단축 링크가 오면 url 한 줄만 교체 */
        'tripcom-paradise-hotel': {
          label: '파라다이스시티 (대한민국 호텔 단축 링크)',
          url: 'https://www.trip.com/t/ZzUxGTB3NX2',
          raw: true
        },

        /* 도쿄 디즈니랜드 — 신주쿠 게이오 플라자 호텔 (블로그 원문 링크) */
        'tripcom-hotel-keio-plaza': {
          label: '게이오 플라자 호텔 도쿄 (트립닷컴 단축 링크)',
          url: 'https://www.trip.com/t/d5MnqPi2zW2',
          raw: true
        },

        /* 상하이 디즈니랜드 — 날짜가 박히지 않은 호텔 링크만 사용 */
        'tripcom-shanghai-novotel': {
          label: '노보텔 상하이 클로버 (셔틀 운영 · 트립닷컴 단축 링크)',
          url: 'https://www.trip.com/t/F0unfoS7GX2',
          raw: true
        },
        'tripcom-shanghai-oriental': {
          label: '오리엔탈 리버사이드 번드 뷰 호텔 상하이 (트립닷컴 단축 링크)',
          url: 'https://www.trip.com/t/EH5gV3duBX2',
          raw: true
        },
        'tripcom-flights-icn-pvg': {
          label: '인천 → 상하이/푸둥 항공권 (Mickey-Travel 공통 링크)',
          url: 'https://kr.trip.com/t/5RAP2z63NX2',
          raw: true
        }
      }
    },

    /* =======================================================================
     * ⑤ 클룩 등 기타 제휴 링크 — [data-aff="키"]
     * ---------------------------------------------------------------------
     *   블로그 원문에 걸린 단축 URL 을 그대로 씁니다(추적 코드 유지).
     *   같은 상품에 링크가 2개 있으면(예: 클룩 티켓 2bjbLeP / 1Diy7xI)
     *   페이지당 하나만 골라 씁니다. 지금은 1편의 링크를 대표로 씁니다.
     * ===================================================================== */
    aff: {
      targets: {
        'tokyo-disney-ticket': {
          label: '도쿄 디즈니랜드 & 도쿄 디즈니씨 1일 파크 티켓 (클룩 695)',
          url: 'https://affiliate.klook.com/sl/2bjbLeP'
        },
        'tokyo-disney-transfer': {
          label: '도쿄 프라이빗 이동 서비스, 디즈니 (클룩 6612)',
          url: 'https://affiliate.klook.com/sl/nVVaS5c'
        },
        'hiroshima-miyajima-tour': {
          label: '미야지마 반나절 프라이빗 투어 · 공인 가이드 (클룩 147358)',
          url: 'https://affiliate.klook.com/sl/1nMAKsV'
        }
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

    /* 실제 파트너 링크는 원문 그대로 — UTM·템플릿을 덧붙이지 않습니다. */
    if (target.raw) return url;

    var partner = CONFIG.partner || {};

    /* 파트너스 링크 형식이 설정되어 있으면 그것으로 감쌉니다. */
    if (partner.trackingTemplate) {
      return partner.trackingTemplate
        .replace(/\{url_raw\}/g, url)
        .replace(/\{url\}/g, encodeURIComponent(url))
        .replace(/\{code\}/g, encodeURIComponent(partner.code || ''));
    }

    /* 코드만 있으면 UTM 파라미터를 붙입니다. */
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

  function tripUrl(key) {
    var trip = CONFIG.trip || {};
    var targets = trip.targets || {};
    var target = targets[key] || targets['tripcom-flights'];
    var url = target && target.url ? target.url : TRIP + '/';

    /* 완성된 딥링크를 그대로 쓰는 항목 */
    if (target && target.raw) return url;

    var aff = trip.affiliate || {};

    /* 완성형 템플릿이 설정되면 그 형식으로 감쌉니다. */
    if (aff.trackingTemplate) {
      return aff.trackingTemplate
        .replace(/\{url_raw\}/g, url)
        .replace(/\{url\}/g, encodeURIComponent(url))
        .replace(/\{allianceid\}/g, encodeURIComponent(aff.allianceid || ''))
        .replace(/\{sid\}/g, encodeURIComponent(aff.sid || ''))
        .replace(/\{code\}/g, encodeURIComponent(aff.ouid || aff.sid || ''));
    }

    /* AID · SID 를 받은 뒤에는 공식 주소 뒤에 자동으로 붙입니다. */
    try {
      var parsed = new URL(url);
      if (aff.allianceid) parsed.searchParams.set('allianceid', aff.allianceid);
      if (aff.sid) parsed.searchParams.set('sid', aff.sid);
      if (aff.ouid) parsed.searchParams.set('ouid', aff.ouid);
      return parsed.toString();
    } catch (e) {
      return url;
    }
  }

  function affUrl(key) {
    var aff = CONFIG.aff || {};
    var targets = aff.targets || {};
    var target = targets[key];
    return target && target.url ? target.url : '';
  }

  function apply(root) {
    var scope = root || document;

    Array.prototype.forEach.call(scope.querySelectorAll('[data-trip]'), function (el) {
      /* 기본 href 가 이미 완성 주소면 그것을 기준으로 삼습니다. */
      var key = el.getAttribute('data-trip');
      el.setAttribute('href', tripUrl(key));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'sponsored nofollow noopener noreferrer');
    });

    Array.prototype.forEach.call(scope.querySelectorAll('[data-mrt]'), function (el) {
      var key = el.getAttribute('data-mrt');
      el.setAttribute('href', finalUrl(key));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'sponsored nofollow noopener noreferrer');
    });

    Array.prototype.forEach.call(scope.querySelectorAll('[data-aff]'), function (el) {
      var url = affUrl(el.getAttribute('data-aff'));
      if (url) el.setAttribute('href', url);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'sponsored nofollow noopener noreferrer');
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
    tripUrl: tripUrl,
    affUrl: affUrl,
    apply: apply
  };
})();
