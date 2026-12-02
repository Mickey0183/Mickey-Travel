# 방명록 운영 안내 (Mickey-Travel)

여행 기록 페이지(나이아가라폭포·히로시마·도쿄·삿포로·레스케이프·앰배서더 풀만·인스파이어·파라다이스시티·도쿄 디즈니랜드·상하이 디즈니랜드) 아래에 붙는 방명록입니다.
방문자는 로그인 없이 **닉네임 + 한 줄 소감(+ 한 줄 메모)** 을 남기고, 글은 미키 님의
구글 스프레드시트에 쌓입니다. 사이트가 시트를 직접 읽고 쓰는 게 아니라
`Code.gs`(Apps Script 웹앱)가 시트와 사이트 사이를 이어 줍니다. 서버·비용은 없습니다.

## 구성

| 파일 | 하는 일 |
| --- | --- |
| `assets/guestbook.js` | 페이지에 방명록 상자·목록·입력 폼을 그리고, 웹앱에 읽기/쓰기를 요청 |
| `assets/guestbook.css` | 방명록 모양 (페이지 색 변수를 물려받아 네 페이지 톤에 맞춤) |
| `tools/guestbook/Code.gs` | Apps Script 웹앱 원본 — 시트 읽기·검증·저장 담당 |
| `tools/guestbook/preview.html` | 배포 전 휴대폰 폭(390px) 미리보기 도구 |
| `hiroshima-2026/index.html` 외 9곳 | `<div id="guestbook" data-page="…">` 한 줄 + 스크립트 한 줄 |

## 연결된 것

- 스프레드시트: 「Mickey-Travel 방명록」
  https://docs.google.com/spreadsheets/d/1cz7NNfaopkn6VZO_CMI3OIJtMZJkWNTqv6pGOst08v8/edit
- Apps Script: 「Mickey-Travel 방명록 API」
  https://script.google.com/home/projects/1HkRcsZfS90u5NqMi9CpmQE2bVCOUHUdXNPq_yEVJlAZDKz8ciQ-PvBng/edit
- 웹앱 주소(배포 v2 · 실행: 나 · 액세스: 모든 사용자)
  https://script.google.com/macros/s/AKfycbxGZOfa19j-n6A5rR0RBlp3G1gHxH0oPPFX0NqjBp5nxP_vkgox2jm555z9XIBgoyhHqg/exec

## 시트 열 구성

| 열 | 이름 | 설명 |
| --- | --- | --- |
| A | 접수번호 | 자동 생성 |
| B | 페이지 | `niagara-falls` · `hiroshima-2026` · `tokyo-2026` · `sapporo-2026` · `lescape-hocance` · `ambassador-pullman` · `inspire-resort` · `paradise-city` · `tokyo-disney` · `shanghai-disney` |
| C | 닉네임 | 방문자가 적은 이름 (최대 20자) |
| D | 한 줄 소감 | 최대 200자 |
| E | 메모 | 다녀온 시기·항공편 등 (선택, 최대 60자) |
| F | 남긴 시각 | `2026-11-30 20:40 KST` 처럼 한국 시간 글자로 저장 |
| G | 공개 | **Y / N** — N 이면 사이트에서 내려갑니다 |
| H·I | 토큰·중복 해시 | 도배 방지용(지워도 무방) |

### 글 내리기 (스팸·신고 대응)
셋 중 아무거나 하면 사이트에서 사라집니다.
1. 그 **행을 지운다**
2. 그 **행을 숨긴다** (행 번호 우클릭 → 행 숨기기)
3. **G열에 `N`** 을 적는다 (기록은 남기고 화면에서만 뺌)

목록은 서버에서 20초 캐시되므로, 지운 뒤 사이트에서 사라지기까지 20초쯤 걸릴 수 있습니다.

### 도배·스팸 차단 (서버에서 처리)
- 같은 브라우저에서 20초 안에 다시 쓰면 거절, 한 시간에 6건까지
- 같은 내용을 10분 안에 다시 쓰면 거절
- 사이트 전체 한 시간 80건 상한
- 링크·HTML 태그가 들어간 글 거절, 허니팟 칸(사람에게는 안 보임) 채우면 저장 안 함
- 저장 시 닉네임·소감은 한 줄로 정리하고 길이를 자릅니다. 화면에는 글자로만 그려서
  스크립트가 실행되지 않습니다.

## 웹앱을 다시 배포해야 할 때

> **2026-12-02 배포 완료 (버전 6).** `PAGES` 10개(나이아가라폭포·히로시마·도쿄·삿포로·레스케이프·앰배서더 풀만·인스파이어·파라다이스시티·도쿄 디즈니·상하이 디즈니)로 새 버전을 배포했습니다.
> `?action=ping` 이 10개 페이지를 모두 돌려주고, 나이아가라폭포(`/niagara-falls/`) 목록 조회(`{"ok":true,"items":[],"total":0}`)와 라이브 페이지 방명록 로딩이 정상입니다.
> 웹앱 주소(`/exec`)와 배포 ID `AKfycbxGZOfa19j…Hqg` 는 그대로입니다.
>
> **2026-12-02 배포 완료 (버전 5).** `PAGES` 9개(히로시마·도쿄·삿포로·레스케이프·앰배서더 풀만·인스파이어·파라다이스시티·도쿄 디즈니·상하이 디즈니)로 새 버전을 배포했습니다.
> `?action=ping` 이 9개 페이지를 모두 돌려주고, 파라다이스시티(`/paradise-city/`) 목록 조회(`{"ok":true,"items":[],"total":0}`)와 라이브 페이지 방명록 로딩이 정상입니다.
> 웹앱 주소(`/exec`)는 그대로이고, 배포 ID `AKfycbxGZOfa19j…Hqg` 도 바뀌지 않았습니다.
>
> **2026-12-02 배포 완료 (버전 4).** `PAGES` 8개(히로시마·도쿄·삿포로·레스케이프·앰배서더 풀만·인스파이어·도쿄 디즈니·상하이 디즈니)로 새 버전을 배포했습니다.
> `?action=ping` 이 8개 페이지를 모두 돌려주고, 앰배서더 풀만(`/ambassador-pullman/`) 목록 조회와 라이브 페이지 방명록 로딩이 정상입니다.
> 웹앱 주소(`/exec`)는 바뀌지 않아 `assets/guestbook.js` 는 건드릴 필요가 없습니다.
> 아래는 나중에 `Code.gs` 를 고쳤을 때의 절차입니다.

1. 위 Apps Script 프로젝트를 연다
2. `Code.gs` 내용을 이 폴더의 파일로 교체하고 저장(Ctrl+S)
3. **배포 → 배포 관리 → (연필) 수정 → 버전: 새 버전 → 배포**
   - 실행 계정: **나**, 액세스 권한: **모든 사용자**
4. 웹앱 주소(`/exec`)는 그대로입니다. 새 프로젝트로 만들었다면 그 주소만
   `assets/guestbook.js` 맨 위 `WEBAPP_URL` 에 넣으면 됩니다.

## 동작 확인

- `…/exec?action=ping` → `{"ok":true,"pong":true,…}`
- `…/exec?action=list&page=hiroshima-2026` → 그 페이지의 글 목록

## 배포 전 미리보기

- PC: `https://htmlpreview.github.io/?https://github.com/Mickey0183/Mickey-Travel/blob/<브랜치>/hiroshima-2026/index.html`
- 휴대폰 폭: `…/blob/<브랜치>/tools/guestbook/preview.html?p=hiroshima-2026&b=<브랜치>`
