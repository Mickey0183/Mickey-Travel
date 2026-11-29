# 미키 여행노트 ✈️

직접 다녀와서 확인한 여행 가이드를 모아 두는 개인 여행 아카이브입니다.

- 대문: `index.html` — 아카이브를 **해외여행(히로시마 · 도쿄 · 삿포로)** 과 **국내여행 · 호캉스** 로 나눈 페이지 + 예약 허브
- 히로시마 · 미야지마 3박 4일 가이드 (2026.12.10~12.13): `hiroshima-2026/`
- PDF: `hiroshima-2026/hiroshima-3n4d-guide.pdf`
- 도쿄 3박 4일 가이드 (2026.10.10~10.13 실제 여행): `tokyo-2026/`
  - 사진: `tokyo-2026/photos/` (본인 촬영 44장, 웹용 900~966px)
- 삿포로 · 오타루 3박 4일 가이드 (2025.12.10~12.13 실제 여행): `sapporo-2026/`
  - 사진: `sapporo-2026/photos/` (본인 촬영 11장 + 블로그 사진 + CC 라이선스 3장, 웹용 1200~1800px)
- 레스케이프 서울 명동 호텔 가이드 & 명동·남대문 1박 2일 코스: `lescape-hocance/`
  - 호텔 시설·주차·발렛·층별 다이닝 정리 + 남대문시장 → 명동 → 덕수궁 도보 동선
  - 사진: `lescape-hocance/photos/` (12장, 웹용 가로 900px)

GitHub Pages로 서비스되며, `.nojekyll`로 Jekyll 처리를 끄고 정적 파일을 그대로 올립니다.
새 여행 가이드는 `{지역}-{연도}/index.html` 형태의 폴더로 추가하고 `index.html`의 카드에 연결합니다.

## 글꼴

- 본문·UI: **Pretendard Variable** (jsDelivr CDN)
- 제목(에디토리얼): **Noto Serif KR**
- 숫자·라틴 강조: **Instrument Serif**

모든 페이지가 `<head>`에서 같은 웹폰트를 불러옵니다(레스케이프 호캉스 페이지는 Pretendard + Noto Serif KR).

## 예약 링크 — 트립닷컴 + 마이리얼트립

본문 안의 항공권·호텔 예약 버튼은 **트립닷컴**, 투어·티켓 버튼은 **마이리얼트립**을 쓰고,
두 계열 모두 **`assets/partner-links.js` 한 파일**에서 관리합니다. HTML은 고칠 필요가 없습니다.

```html
<a href="https://kr.trip.com/flights/" data-trip="tripcom-flights-icn-hij">트립닷컴 항공권 예약</a>
<a href="https://www.myrealtrip.com/" data-mrt="hiroshima-tours">마이리얼트립에서 예약하기</a>
```

- 버튼 모양은 **`assets/booking-cta.css`** 의 `.bk` (알약형 아웃라인) 하나로 통일했습니다.
  본문 흐름 안에 들어가고, hover 에서만 채워져 광고 배너처럼 보이지 않습니다. 인쇄(PDF)에서는 숨겨집니다.
- `data-trip` 값에 따라 `trip.targets` 의 목적지로 href가 채워집니다. (JS가 막혀도 기본 href로 열립니다.)
- 트립닷컴 어필리에이트는 사용자 계정 값(Alliance ID `11055675` · SID `337270900`)이 들어가 있어
  모든 트립닷컴 링크에 `allianceid` · `sid` 가 자동으로 붙습니다. (사이트의 제휴 광고 iframe 과 같은 계정)
  - 계정·SID 를 바꾸려면 `trip.affiliate.allianceid` · `trip.affiliate.sid` 두 칸만 고치면 됩니다.
  - 사용자가 발급받은 단축 링크는 `tripcom-affiliate-hiroshima-hotel` (`raw: true`)로 그대로 씁니다.
  - 대시보드에서 완성형 딥링크를 더 받으면 `trip.affiliate.trackingTemplate` 에 한 줄로 넣거나,
    해당 항목에 `url` + `raw: true` 로 그대로 붙이면 됩니다.
- 트립닷컴 목적지: `tripcom-flights`, `tripcom-affiliate-hiroshima-hotel`, `tripcom-hotels`, `tripcom-flights-icn-hij`, `tripcom-flights-hij-icn`,
  `tripcom-hiroshima-hotel`, `tripcom-hotel-intergate-hiroshima`, `tripcom-flights-icn-nrt`, `tripcom-flights-nrt-icn`,
  `tripcom-tokyo-hotel`, `tripcom-hotel-tokyo-dome`, `tripcom-flights-icn-cts`, `tripcom-flights-cts-icn`,
  `tripcom-sapporo-hotel`, `tripcom-hotel-granbell-susukino`, `tripcom-lescape-hotel`

## 마이리얼트립 파트너 링크 (중요)

모든 '마이리얼트립에서 예약하기' 버튼은 **`assets/partner-links.js` 한 파일**에서 관리합니다.
다른 HTML은 고칠 필요가 없습니다.

```html
<a href="https://www.myrealtrip.com/" data-mrt="hiroshima-tours">마이리얼트립에서 예약하기</a>
```

- `data-mrt` 값에 따라 `partner-links.js` 의 `targets` 에 정의된 목적지로 href가 채워집니다.
  (자바스크립트가 막혀 있어도 HTML에 적어 둔 기본 href로 열립니다.)
- 실제 파트너 링크는 `raw: true` 로 등록해 **원문 주소를 그대로** 씁니다. 단축 URL(`myrealt.rip/…`)에
  파트너 추적이 이미 걸려 있어 UTM을 덧붙이지 않습니다.
  - `japan-esim` — https://myrealt.rip/18Jmy0c
  - `japan-flights` — https://myrealt.rip/18Jnb7a
  - `sapporo-hotel` — https://myrealt.rip/xMSF10 (그랑벨 호텔 스스키노)
  - `sapporo-nikka-tour` — https://myrealt.rip/xMTW39
  - `sapporo-oshio-tour` — experiences.myrealtrip.com/products/3412122?utm_source=mktpartner&t_scope=604800&mylink_id=6254279
  - `sapporo-city-tour` — experiences.myrealtrip.com/products/5523182
  - `tokyo-skytree-ticket` — https://myrealt.rip/wo6Hb5 (도쿄 스카이트리 E티켓)
  - `tokyo-tower-ticket` — https://myrealt.rip/wo6Td3 (도쿄 타워 전망대 150m)
  - `shibuya-sky-ticket` — affiliate.klook.com/sl/647QHdg (시부야 스카이, 클룩 제휴)
  - `tokyo-hotel` — accommodation.myrealtrip.com/union/products?keyword=도쿄돔호텔
- 파트너스 링크를 발급받으면 `partner-links.js` 상단 `partner` 두 곳만 채우면 검색 링크 전체에 반영됩니다.
  1. `partner.trackingTemplate` — 파트너스 전용 링크 형식. `{url}`(인코딩), `{url_raw}`, `{code}` 치환
  2. `partner.code` — 코드만 받은 경우. 모든 링크에 `utm_source/medium/campaign/utm_content` 자동 부착
- 현재 등록된 목적지: `hiroshima-tours`, `hiroshima-transit`, `hiroshima-tickets`,
  `hiroshima-experience`, `hiroshima-nearby`, `hiroshima-food`, `hiroshima-hotel`,
  `japan-esim`, `japan-flights`, `sapporo-hotel`, `sapporo-oshio-tour`, `sapporo-nikka-tour`,
  `sapporo-city-tour`, `sapporo-tours`, `osaka-tours`, `tokyo-tours`, `fukuoka-tours`, `mrt-home`,
  `tokyo-skytree-ticket`, `tokyo-tower-ticket`, `shibuya-sky-ticket`, `tokyo-hotel`, `mrt-promo-dec`

## 다음 작업 메모

- 대문 아카이브는 2026-11-29에 **해외여행(히로시마 → 도쿄 → 삿포로)** 과 **국내여행 · 호캉스(레스케이프 명동)** 두 블록으로 나눴습니다.
  히어로 지표는 `04 GUIDES / 105 PHOTOS / 14 DAYS`, 오사카·후쿠오카는 해외 블록의 ‘다음 여행 노트’에 있습니다.
- `lescape-hocance/` 는 원래 개인 일정용으로 만든 레스케이프 1박 2일 계획서를 **공개용 호텔 가이드 + 추천 코스**로 다듬은 페이지입니다.
  개인 일정 표현(특정 날짜·기념일·가족 구성)은 넣지 않고, 호텔 공식 안내(체크인 15:00 / 체크아웃 11:00, 주차·발렛, 층별 시설)와 업장 정보를 2026년 11월 기준으로 정리했습니다.
- 도쿄 가이드는 2026-11-29에 `tokyo-2026/`로 추가했습니다. 블로그 9편(2026.10.10–13)의 실제 일정·요금을 근거로 썼습니다.
- 새 여행 가이드는 `{지역}-{연도}/index.html` 로 만들고 `index.html` 카드·푸터·히어로 `Guides` 숫자를 같이 고칩니다.
- 2026-11-30: 항공·호텔 인라인 예약 버튼(트립닷컴)을 다섯 페이지 본문에 넣었습니다. 모양은 `assets/booking-cta.css`,
  주소는 `assets/partner-links.js` 의 `trip.targets`. **트립닷컴 Alliance ID / SID 를 받으면 `trip.affiliate` 두 칸만 채우면** 됩니다.
