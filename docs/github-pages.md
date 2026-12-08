# GitHub Pages 로 열기

주소: **https://lejiyo09.github.io/1-2comunity/** (저장소 Settings → Pages → Deploy from a branch → `main` / `/ (root)`)

## 하위 폴더 주소 대응 (코드)
GitHub Pages 프로젝트 사이트는 `/1-2comunity/` 하위 폴더에서 열리고, "모든 주소 → index.html" 재작성 규칙이 없다.
* `index.html` `<head>` 맨 앞 스크립트가 사이트 기준 경로 `window.GMW_BASE` 를 정하고(`/` 또는 `/1-2comunity/`) `<base href>` 로 건다.
  페이지 안의 파일 경로는 모두 상대 경로(`js/…`, `css/…`, `assets/…`)라서 Render(루트)와 GitHub Pages(하위 폴더)에서 똑같이 동작한다.
* 앱스토어 주소 `<기준>/app/<id>` 는 GitHub Pages 에서 `404.html` 이 받아 `<기준>?gmw_route=app/<id>` 로 보내고, `index.html` 이 주소창을 원래대로 복원한다.
* 서비스워커는 `<기준>sw.js` 로 그 폴더 범위에 등록되고, 미리 저장할 파일 목록(`APP_SHELL_URLS`)도 `sw.js` 기준 상대 경로다.
* `.nojekyll`: GitHub Pages 가 Jekyll 처리를 하지 않고 파일을 그대로 내보내게 한다.
* 시험: `tools/tests/gh_pages_test.mjs` (하위 폴더 + 404.html 방식으로 띄워 확인)

## 사이트 밖에서 해 줄 설정 (새 주소 `https://lejiyo09.github.io` 허용)
| 어디 | 무엇 | 안 하면 |
|---|---|---|
| Firebase 콘솔 → Authentication → 설정 → **승인된 도메인** | `lejiyo09.github.io` 추가 | Google 로그인 팝업이 "승인 안 된 도메인" 오류 (이메일·비밀번호 로그인은 됨) |
| Google Cloud 콘솔 → API 및 서비스 → 사용자 인증 정보 → Firebase API 키 | **HTTP 리퍼러 제한**을 걸어 두었다면 `https://lejiyo09.github.io/*` 추가 | 제한을 걸어 둔 경우 로그인·데이터가 전부 막힘 (제한이 없으면 할 일 없음) |
| Supabase → Edge Functions → Secrets | `ALLOWED_ORIGINS` 를 설정해 두었다면 `https://lejiyo09.github.io` 추가 | 설정해 둔 경우 급식·날씨·NEIS 일정이 안 불러와짐 (설정이 없으면 할 일 없음) |

## GitHub Pages 에서 달라지는 점
* `_headers`(보안·캐시 헤더)는 GitHub Pages 가 읽지 않는다 → 다른 사이트가 이 사이트를 iframe 에 넣는 것을 막는 헤더(`frame-ancestors`)가 빠진다. 캐시는 GitHub 기본값(약 10분)이고, 서비스워커가 네트워크 우선이라 새 배포는 그대로 반영된다.
* 배포는 `main` 에 머지될 때마다 자동(보통 1~2분).
* Render 주소도 그대로 쓸 수 있다(같은 코드가 루트에서도 동작).
