# 배포·장애 대응·복구 실행 기록 기준

기준일: 2026-12-04. 대상은 [reumlab 저장소](https://github.com/samduck150906-lgtm/reumlab)와 [Netlify 프로젝트](https://app.netlify.com/projects/reumlab/overview), 운영 호스트 `https://reumlab.com/`이다. 이 문서는 현재 코드로 재현 가능한 절차를 보완한다. 복구 훈련이나 실제 폼 수신을 수행했다는 증거로 쓰지 않는다. 계정 설정 확인은 [별도 매트릭스](ACCOUNT_CONTROLS.md)에 남긴다.

## 현재 구조와 확인된 기준 배포

- `next.config.mjs`의 `output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`에 따라 정적 HTML을 만든다. Netlify의 `publish`는 `out`, 운영 빌드 명령은 `npm run build`이다. 고객에게 제공하는 앱·ERP·결제 서비스 소개가 현재 사이트에 해당 서버 기능이 설치되었다는 뜻은 아니다.
- 실제 `/`는 `app/page.tsx` 산출물 대신 루트 `index.html`, `styles.css`, `script.js`를 `copy:home` 단계에서 덮어쓴다. 홈 수정은 이 원본과 관련 주입 스크립트를 검토한다. 배포 CSS/JS는 압축되므로 원본 파일 바이트를 그대로 비교해 실패로 판단하지 않는다.
- npm의 `prebuild` → `build` → `postbuild` 생명주기를 사용한다. `build`의 페이지·폰트·가격·SEO/영문/검색 복구 검증과 `postbuild`의 `node scripts/design-shell.mjs && npm run typecheck && npm test`가 통과해야 한다. `npm run build --ignore-scripts`, 검증 삭제, 실패를 무시하는 플래그로 배포하지 않는다. 정확한 검사 목록은 현재 `package.json`을 따른다.
- `design-shell.mjs`는 최종 정적 HTML의 `<head>`에 테마 companion CSS·선호도 스크립트·문서별 CSP 해시 정책을 추가한 **다음** typecheck/tests를 실행하도록 연결되어 있다. 각 HTML의 `<body>` 이후 바이트 보존 assertion을 수행하며 기존 해시 CSS를 덮어쓰지 않고 별도 `/assets/design/` 자산을 만든다. 깨끗한 export에 한 번만 적용하고 이미 적용된 산출물에는 실패한다. 이 코드 확인은 새 배포의 실제 실행 성공을 대신하지 않는다.
- IndexNow는 `netlify/plugins/indexnow-after-deploy/index.js`의 `onSuccess`에서 **production 컨텍스트와 신규 BUILD_ID의 운영 공개를 확인한 뒤** 실행한다. 미확인 공개에는 제출하지 않는다. 미전송 대기열·매니페스트 캐시를 보존한다. 플러그인 경고만으로 이미 성공한 배포가 취소되는 것은 아니므로 배포 상태와 제출 상태를 따로 확인한다.
- 기본 자동 제출 상한과 검증된 특별 배치 조건은 코드로 관리된다. 기록 수를 맞추려고 수동 대량 제출하거나 `--allow-large-batch`를 임의 추가하지 않는다. IndexNow 접수는 Google·네이버·Bing 실제 색인 완료와 다르다.

최근 확정 기준점은 main `2ad40c07d2f0dd36b0803d36346b54aa9c5a46dd`의 PR55, Netlify 배포 `6b1282f1309de9e669bd2378`이다. 공개 시각은 2026-12-04 18:13:15 KST이고 배포 ready 및 플러그인 success가 기록되었다. 바로 전 기준점은 `5c9ee2b122dc90b31b64ed3e550a157844f2683c` / 배포 `6b1272db202c694d5ccfb281`이다. 이 문서 작성 이후 변경은 **새 검증 기록과 새 배포 ID로 확정하기 전까지** 이 기준점의 성공을 상속하지 않는다.

PR55의 3,202개 Next 페이지·3,229개 HTML·2,669개 사이트맵 URL·837개 보호 URL 수는 그 빌드의 스냅샷이다. 이후 생성기 변경에 대한 고정 기대값으로 사용하지 않는다. 이전 수치인 사이트맵 2,654개나 누적 제출 수를 현재 실제 색인 수로 보고하지 않는다. 기존 완료 2,881개와 자료 대기 325개는 작업 이력 분류이며, 미확인 엔진 상태를 완료로 바꾸는 근거가 아니다.

## 배포 전·후 검증

1. 작업 diff, 기준 커밋, 가격·연락처·폼·중요 URL의 보호 범위를 기록한다. 자료 대기 325개 원장과 보호 인덱스 기준은 기존 파일의 해시/행을 비교해 보존한다. 증빙 없는 사례·고객 동의·성과를 추가하지 않는다.
2. 잠금 파일을 기준으로 의존성을 설치하고 `npm run build` 전체를 실행한다. 원격 Netlify 빌드가 검증 주체라면 해당 로그에서 prebuild/build/postbuild 종료 상태까지 확인한다. 로컬 리소스 부족으로 끝내지 못한 빌드를 성공으로 쓰지 않는다.
3. Preview에서 `/`, 주요 서비스, 영문 `/en/`, 사례·가이드, AI 검색/음성, SOHO, 폼, 404를 데스크톱·모바일로 점검한다. `/en/` 경로가 현재 빌드에서 존재하는지는 실제 산출물로 확인한다. 탐색·키보드·포커스·reduced-motion·작은 화면 넘침을 함께 본다.
4. HTML·robots.txt·sitemap.xml·하위 사이트맵·feed.xml·llms.txt·canonical·hreflang·구조화 데이터·리다이렉트를 확인한다. 보호 URL의 200/리다이렉트 목적지·색인 지시를 기준과 비교한다. 시각 변경을 이유로 본문·내부 링크·FAQ·폼 필드를 없애지 않는다.
5. 배포 승인 범위에 따라 merge/운영 배포 후 Netlify deploy ID, source commit, context, publish 시각, build/plugin 결과를 남긴다. 운영 도메인에서 신규 BUILD_ID와 실제 수정 항목을 확인한다. Preview URL이 열린다는 사실만으로 운영 반영을 보고하지 않는다.
6. 운영의 HTML/폰트/미디어 응답과 보안 헤더를 확인한다. `netlify.toml` 응답 CSP의 base-uri/object-src/frame-ancestors 등 기초 보호와, 최종 HTML에 생성되는 문서별 CSP meta의 `script-src`·핸들러 해시·`form-action`을 함께 확인한다. 새 shell은 자기 출처와 코드에 열거된 분석 스크립트 출처를 허용하고 인라인 스크립트/기존 핸들러를 문서별 해시로 지정한다. CSP 생성 성공만으로 GTM 하위 태그까지 실제 동작한다고 판정하지 말고 브라우저에서 폼·분석·테마와 차단 오류를 검증한다. Netlify 관리 HSTS와 소스에 명시한 헤더를 구분한다. `/fonts/*`의 공개 폰트 CORS를 개인정보 API 권한으로 해석하지 않는다.
7. 실제 폼 수신, 알림 전달, GA4 이벤트, 엔진별 색인 상태는 각각의 계정/실행 증거로 따로 판정한다. 페이지 버튼·링크 존재, HTTP 200, 자동 테스트만으로 수신·색인을 완료 처리하지 않는다.

## 문의 장애 진단

주 문의 수신은 Netlify Forms이다. `public/__forms.html`의 탐지용 폼, 화면 폼의 `name`/`form-name`, honeypot `bot-field`, `/__forms.html` POST 경로와 필드 이름을 함께 유지한다. AI 음성 데모·업무량 계산기는 브라우저 예시이며 실제 전화·AI API·마이크 전송 서버가 아니다.

| 관측 | 우선 확인 | 처리·기록 |
| --- | --- | --- |
| 폼이 Netlify에 탐지되지 않음 | Deploy 산출물 `__forms.html`, Forms의 폼 이름 `main-apply` 등 실제 정의 | 탐지 스켈레톤과 화면 정의를 대조하고 Preview에서 재검증 |
| 화면에 오류/대기, 저장 기록 없음 | 브라우저 Network의 POST 경로·상태·timeout, 중복 제출 방지, 스팸함 | 개인정보가 없는 오류 상태만 기록. 200 응답 외에 Forms 저장도 확인 |
| Forms에 저장되나 이메일 알림 없음 | Forms → 해당 폼 → Notifications 및 수신함/스팸함 | 저장 성공과 알림 실패를 분리. 알림 설정 점검 중 반복 문의를 만들지 않음 |
| 제출 필드/UTM 누락 | 숨은 필드와 탐지 스켈레톤, 최초 랜딩·채널/UTM 보존 코드 | 기존 필드명과 이벤트 계약을 유지해 수정 |
| GA4 lead가 중복/누락 | GTM Preview·GA4 DebugView의 태그 주체와 성공 응답 후 발생 여부 | `generate_lead`·기존 폼 이벤트를 실제 성공에 맞춰 확인; 버튼 클릭을 수신 성공으로 세지 않음 |

실제 전달 확인에는 소유자가 관리하는 테스트 연락처로 최소 1건을 구분해 제출하고, Forms 저장·수신함 도착·정확한 필드·발생 시각을 함께 기록한다. 고객 개인정보·토큰을 저장소에 남기지 않는다. 테스트 데이터 정리는 적용되는 보존 정책과 기존 권한 범위 안에서 처리하고, 실제 고객 문의를 테스트로 간주해 삭제하지 않는다. 이 문서 작성만으로 실제 제출·수신 확인은 완료되지 않았다.

## 복구 판단과 순서

즉시 대응 대상은 주요 URL의 예기치 않은 4xx/5xx, 전역 noindex/잘못된 canonical, 문의 기능 장애, 중요 가격·연락처 누락, 개인정보·비밀 파일 공개, 심각한 접근성·표시 회귀이다. 검색엔진 처리 대기나 일일 한도는 배포 롤백만으로 해결되지 않는다.

1. 영향 URL·현재 배포 ID·시각·HTTP/화면·마지막 정상 버전을 기록한다. 로그에 있는 비밀값과 문의 원문은 공개 이슈에 붙이지 않는다. 저장소와 플랫폼 변경을 동시에 무작정 반복하지 않는다.
2. 문제 커밋을 특정할 수 있으면 새 수정/`git revert <problem-commit>` 커밋으로 복구하고 같은 빌드·Preview·운영 검증을 따른다. 공유 main에 `reset --hard`·강제 push를 하지 않는다. Merge revert는 부모 선택과 포함 변경을 검토한 담당자가 수행한다.
3. 운영 가용성이 우선인 사고에서 필요하면 Netlify → Deploys의 **검증된 이전 ready 배포**를 선택해 Publish deploy한다. 공개 대상 commit과 기존 보안 수정·폼·데이터 요구를 먼저 확인한다. 무조건 가장 오래된 배포로 되돌리지 않는다. 사이트 전체를 옛 버전으로 돌리면 최근 보안 수정도 사라질 수 있다.
4. Netlify에서 과거 배포를 공개한 경우 main과 실제 운영을 다시 맞추는 복구 커밋을 후속 적용한다. 자동 게시 상태와 다음 빌드가 운영을 다시 덮어쓰는지 확인한다. 보관된 배포가 항상 남아 있다고 가정하지 말고 해당 계정의 배포 보존 상태를 확인한다.
5. 운영 공개·필수 URL·폼·헤더를 재확인하고 복구 완료 시각을 기록한다. IndexNow는 새 실제 공개와 변경 목록을 검증한 기존 플러그인 흐름을 따른다. 캐시/대기열/콘텐츠 매니페스트를 삭제해 전량 재제출하지 않는다.

저장소 Git 이력은 소스 복구 수단이다. Netlify Forms의 제출, 서비스 계정 설정, DNS, Analytics 설정, 환경 변수는 Git에 자동 백업되지 않는다. 계정 밖에 암호화해 보관하는 설정 복구 자료·제출 데이터 보존 범위·담당자·연락망은 소유자 확인이 필요하다. 실제 복구 훈련, RTO/RPO, Forms 백업 주기는 아직 이 문서의 완료 항목이 아니다.

## 실행 때마다 남길 최소 기록

| 필드 | 기록 내용 |
| --- | --- |
| 변경/복구 ID | 이슈·PR, 기준/목표 커밋, 범위, 실행자, KST/UTC 시각 |
| 빌드 | Preview/production deploy ID와 URL, prebuild/build/postbuild 결과, 실패 원문 요약 |
| 보호 범위 | URL·canonical/robots·가격·폼·자료 대기 325개 비교 결과 |
| 공개 | 운영 BUILD_ID·핵심 경로/폰트/헤더·화면 확인 |
| 외부 처리 | IndexNow 접수, GSC/네이버/Bing 검사 결과와 각 검사 시각; 미확인은 그대로 표시 |
| 문의/분석 | 실제 저장·알림·이벤트 검증 여부. 미수행이면 미수행으로 표시 |
| 복구 | 원인·선택 버전·보안 영향·복구 완료 확인, 훈련과 실사고 구분 |

과거 [GEO 복구 문서](../geo/release-and-rollback.md)와 [AI 검색 배포 기록](../ai-search-architecture/DEPLOY_AND_ROLLBACK.md)은 당시 커밋·테스트·배포 이력이다. 그 안의 빌드 끝 `seo:indexnow` 명령, 오래된 테스트 수·공개 상태를 현재 운영 절차로 복사하지 않는다. 현재 설정 파일·플러그인·새 배포 로그를 우선한다.
