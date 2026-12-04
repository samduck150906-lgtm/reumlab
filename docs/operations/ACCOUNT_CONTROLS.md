# 외부 계정·관측·복구 확인 매트릭스

기준일: 2026-12-04. F17 운영 통제의 확인 범위이다. `코드 확인`은 설정이 저장소에 있다는 뜻이고 `계정 확인 대기`는 실제 서비스 설정·권한·데이터를 보지 않았다는 뜻이다. 미확인을 미설정·안전·완료로 바꾸지 않는다. 이 문서는 계정·DNS·권한·알림·보존 정책을 변경하지 않는다.

서비스 접근은 사용자 지정 CEO Chrome 프로필을 유지한다. Google/Bing은 소유권 있는 ceo 계정, 네이버 Search Advisor는 같은 프로필 안에서 reumlab.com 권한이 있는 ute 계정인지 서비스 화면에서 확인한다. 프로필 이름과 사이트 로그인 계정은 다를 수 있다. 권한 오류·다른 계정·CAPTCHA가 나타나면 결과를 추정하지 않고 상태와 시각만 기록한다. 비밀번호·복구 코드·OAuth 토큰·원본 문의·개인 이메일 목록은 공개 저장소에 기록하지 않는다.

| 영역 | 확인된 근거 / 상태 | 다음 확인 위치와 구체적 조치 | 완료 증거 |
| --- | --- | --- | --- |
| GitHub 소스 복구 | Git 이력·잠금 파일·실제 기준 커밋 존재: 코드 확인 | [저장소](https://github.com/samduck150906-lgtm/reumlab) → Settings → Rules/Branches에서 main 보호·검사 요구·관리자 우회 범위를 읽기 확인 | 룰 이름·대상 브랜치·필수 검사·확인 시각. 실제 미설정 여부 확인 전 단정 금지 |
| GitHub MFA·접근 | 계정 확인 대기 | ceo 사용 계정의 Settings → Password and authentication, 저장소 Collaborators/조직 People에서 MFA·복구 경로·퇴사자 권한을 소유자가 확인 | 비밀을 제외한 활성 여부·소유자·복구 담당 기록. MFA를 해제하거나 예외를 새로 만들지 않음 |
| Netlify 배포 | PR55 deploy ready/plugin success의 기준점 존재. 현재 이후 배포는 별도 확인 | [프로젝트](https://app.netlify.com/projects/reumlab/overview) → Deploys에서 source commit·context·빌드 로그·공개 시각 확인 | deploy ID/commit, build 및 postbuild 결과, 운영 BUILD_ID |
| Netlify 접근·환경 변수 | 정적 빌드 구조 확인. 실제 계정 MFA/역할/변수 값은 확인하지 않음 | 계정 User settings의 MFA, Team settings의 멤버 역할, 프로젝트 Environment variables의 **이름·범위** 확인 | 역할과 빌드/운영 범위 기록. 원본 값·토큰 내보내기 금지; 공개 빌드 변수는 비밀로 사용하지 않음 |
| Netlify 보안 헤더·HTML 정책 | `netlify.toml` 응답 정책·폰트 캐시/CORS와 `design-shell.mjs`의 최종 HTML 문서별 CSP 해시 생성: 코드 확인 | 운영 URL의 실제 응답 헤더와 CSP meta를 함께 확인. Preview/운영에서 테마·폼·분석의 실제 동작과 차단 오류 검증 | 실제 응답/HTML 정책·브라우저 결과와 시각. 응답의 기초 CSP와 새 문서별 script-src 정책의 공개 여부를 구분 |
| Netlify Forms 저장·알림 | 탐지/제출 코드와 테스트 존재. 실제 저장·알림·보존/백업은 계정 확인 대기 | 프로젝트 → Forms → 실제 폼(`main-apply` 등) → Verified/Spam submissions 및 Notifications. 소유자 테스트 1건의 저장과 알림을 함께 확인 | PII 없는 테스트 식별자·시각·필드 보존 여부·알림 수신. 링크/HTTP 200만으로 성공 판정 금지 |
| 배포 보관·복구 | [현재 runbook](RELEASE_AND_RECOVERY.md) 마련. 실제 훈련·RTO/RPO 미확인 | Deploys에서 복구 가능한 이전 ready 버전의 존재·보존 정책 확인. 변경 승인 범위 안에서 복구 훈련 계획 및 담당자 지정 | 이전 deploy ID, 훈련 수행/미수행, 측정된 복구 시간. 연습하지 않은 시간을 보장하지 않음 |
| 가동·오류·기능 감시 | 자동 빌드 gate 확인. 외부 uptime/알림·폼 기능 감시 서비스 구성 여부 미확인 | Netlify 로그/알림·실제 모니터링 서비스 설정을 소유자 계정에서 확인. 도메인/핵심 경로 200, canonical/robots, 폼 오류, 배포 실패를 담당자에게 통지할 위치 결정 | 실제 모니터 ID·대상·빈도·수신자·마지막 수신 테스트. 새 유료 구독/주기 자동화는 이 문서로 생성하지 않음 |
| DNS·TLS | 운영 도메인과 Netlify 호스팅 설정 코드 존재. DNS 공급자/계정 소유·갱신·변경 기록 미확인 | Netlify → Domain management에서 도메인·인증서 상태 확인 후 실제 DNS 공급자·등록기관 계정에서 갱신·접근·복구 권한 확인 | 공급자·담당자·갱신일·TLS 유효기간·검사 시각. DNS 레코드 임의 변경 금지 |
| 이메일 SPF/DKIM/DMARC | 실제 발신 도메인·메일 공급자·정책 미확인 | 소유자가 사용하는 실제 발신 도메인의 DNS와 메일 관리자 화면에서 SPF, 선택자별 DKIM, `_dmarc`를 확인. 폼 알림의 발신 도메인도 별도 식별 | 공개 DNS 조회 시각·메일 공급자 일치·인증 결과. DMARC 엄격화 전에 실제 발신원을 조사 |
| GA4/GTM/Meta | `components/Analytics.tsx`·정적 홈의 외부 태그 로드 코드 확인. 계정 실제 태그·중복·권한·보존/동의 설정 미확인 | GTM Workspace → Preview, GA4 → DebugView/Events/Key events/Admin의 보존·동의 설정. 동일 pageview와 성공 후 lead를 확인 | 발행 컨테이너 버전·이벤트 발생 횟수·lead의 실제 성공 조건·보존 설정. 태그 코드 존재만으로 측정 완료 처리 금지 |
| Google Search Console | 소유 속성·현재 색인·사이트맵·권한은 실제 계정 검사에 의존 | ceo 계정 → reumlab.com 속성 → Sitemaps/Pages/URL inspection/Users and permissions. 정확한 URL 단위 검사와 최종 크롤링·선택 canonical 기록 | URL·확인 시각·공식 검사 결과·요청 접수와 처리 결과를 구분. 요청/검색 연산자/추론을 실제 색인으로 대체하지 않음 |
| 네이버 Search Advisor | 크롤링 보호·사이트맵 생성 코드 존재. 이번 문서 작업에서 계정 재검사 미수행 | CEO 프로필의 ute 계정 → 등록된 reumlab.com → 요청의 사이트맵/RSS, 검증의 URL 검사, 리포트. 승인된 재등록 16개와 answers 누락/복구는 실제 등록 목록과 대조 | 현재 등록 URL별 화면·최종 접수/처리일·정확한 URL 검사 결과. 일일 한도는 기록하고 한도 우회 금지 |
| Bing/IndexNow | 공개 후 제출 플러그인·대기열 보호: 코드 확인. 실제 URL 색인은 별도 | ceo 계정 → Bing Webmaster Tools → reumlab.com → Sitemaps/URL Inspection/IndexNow, 제공되는 경우 AI Performance | URL별 검사 시각·canonical/매핑·원인·접수/처리·인용 근거. IndexNow 200/202를 색인 완료로 세지 않음 |
| 공개 사업자 프로필 | 사용자 확정 기준은 홈페이지·블로그 가격. 외부 플레이스 수정 결과는 계정 확인 대기 | 네이버 스마트플레이스의 사업장 관리/가격·메뉴 및 Google Business Profile에서 상호·주소·연락처·가격을 현재 사이트와 대조 | 변경 전후 공개 값·저장/검수 상태·공개 반영 시각. 이 문서는 외부 프로필을 수정하지 않음 |
| 고객·사례 권리 | [자산 기록](../LICENSES.md)에 미확인 근거 분리. 자료 대기 325개 유지 | 내부 계약/콘텐츠 원본 보관 위치에서 제작자·사용 허가·공개 동의·성과 증빙을 소유자가 확인 | 사례/파일별 비민감 근거 ID와 허가 범위. 동의 원문·고객 개인정보는 비공개 보관 |

## 운영 점검 시 권장 순서

1. 신규 배포마다 빌드 gate·운영 공개·주요 경로·폼 상태를 확인한다. 실패는 원인/영향/복구와 연결해 기록한다.
2. 사용자가 요청한 남은 실제 URL 검사와 제출 건 재확인을 엔진 한도 안에서 이어간다. 한도가 끝난 항목은 미확인/한도 상태로 보존하고, 미색인의 원인별 조치와 다음 확인 시점을 기록한다. 계정 접근이나 엔진 처리 대기를 성공으로 채우지 않는다.
3. 폼·이벤트·알림·백업·MFA·권한 점검은 실제 계정 증거가 있어야 완료된다. 이미 승인된 범위는 중복 승인을 요구하지 않되 계정 접근이 없는 항목을 변경했다고 보고하지 않는다.
4. 접속 로그·폼 자료·복구 설정의 보존 주기와 담당자 연락망은 소유자가 확정한다. 공개 보고서에는 결과 요약과 비민감 근거 ID만 남긴다.

F17은 **문서·코드 점검 부분 보완, 외부 통제 검증 대기** 상태이다. 이 매트릭스 자체를 보안 인증·운영 감시 구축·모든 외부 계정 검사 완료로 보고하지 않는다.
