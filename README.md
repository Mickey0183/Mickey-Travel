# 미키 여행노트 ✈️

직접 다녀와서 확인한 여행 가이드를 모아 두는 개인 여행 아카이브입니다.

- 대문: `index.html` — 일본 여행 아카이브(히로시마 · 삿포로 · 도쿄 · 오사카 · 후쿠오카)와 예약 허브
- 히로시마 · 미야지마 3박 4일 가이드 (2026.12.10~12.13): `hiroshima-2026/`
- PDF: `hiroshima-2026/hiroshima-3n4d-guide.pdf`

GitHub Pages로 서비스되며, `.nojekyll`로 Jekyll 처리를 끄고 정적 파일을 그대로 올립니다.
새 여행 가이드는 `{지역}-{연도}/index.html` 형태의 폴더로 추가하고 `index.html`의 카드에 연결합니다.

## 글꼴

- 본문·UI: **Pretendard Variable** (jsDelivr CDN)
- 제목(에디토리얼): **Noto Serif KR**
- 숫자·라틴 강조: **Instrument Serif**

두 페이지 모두 `<head>`에서 같은 세 가지 웹폰트를 불러옵니다.

## 마이리얼트립 파트너 링크 (중요)

모든 '마이리얼트립에서 예약하기' 버튼은 **`assets/partner-links.js` 한 파일**에서 관리합니다.
다른 HTML은 고칠 필요가 없습니다.

```html
<a href="https://www.myrealtrip.com/" data-mrt="hiroshima-tours">마이리얼트립에서 예약하기</a>
```

- `data-mrt` 값에 따라 `partner-links.js` 의 `targets` 에 정의된 목적지로 href가 채워집니다.
  (자바스크립트가 막혀 있어도 기본 href인 마이리얼트립 홈으로 열립니다.)
- 파트너스 링크를 발급받으면 `partner-links.js` 상단 `partner` 두 곳만 채우면 전체 반영됩니다.
  1. `partner.trackingTemplate` — 파트너스 전용 링크 형식. `{url}`(인코딩), `{url_raw}`, `{code}` 치환
  2. `partner.code` — 코드만 받은 경우. 모든 링크에 `utm_source/medium/campaign/utm_content` 자동 부착
- 현재 등록된 목적지: `hiroshima-tours`, `hiroshima-transit`, `hiroshima-tickets`,
  `hiroshima-experience`, `hiroshima-nearby`, `hiroshima-food`, `hiroshima-hotel`,
  `japan-esim`, `sapporo-tours`, `osaka-tours`, `tokyo-tours`, `fukuoka-tours`, `mrt-home`

## 다음 작업 메모

- 삿포로 가이드(`sapporo-2026/index.html`)를 만들면 `index.html`의 삿포로 카드에서
  `<span class="dotline">곧 연동</span>` 을 `<a class="peek" href="./sapporo-2026/">가이드 보기 →</a>`
  로 바꾸면 연결됩니다. (해당 위치에 HTML 주석으로 표시해 두었습니다.)
