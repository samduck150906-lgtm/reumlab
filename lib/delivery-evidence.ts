import { SITE } from './seo';

type Link = { href: string; label: string };
type Row = { id: string; label: string; check: string; output: string; source: Link };
export type DeliveryEvidence = {
  path: string; language: 'ko' | 'en'; id: string; title: string; answer: string;
  rows: Row[]; related: Link[];
};
const link = (href: string, label: string): Link => ({ href, label });
const row = (id: string, label: string, check: string, output: string, source: Link): Row => ({ id, label, check, output, source });
export const DELIVERY_EVIDENCE_UPDATED = '2026-12-01';
const apple = 'https://developer.apple.com/app-store/review/guidelines/';
const play = 'https://support.google.com/googleplay/android-developer/answer/10787469';
const wcag = 'https://www.w3.org/WAI/WCAG22/quickref/';
const auth = 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html';
const rag = 'https://cloud.google.com/blog/products/ai-machine-learning/optimizing-rag-retrieval';
const github = 'https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository';
const google = 'https://developers.google.com/search/docs/appearance/ai-features';
const naver = 'https://searchadvisor.naver.com/guide/url-inspection';
const indexnow = 'https://www.indexnow.org/documentation';

/** Original acceptance examples, separately localized. They are not completed client tests or package additions. */
export const DELIVERY_EVIDENCE: DeliveryEvidence[] = [
  {
    path: '/app-development/', language: 'ko', id: 'app-delivery-checks',
    title: '앱 개발 견적에서 출시·검수 범위는 무엇을 확인하나요?',
    answer: '화면 수와 함께 로그인 복구, 실패한 결제, 관리자 처리, 스토어 제출 책임을 확인합니다. iOS·Android 검수 대상과 외부 심사 일정을 나누고, 계약에는 통과 조건과 납품할 기록을 함께 적습니다.',
    rows: [
      row('account', '가입·로그인', '새 계정의 가입, 로그아웃 후 재로그인, 복구 실패와 권한 없는 접근을 대상 기기에서 확인합니다.', '지원 기기·역할별 시나리오와 성공·차단 결과', link(auth, 'OWASP 권한 검증 원칙')),
      row('transaction', '결제·예약 예외', '기능이 포함된 경우 승인·취소·중복 요청·연결 끊김을 시험하고 사용자 화면과 관리자 기록을 대조합니다.', '주문 ID별 상태 대조표·재시도 처리 기준', link('/guide/mvp-priority/', 'MVP 기능 우선순위 가이드')),
      row('review', 'iOS 제출 준비', '심사자가 기능을 확인할 방법, 필요한 계정과 안내를 준비하고 개발 완료와 스토어 승인 책임을 구분합니다.', '제출 담당자·심사 접근 방법·보완 대응 범위', link(apple, 'Apple 앱 심사 가이드')),
      row('data', 'Android 데이터 공개', '앱과 연동 SDK의 데이터 처리를 파악하고 실제 동작과 Play Console 데이터 보안 작성 내용을 대조합니다.', '데이터 항목·사용 목적·SDK 확인 목록', link(play, 'Google Play 데이터 보안 안내')),
    ], related: [link('/guide/mvp-cost/', '앱·MVP 비용을 바꾸는 조건'), link('/source-handover/', '출시 후 소스·계정 이관')],
  },
  {
    path: '/en/app-development/', language: 'en', id: 'app-delivery-checks',
    title: 'What should an app development quote include beyond screens?',
    answer: 'Include account recovery, failed transactions, operator records and release responsibilities. Agree the iOS and Android test devices, acceptance evidence and store-submission owner separately from external review decisions.',
    rows: [
      row('account', 'Accounts and roles', 'Test sign-up, sign-in after logout, failed recovery and denied access on the agreed devices.', 'Device and role matrix with success and denial results', link(auth, 'OWASP authorization guidance')),
      row('transaction', 'Transaction exceptions', 'For included payment or booking features, test cancellation, retries and lost connections; reconcile the user result with the operator record.', 'Order-level reconciliation and retry rules', link('/en/guides/mvp-development-cost-in-korea/', 'MVP scope and cost planning')),
      row('review', 'iOS review preparation', 'Prepare reviewer access and instructions for the implemented features. Identify who submits the app and handles review feedback.', 'Submission owner, reviewer access and response scope', link(apple, 'Apple App Review Guidelines')),
      row('data', 'Android data disclosure', 'Inventory app and integrated SDK data handling, then compare it with the Play Console Data safety answers.', 'Data types, purposes and SDK inventory', link(play, 'Google Play Data safety guidance')),
    ], related: [link('/en/guides/mvp-development-cost-in-korea/', 'Plan an app or MVP budget'), link('/en/source-code-handover/', 'Plan source and account handover')],
  },
  {
    path: '/web-development/', language: 'ko', id: 'website-delivery-checks',
    title: '홈페이지 제작 납품 때 검색·문의 기능은 어떻게 검수하나요?',
    answer: '페이지가 열리는지뿐 아니라 검색 가능한 본문, 모바일·키보드 사용, 문의 도착과 완료 화면을 각각 확인합니다. 검색 결과 노출과 문의 전송 성공은 서로 다른 결과이므로 별도로 기록합니다.',
    rows: [
      row('search', '검색용 본문', '대표 URL에서 제목·설명·본문·내부 링크가 실제 HTML에 있고 색인 차단이 의도대로 적용됐는지 확인합니다.', 'URL별 응답·대표 URL·차단 설정 검사표', link(google, 'Google AI 검색의 기본 기술 요건')),
      row('keyboard', '키보드·입력 오류', '키보드만으로 메뉴와 폼을 이동하고, 입력 오류를 알아볼 수 있는지와 포커스 표시를 확인합니다.', '대상 페이지·입력 오류·키보드 이동 결과', link(wcag, 'W3C WCAG 2.2 빠른 참조')),
      row('inquiry', '문의 전송', '별도 합의한 시험 데이터로 필수 항목·실패 응답·담당자 수신·완료 화면을 확인합니다.', '시험 접수 ID·수신 확인·완료 경로', link('/seo-website/', '검색과 문의 동선 설계 범위')),
      row('language', '영문 페이지', '언어별 본문과 자기 대표 URL을 유지하고 실제 대응 페이지끼리 언어 링크를 연결합니다.', '언어별 URL·대응 관계·현지화 검수 항목', link('https://developers.google.com/search/docs/specialty/international/localized-versions', 'Google 다국어 페이지 연결 지침')),
    ], related: [link('/ai-search-optimization/', '운영 중인 사이트의 검색 구조 개선'), link('/en/web-development/', '영문 웹 개발 안내')],
  },
  {
    path: '/en/web-development/', language: 'en', id: 'website-delivery-checks',
    title: 'How do you accept a website that needs search traffic and inquiries?',
    answer: 'Check crawlable content, keyboard and mobile use, inquiry delivery and confirmation separately. A working form, a crawlable page and actual search visibility need different evidence.',
    rows: [
      row('search', 'Searchable content', 'Check the canonical response for useful HTML text, page metadata, working internal links and the intended indexing rules.', 'URL-level response, canonical and indexing-rule checks', link(google, 'Google AI search technical requirements')),
      row('keyboard', 'Keyboard and errors', 'Navigate menus and the inquiry form by keyboard; check visible focus and understandable field errors.', 'Page-level keyboard and validation results', link(wcag, 'W3C WCAG 2.2 quick reference')),
      row('inquiry', 'Inquiry delivery', 'Use separately agreed test details to check required fields, failure handling, operator receipt and the completion page.', 'Test receipt ID, receiving confirmation and completion path', link('/en/process/', 'Agree acceptance and release responsibilities')),
      row('language', 'Bilingual pages', 'Keep distinct localized content and self-canonical URLs; connect only genuine language equivalents.', 'Language URL map and localized-content review', link('https://developers.google.com/search/docs/specialty/international/localized-versions', 'Google localized-page guidance')),
    ], related: [link('/en/seo-geo/', 'Improve an existing site for search'), link('/en/pricing/', 'Compare published website packages')],
  },
  {
    path: '/ai-development/', language: 'ko', id: 'ai-delivery-checks',
    title: 'AI 챗봇 개발의 정확도는 어떤 자료로 검수하나요?',
    answer: '정답 문서를 찾았는지, 답이 그 문서에 맞는지, 사용자에게 조회 권한이 있는지를 나눠 검수합니다. 질문별 기대 근거와 답변 보류 조건을 먼저 정하고, 같은 시험 자료에서 단계별 결과를 남깁니다.',
    rows: [
      row('retrieval', '검색 실패', '질문별 기대 문서와 검색 후보를 대조하고 필요한 문서가 빠진 질문을 따로 분류합니다.', '질문 ID·기대 문서·검색 후보·검색 조건', link(rag, 'Google Cloud RAG 평가 방법')),
      row('grounding', '답변·인용 실패', '검색에 성공한 질문에서 실제 인용 문단과 답변을 대조하고, 근거가 없는 부분은 별도 판정합니다.', '인용 문단·답변·판정 사유', link(rag, 'Google Cloud 검색·답변 평가')),
      row('permission', '사용자별 권한', '동일 질문을 다른 역할로 실행하고 검색 결과와 원문 열람 양쪽에서 권한 제한을 확인합니다.', '역할별 허용·차단 결과와 원문 접근 기록', link(auth, 'OWASP 요청별 권한 검증')),
      row('fallback', '답변 보류·후속 처리', '정답이 없는 질문, 오래된 문서와 실행 실패를 넣고 보류·추가 질문·담당자 연결 흐름을 확인합니다.', '보류 사유·후속 담당자·재처리 결과', link('/guide/rag-development/', 'RAG 구현과 실패 구분 가이드')),
    ], related: [link('/guide/rag-development/', 'RAG 검색·답변을 분리해 평가하기'), link('/guide/enterprise-ai-adoption/', '기업 AI PoC 통과 기준 정하기')],
  },
  {
    path: '/en/ai-development/', language: 'en', id: 'ai-delivery-checks',
    title: 'What evidence should be used to accept a document-based AI chatbot?',
    answer: 'Evaluate retrieval, grounded answers and user permissions separately. Define expected sources and withholding conditions for each test question, then keep stage-specific results for the same test set.',
    rows: [
      row('retrieval', 'Retrieval failures', 'Compare expected documents with retrieved candidates and isolate questions whose required source is missing.', 'Question ID, expected document, candidates and retrieval settings', link(rag, 'Google Cloud RAG evaluation')),
      row('grounding', 'Answer and citation failures', 'For questions with the right source retrieved, compare the answer with the cited passage and record unsupported statements.', 'Cited passage, answer and evaluation rationale', link(rag, 'Google Cloud retrieval and response evaluation')),
      row('permission', 'User permissions', 'Run the same question under different roles; check retrieved results and direct access to the source.', 'Role-specific allow and deny results', link(auth, 'OWASP request-level authorization')),
      row('fallback', 'Withholding and escalation', 'Test missing sources, outdated documents and failed actions; agree when to withhold, clarify or involve an operator.', 'Reason for withholding, assigned owner and follow-up outcome', link('/en/process/', 'Agree acceptance scenarios')),
    ], related: [link('/en/business-systems/', 'Connect AI to business workflows'), link('/en/source-code-handover/', 'Define AI system operating handover')],
  },
  {
    path: '/erp/', language: 'ko', id: 'erp-delivery-checks',
    title: '맞춤 ERP 견적에서 권한·이관·집계는 어떻게 확인하나요?',
    answer: '입력부터 승인·보고까지 한 업무를 연결해 확인하고, 역할별 접근과 이관 전후의 합계를 따로 검수합니다. 정상 화면뿐 아니라 반려·수정·중복 자료 처리까지 범위에 적어야 운영 책임을 비교할 수 있습니다.',
    rows: [
      row('workflow', '승인과 반려', '신청·승인·반려·수정 시나리오를 연결하고 각 상태의 변경 권한과 다음 담당자를 확인합니다.', '상태 전이표·담당 역할·업무 시나리오', link('/guide/erp-cost/', 'ERP 개발 범위 가이드')),
      row('permission', '권한 우회', '화면에서 숨긴 기능도 다른 역할의 직접 요청으로 실행할 수 없는지 확인합니다.', '역할·요청·허용 또는 거부 결과', link(auth, 'OWASP 최소 권한·기본 거부 원칙')),
      row('migration', '자료 이관', '표본 데이터의 필드 매핑·중복 기준을 합의하고 이관 전후 건수·핵심 금액을 대조합니다.', '매핑표·불일치 목록·재처리 결과', link('/source-handover/', '계정·데이터 이관 공개 정책')),
      row('report', '집계와 수정 이력', '같은 기준일과 상태로 원장·화면·내보내기 합계를 비교하고 반려·취소 건 포함 규칙을 확인합니다.', '기준일·집계 조건·대조 결과', link('/guide/erp-cost/', 'ERP 업무·보고 범위 정리')),
    ], related: [link('/admin-page-development/', '관리자 기능의 개발 범위'), link('/source-handover/', '운영 자료와 계정 인수인계')],
  },
  {
    path: '/en/business-systems/', language: 'en', id: 'erp-delivery-checks',
    title: 'What should custom ERP acceptance cover beyond an admin dashboard?',
    answer: 'Test a complete workflow from entry to approval and reporting. Check authorization and migration reconciliation separately, including rejected requests, corrections and duplicate records.',
    rows: [
      row('workflow', 'Approval and rejection', 'Run submission, approval, rejection and correction; identify the permitted editor and next owner for each state.', 'State-transition matrix and role-specific scenarios', link('/en/process/', 'Scope and acceptance process')),
      row('permission', 'Authorization bypass', 'Attempt direct requests as another role, including actions hidden by the user interface.', 'Role, request and allowed or denied outcome', link(auth, 'OWASP least privilege and deny by default')),
      row('migration', 'Data migration', 'Agree sample-field mapping and duplicate rules; reconcile record counts and key totals before and after migration.', 'Mapping, discrepancy list and reprocessing result', link('/en/source-code-handover/', 'Data and account handover scope')),
      row('report', 'Reports and corrections', 'Compare ledger, screen and export totals using the same date and status rules, including rejected and cancelled records.', 'Cut-off date, reporting rules and reconciliation', link('/en/process/', 'Define operating acceptance evidence')),
    ], related: [link('/en/ai-development/', 'Add a separately evaluated AI workflow'), link('/en/source-code-handover/', 'Prepare operating handover')],
  },
  {
    path: '/mvp/', language: 'ko', id: 'mvp-delivery-checks',
    title: 'MVP 개발비를 비교할 때 어떤 범위를 먼저 확정하나요?',
    answer: '화면 수보다 첫 사용자가 끝낼 일, 운영자의 처리와 실패 시 복구를 먼저 적습니다. 공개 패키지 가격은 정해진 범위의 기준이며, 플랫폼·연동·자료 이관·운영비를 나눠야 견적을 비교할 수 있습니다.',
    rows: [
      row('journey', '첫 사용자 여정', '가입부터 핵심 작업 완료와 운영자 확인까지 연결하고 이번 출시에서 제외할 기능을 표시합니다.', '완료 조건·필수 기능·제외 범위', link('/guide/mvp-priority/', 'MVP 기능 우선순위')),
      row('platform', '플랫폼·연동', '웹·iOS·Android 대상, 로그인·결제·메시지·기존 자료 연결 필요 여부와 계정 책임을 구분합니다.', '대상 플랫폼·연동 목록·계정 담당자', link('/guide/mvp-cost/', 'MVP 비용을 바꾸는 요인')),
      row('budget', '개발비·운영비', '선택 패키지의 포함 범위를 확인하고 도메인·호스팅·유료 API와 추가 기능 비용을 별도 표시합니다.', '공개 패키지 대조·별도 비용·변경 승인 기준', link('/#pricing', 'VAT 포함 공개 패키지 가격')),
      row('acceptance', '완료와 인수인계', '정상·취소·실패 시나리오를 시험하고 소스·배포 방법·운영 계정의 전달 대상을 정합니다.', '시험 결과·알려진 제한·전달 목록', link('/source-handover/', '소스·운영 계정 이관 정책')),
    ], related: [link('/guide/mvp-cost/', 'MVP 비용 세부 조건'), link('/guide/mvp-priority/', '첫 출시 기능 결정하기')],
  },
  {
    path: '/en/mvp-development/', language: 'en', id: 'mvp-delivery-checks',
    title: 'What scope must be fixed before comparing MVP development costs?',
    answer: 'Define the first complete user journey, the operator task and failure recovery before counting screens. Compare package inclusions, target platforms, integrations, migration and operating expenses separately.',
    rows: [
      row('journey', 'First user journey', 'Connect sign-up to the core result and operator confirmation; identify features deferred from this release.', 'Completion criteria, essential functions and exclusions', link('/en/guides/mvp-development-cost-in-korea/', 'MVP scope and budget guide')),
      row('platform', 'Platforms and integrations', 'List web, iOS or Android targets and required sign-in, payment, messaging and existing-data connections.', 'Target platforms, integrations and account owners', link('/en/app-development/', 'App development release scope')),
      row('budget', 'Build and operating budget', 'Match the selected package to its scope; list domains, hosting, paid APIs and extra features separately.', 'Package comparison, external costs and change approval', link('/en/pricing/', 'Published VAT-inclusive KRW packages')),
      row('acceptance', 'Acceptance and handover', 'Test success, cancellation and failure; assign recipients for source code, release instructions and operating accounts.', 'Test results, known limits and delivery inventory', link('/en/source-code-handover/', 'Source and account handover')),
    ], related: [link('/en/guides/mvp-development-cost-in-korea/', 'Compare MVP budget assumptions'), link('/en/guides/hiring-a-developer-in-korea/', 'Evaluate a development partner in Korea')],
  },
  {
    path: '/source-handover/', language: 'ko', id: 'handover-delivery-checks',
    title: '소스코드 이관 후 다른 개발자가 운영할 수 있는지 어떻게 확인하나요?',
    answer: '압축 파일 수령과 운영 가능한 인수인계는 다릅니다. 저장소 소유자, 빌드·배포 재현, 데이터 복구와 외부 서비스 결제 책임을 각각 확인하고 이관 결과를 기록합니다.',
    rows: [
      row('repository', '저장소 권한', '수령자가 저장소를 관리할 수 있는지 확인하고 플랫폼의 이관 조건·승인 절차·접근 변경을 검토합니다.', '저장소 주소·최종 소유자·수령 확인', link(github, 'GitHub 저장소 이관 문서')),
      row('build', '빌드·배포 재현', '인수 환경에서 의존성 설치·환경 설정·빌드·시험 배포를 순서대로 수행하고 필요한 도구 버전을 적습니다.', '빌드 명령·도구 버전·시험 배포 결과', link('/source-handover/', '공개 소스·환경 이관 범위')),
      row('data', '데이터 복구', '합의한 시험 환경에서 백업을 읽고 복구한 자료의 건수와 필수 연결을 확인합니다.', '백업 위치·복구 절차·대조 결과', link('/guide/erp-cost/', '데이터와 업무 시스템 범위')),
      row('service', '외부 서비스', '도메인·호스팅·DB·메시지·AI API의 소유 계정, 결제 주체와 기존 접근 회수 시점을 확인합니다.', '서비스별 소유자·결제·접근 정리 목록', link('/source-handover/', '계정·외부 서비스 이관 정책')),
    ], related: [link('/service-renewal/', '기존 서비스 인수·개선'), link('/guide/outsourcing-checklist/', '개발 계약 확인 항목')],
  },
  {
    path: '/en/source-code-handover/', language: 'en', id: 'handover-delivery-checks',
    title: 'How can you verify that another developer can operate the delivered code?',
    answer: 'Receiving source files is only one step. Confirm repository ownership, a reproducible build and deployment, data recovery and third-party billing responsibilities, with a recorded receiving check.',
    rows: [
      row('repository', 'Repository control', 'Check that the recipient can administer the repository and review the platform transfer conditions and acceptance process.', 'Repository URL, final owner and receiving confirmation', link(github, 'GitHub repository transfer documentation')),
      row('build', 'Build and deployment', 'Install dependencies, configure the receiving environment, build and make an agreed test deployment using documented tool versions.', 'Build commands, tool versions and test-deployment result', link('/en/process/', 'Acceptance and deployment process')),
      row('data', 'Data recovery', 'Restore a backup in an agreed test environment; reconcile record counts and required relationships.', 'Backup location, recovery procedure and reconciliation', link('/en/business-systems/', 'Business-system data responsibilities')),
      row('service', 'External services', 'Identify owners and billing for domains, hosting, databases, messaging and AI APIs; agree when old access is removed.', 'Service owner, billing and access inventory', link('/source-handover/', 'Original Korean handover policy')),
    ], related: [link('/en/process/', 'Agree a receiving and release process'), link('/en/guides/hiring-a-developer-in-korea/', 'Check ownership before choosing a partner')],
  },
  {
    path: '/ai-search-optimization/', language: 'ko', id: 'search-delivery-checks',
    title: 'SEO·GEO 개선 효과는 수집·색인·AI 인용 중 무엇으로 확인하나요?',
    answer: '수집 요청 접수, 실제 색인, 검색 노출·클릭과 AI 인용을 별도 결과로 기록합니다. 같은 URL과 측정 조건을 비교하고 차단·대표 URL·본문 문제를 원인별로 수정해야 접수를 성과로 오인하지 않습니다.',
    rows: [
      row('crawl', '수집 가능 여부', '실제 대표 URL의 응답·robots·본문과 검색엔진 URL 검사 결과를 함께 대조합니다.', '검사 URL·시각·접근 결과·차단 원인', link(naver, '네이버 URL 검사 항목')),
      row('index', '요청과 색인', '변경 URL 알림의 접수 응답과 이후 URL 검사에서 확인한 색인 상태를 별도 기록합니다.', '알림 접수 결과·재검사 시각·실제 색인 상태', link(indexnow, 'IndexNow 변경 URL 알림 문서')),
      row('search', '노출·클릭 변화', '동일한 검색어·URL·기간·국가·기기 조건에서 노출과 클릭을 비교하고 변경 전 기준을 보관합니다.', '비교 기간·조건·노출·클릭·변경 내역', link('/data-seo/', '검색 개선 운영 가이드')),
      row('citation', 'AI 인용 확인', '서비스·질문·확인 시각과 실제 인용 URL을 기록합니다. 접근 허용이나 구조화 데이터만으로 인용을 판정하지 않습니다.', '질문 원문·서비스·인용 URL·확인 기록', link(google, 'Google AI 기능과 사이트 안내')),
    ], related: [link('/answers/#answer-evidence-policy', '답변 근거를 공개하는 기준'), link('/data-seo/', '검색 개선 후 운영하기')],
  },
  {
    path: '/en/seo-geo/', language: 'en', id: 'search-delivery-checks',
    title: 'How should SEO and AI search improvements be measured?',
    answer: 'Record crawl access, actual indexing, search impressions and clicks, and observed AI citations as separate outcomes. Compare the same URLs and measurement conditions; an accepted notification is not evidence of indexing or citation.',
    rows: [
      row('crawl', 'Crawl access', 'Compare the actual canonical response, robots rules and readable content with the search engine URL-inspection result.', 'Inspected URL, time, access result and blocking cause', link(naver, 'Naver URL inspection guide')),
      row('index', 'Notification and indexing', 'Keep the changed-URL notification receipt separate from a later actual indexing check.', 'Notification response, recheck time and actual index state', link(indexnow, 'IndexNow changed-URL notification')),
      row('search', 'Impressions and clicks', 'Compare matching query, URL, date range, country and device filters, retaining the baseline and change log.', 'Comparison windows, filters, impressions and clicks', link('/en/process/', 'Define review evidence and responsibilities')),
      row('citation', 'Observed AI citations', 'Record the service, exact question, observation time and cited URL. Crawl permission or schema alone does not establish a citation.', 'Prompt, service, cited URL and observation record', link(google, 'Google AI features and website guidance')),
    ], related: [link('/en/web-development/', 'Build crawlable website content'), link('/en/contact/', 'Share an existing site for review')],
  },
];

export const deliveryEvidenceFor = (path: string) => DELIVERY_EVIDENCE.find(record => record.path === path);
export function deliveryEvidenceSchema(record: DeliveryEvidence) {
  const url = `${SITE.domain}${record.path}`;
  const id = `${url}#${record.id}`;
  return {
    '@context': 'https://schema.org', '@type': 'WebPageElement', '@id': id, url: id,
    name: record.title, text: record.answer, inLanguage: record.language,
    publisher: { '@id': `${SITE.domain}/#organization` },
    isPartOf: { '@type': 'WebPage', url },
    citation: [...new Set(record.rows.map(row => new URL(row.source.href, SITE.domain).href))],
    hasPart: record.rows.map(row => ({
      '@type': 'WebPageElement', '@id': `${id}-${row.id}`, url: `${id}-${row.id}`,
      name: row.label, text: `${row.check}\n${row.output}`,
      citation: new URL(row.source.href, SITE.domain).href, isPartOf: { '@id': id },
    })),
  };
}

/** The same public worksheet text used in HTML; no private metrics or hidden AI-only claims. */
export function deliveryEvidenceText(language: 'ko' | 'en') {
  return DELIVERY_EVIDENCE.filter(r => r.language === language).map(r => [
    `## ${r.title}`, `URL: ${SITE.domain}${r.path}#${r.id}`, r.answer,
    ...r.rows.flatMap(row => [`### ${row.label}`, `URL: ${SITE.domain}${r.path}#${r.id}-${row.id}`, row.check, row.output, `Source: ${new URL(row.source.href, SITE.domain).href} — ${row.source.label}`]),
  ].join('\n\n')).join('\n\n');
}
