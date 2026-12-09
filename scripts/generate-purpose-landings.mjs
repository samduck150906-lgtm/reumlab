/**
 * 목적별 랜딩 정적 생성기 (REUMLAB 허브)
 * - 메인 허브(index.html)의 "목적 선택"에서 이어지는 8개 목적 랜딩을 생성합니다.
 * - 플래그십 styles.css / script.js 를 공유해 디자인·상호작용을 일관되게 유지합니다.
 * - 출력: out/<slug>/index.html  (Next export 라우트와 충돌하지 않도록 빌드 최종 단계에서 주입)
 *   · 신규 slug(erp·ai-automation·platform·reservation-commerce·data-seo·service-renewal): 새로 생성
 *   · 기존 slug(mvp·website): Next가 만든 얇은 페이지를 리치 랜딩으로 덮어씀(copy:home 패턴)
 * - 익명 원칙: 실제 프로젝트명·고객사·URL 비노출. 화면은 예시 데이터 목업.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TOSS_BANNER_HTML, TOSS_SECTION_HTML } from '../lib/toss-banner.mjs';
import { publicWebCasesMarkup } from '../lib/public-web-cases.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'out');
const DOMAIN = 'https://reumlab.com';
const DESCRIPTION_REPAIRS = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/search-description-repairs.json'), 'utf8'));
const contact = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/business-contact.json'), 'utf8'));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- 익명 프로젝트(문제→해결→범위) — 확정 15건 부분집합 ---------------- */
/*
  개발 사례 — 단일 출처는 content/portfolio.json(= script.js 의 PROJECTS)이다.

  전에는 여기에 같은 15건을 따로 적어 두었는데, 그러다 보니 같은 프로젝트가 화면마다
  다른 설명을 갖게 됐다. b2b-lead 는 홈에서 "모바일 앱 · 관리자", 이 랜딩에서 "앱 · 관리자"
  였고, edu-erp 의 담당 범위도 "관리자 웹 개발" 과 "관리자 웹" 으로 갈렸다.
  같은 실적이 페이지마다 다르게 적히면 신뢰 신호가 약해진다.
  → 사례를 고칠 때는 script.js 의 PROJECTS 만 고친다.
*/

/** 목적어 조사 을/를 — 마지막 글자에 받침이 있으면 '을' */
function josa(word) {
  const ch = String(word).trim().slice(-1).charCodeAt(0);
  if (ch < 0xac00 || ch > 0xd7a3) return '를';
  return (ch - 0xac00) % 28 === 0 ? '를' : '을';
}

const PROJECTS = Object.fromEntries(
  JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'content', 'portfolio.json'), 'utf8')).map((p) => [
    p.id,
    {
      title: p.title,
      chip: p.chip,
      shot: p.shot,
      problem: p.problem,
      // 카드용 한 문장 — features 를 그대로 이어 붙인다(없는 내용을 덧붙이지 않는다)
      build: `${p.features.join(', ')}${josa(p.features[p.features.length - 1])} 구현했습니다.`,
      scope: p.scope,
    },
  ]),
);

/* ---------------- 가격 플랜 (index.html 과 동일, VAT 포함 정액) ---------------- */
const PRICING = {
  'web-starter': { name: '웹 스타터', tag: '소상공인 소개·문의용 랜딩', price: '980,000', term: '약 5일', incl: ['원페이지 랜딩 · 모바일 반응형', '문의·예약 CTA 연결', '소스코드 이관 · AI 수정 교육 1회'], note: '별도: 멀티페이지·복잡한 관리자' },
  'web-marketing': { name: '웹 + 강력 마케팅', tag: '검색·광고로 문의 늘리기', price: '1,960,000', term: '약 10일', featured: true, incl: ['전환 카피 설계 + 기본 SEO', 'GA·픽셀 세팅 + 광고 소재 1세트', '소스코드 이관 · AI 수정 교육 1회'], note: '별도: 유료 광고비 · 멀티페이지 확장' },
  'web-business': { name: '웹 비즈니스', tag: '멀티페이지·블로그 정식 웹', price: '3,800,000', term: '약 14일', incl: ['멀티페이지(5p 내외) + 블로그', '예약·문의 + 간단 CMS · 기본 SEO', '소스코드 이관 · AI 운영 1:1 교육'], note: '별도: 결제·회원 등 웹앱 기능' },
  'web-premium': { name: '웹 프리미엄', tag: '관리자·외부 연동 웹앱', price: '5,800,000', term: '약 21일', incl: ['고도화 웹앱 + 관리자 페이지', '외부 연동(결제·지도·메일 1~2종)', '소스코드 이관 · AI 운영 교육'], note: '별도: 앱 · 대규모 연동 · AI 기능' },
  'app-light': { name: '앱 라이트 MVP', tag: '투자·테스트용 앱 빠른 검증', price: '5,800,000', term: '약 14일', incl: ['핵심 화면 3~5개 · 기본 데이터 연동', '문의·예약 흐름', '소스코드 이관 · AI 운영 1:1 교육'], note: '별도: 결제·회원 등 스탠다드 기능' },
  'app-standard': { name: '앱 스탠다드', tag: '회원·예약·결제 초기 서비스', price: '9,800,000', term: '약 21일', featured: true, incl: ['회원/로그인 + DB + 결제 또는 예약', '기본 관리자 + 실행·수정 가이드', '소스코드 이관 · AI 운영 1:1 교육'], note: '별도: AI 기능 · 대규모 연동' },
  'app-ai': { name: '앱 AI', tag: 'AI로 운영 자동화하는 서비스', price: '13,800,000', term: '약 30일', incl: ['스탠다드 + AI 기능 1종(챗봇·추천·요약)', '업무 자동화 협의', '소스코드 이관 · AI 운영 교육'], note: '별도: AI 사용량(API) 실비 · 고도화' },
  'app-premium': { name: '앱 프리미엄', tag: '다기능·AI 고도화·연동 다수', price: '19,800,000', term: '약 45일', incl: ['멀티 기능 + AI 고도화', '운영·관리자 흐름 + 외부 연동 다수', '소스코드 이관 · AI 운영 교육'], note: '별도: 대규모 트래픽·전용 인프라 실비' },
};

/* ---------------- 목적(내비/크로스링크) ----------------
   상단 '서비스' 메뉴는 content/service-menu.json 한 곳에서 온다.
   예전에는 이 배열과 index.html 의 드롭다운이 각각 손으로 관리돼,
   /enterprise-ai/ 를 추가했을 때 생성 랜딩에는 보이고 홈에는 안 보이는
   상태가 됐다. 목록을 여기 복제하지 말 것 — JSON 만 고친다.        */
const PURPOSES = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'content', 'service-menu.json'), 'utf8'),
).items;

/**
 * 목적별 랜딩 FAQ.
 *
 * 이전에는 8개 랜딩이 FAQ_COMMON 하나를 그대로 출력해 질문·답변이 글자까지 같았다.
 * 소스코드 이관·계정 명의·추가 비용 같은 "회사 공통" 질문은 홈(index.html) FAQ 12문항이
 * 이미 담당하므로, 여기서는 각 목적에서만 나오는 질문만 둔다(§공통은 메인, 서비스는 특화).
 *
 * 답변 원칙
 *  - 첫 문장에서 바로 답한다(answer-first). 회사 홍보로 시작하지 않는다.
 *  - 가격·기간·유지보수 기간·계약 조건은 사이트에 이미 공개된 범위 안에서만 구체적으로 쓴다.
 *    공개되지 않은 숫자는 만들지 않고 "무엇이 그 값을 정하는지"로 답한다.
 *  - AI 성능을 과장하지 않는다(100% 정확·완전 자동화·사람 불필요 금지).
 *
 * key = 랜딩 slug. 없으면 FAQ_FALLBACK 을 쓴다.
 */
const FAQ_BY_SLUG = {
  mvp: [
    { q: 'MVP 개발이 일반 앱·웹 개발과 무엇이 다른가요?', a: '검증에 필요한 핵심 기능만 먼저 만들어 출시하는 방식입니다. 모든 기능을 갖춘 뒤 반응을 보는 대신, 확인하려는 것 하나에 필요한 흐름부터 내놓습니다. 초기 비용과 실패 위험이 줄고, 반응을 본 뒤 같은 코드 위에서 확장합니다.' },
    { q: 'MVP에 어떤 기능을 넣어야 하나요?', a: '무엇을 검증할지(투자·영업·사용자 테스트)부터 정하고 거기에 직접 필요한 흐름만 남깁니다. 회원·결제·관리자 중에서도 검증에 필요한 것만 넣고, 부가 기능은 후속으로 나눕니다. 로그인·결제 실패, 중복 제출, 권한 오류처럼 핵심 흐름의 필수 예외는 첫 범위에도 포함합니다. 어떤 기능이 필수인지는 상담에서 함께 추립니다.' },
    { q: 'MVP 개발 기간은 어떻게 정해지나요?', a: '화면 수, 회원·결제 유무, 관리자 기능 범위, 외부 연동, 스토어 심사 여부가 일정을 정합니다. 름랩 기준으로 앱 라이트는 약 14일, 회원·결제·관리자까지 갖춘 앱 스탠다드는 약 21일입니다. 투자·데모 일정이 정해져 있으면 그 날짜에서 역산해 범위를 잡습니다.' },
    { q: '디자인도 함께 진행되나요?', a: '네. 화면 흐름 설계와 UI 디자인을 개발과 함께 진행합니다. 보유하신 로고·컬러·폰트 같은 브랜드 자료가 있으면 반영이 빨라집니다.' },
    { q: 'MVP 출시 후 기능을 추가할 수 있나요?', a: '가능합니다. 소스코드와 저장소를 통째로 이관하므로 같은 코드 위에서 단계적으로 얹습니다. 내부 개발팀이 생기면 그대로 이어받을 수 있고, 확장을 름랩에 다시 맡기실 수도 있습니다.' },
  ],
  erp: [
    { q: '맞춤형 ERP는 기존 ERP 솔루션과 무엇이 다른가요?', a: '회사의 업무 방식에 맞춰 화면과 흐름을 직접 설계한다는 점이 다릅니다. 기성 솔루션은 정해진 기능에 업무를 맞춰야 하지만, 맞춤 구축은 지금 쓰는 순서 그대로 만듭니다. 다만 표준 업무만 쓰신다면 기성 솔루션이 더 경제적일 수 있어, 그런 경우 그렇게 말씀드립니다.' },
    { q: '엑셀로 관리하던 업무를 시스템으로 옮길 수 있나요?', a: '가능합니다. 쓰시던 엑셀·CSV를 불러와 이어서 쓰도록 마이그레이션을 설계에 포함합니다. 다만 파일마다 항목이 제각각이면 정리 기준부터 잡아야 해서, 실제 파일을 보고 가능한 범위를 먼저 알려 드립니다.' },
    { q: '직원별로 볼 수 있는 화면을 다르게 할 수 있나요?', a: '네. 관리자·매니저·직원처럼 역할을 나누고 역할별 접근 권한과 노출 화면을 다르게 설계합니다. 정산·회원정보처럼 민감한 항목은 권한이 있는 계정만 보도록 구성합니다.' },
    { q: '지금 쓰는 다른 시스템과 연동할 수 있나요?', a: '상대 시스템이 API를 제공하는지에 따라 달라집니다. 현재 쓰시는 도구를 확인해 연동 가능한 범위와, 어려울 경우의 대안(주기적 엑셀·CSV 주고받기 등)을 먼저 정리해 드립니다.' },
    { q: '모바일에서도 쓸 수 있나요?', a: '가능합니다. 현장에서 확인·입력이 필요한 화면은 모바일·태블릿에서 쓰도록 반응형으로 설계하거나, 필요하면 별도 앱으로 분리합니다. 어떤 기기에서 주로 쓸지 미리 알려 주시면 그 화면을 기준으로 잡습니다.' },
  ],
  'ai-automation': [
    { q: '정해진 흐름이 아니라 AI가 알아서 판단하게 만들 수도 있나요?', a: '요청마다 필요한 도구와 순서가 달라지는 구조를 AI Agent 라고 부릅니다. 도구를 연결하고 승인 흐름을 넣은 실행형 구조는 설계·구현이 가능한 범위지만, 여러 도구를 AI 가 스스로 골라 다단계로 실행하는 시스템을 납품한 실적은 아직 없습니다. 원하시는 동작을 먼저 듣고 확실히 만들 수 있는 범위를 구분해 말씀드립니다. 대부분의 사내 업무는 정해진 흐름과 승인 절차로 충분하고 그 편이 더 안정적입니다.' },
    { q: '어떤 업무를 AI로 자동화할 수 있나요?', a: '같은 일이 반복되고 판단 기준이 비교적 뚜렷한 업무가 적합합니다. 반복 문의 응답, 접수 내용 분류, 문서 요약, 조건에 맞는 항목 추천 등이 대표적입니다. 반대로 줄일 업무가 뚜렷하지 않으면 상담에서 그렇게 말씀드리고 권하지 않습니다.' },
    { q: 'ChatGPT를 연결하는 것과 AI 시스템 개발은 무엇이 다른가요?', a: '어디까지 자동으로 처리하고 어디서 사람에게 넘길지를 업무 흐름에 맞춰 설계한다는 점이 다릅니다. 답할 범위와 데이터, 결과 확인 방법을 정해 실제 운영에 넣는 작업이 대부분을 차지합니다.' },
    { q: '기존 앱·웹에 AI 기능만 추가할 수 있나요?', a: '가능합니다. 이미 운영 중인 서비스를 다시 만들지 않고 필요한 기능만 붙이는 방식으로 진행합니다. 현재 구조를 보고 연동 가능한 범위를 먼저 확인합니다.' },
    { q: 'AI 사용 비용은 어떻게 발생하나요?', a: '개발비와 별개로, AI 제공사에 내는 사용량 기반 요금이 실비로 발생합니다. API 키는 대표님 명의로 보유하도록 이관해 사용량과 비용을 직접 확인하실 수 있고, 사용량을 줄이는 방법도 함께 안내합니다.' },
    { q: 'AI가 잘못된 답을 하면 어떻게 하나요?', a: 'AI는 틀릴 수 있다는 전제로 설계합니다. 답할 범위를 미리 정해 두고 벗어나는 질문은 사람에게 넘기며, 확정되지 않은 가격·일정처럼 잘못 답하면 곤란한 항목은 자동 응답에서 제외합니다. 어디까지 맡길지는 운영 방식을 듣고 함께 정합니다.' },
    // 분야 페이지 30개에 똑같이 깔려 있던 일반 질문 — 허브가 맡는다(lib/automation-copy.ts)
    { q: '현재 쓰는 프로그램을 바꿔야 하나요?', a: '기존 프로그램을 유지할 수 있는지 공식 API, SDK, 플러그인, 파일 import/export 순서로 연결 가능성을 검토합니다. 새 시스템은 기존 도구로 처리하기 어려운 단계에만 추가하며, 계약·라이선스와 계정 권한도 확인합니다.' },
    { q: '공식 API가 없어도 자동화할 수 있나요?', a: '가능한 경우가 있지만 먼저 파일 교환과 플러그인 방식을 검토합니다. 브라우저나 데스크톱 조작이 필요하면 화면 변경과 오류에 취약하므로 감시·중단·수동 복구 절차를 함께 둡니다.' },
    { q: 'AI가 결과를 전부 확정하나요?', a: '아닙니다. 분류·초안·후보 생성은 자동화하되 금액, 계약, 법적 판단, 외부 발송처럼 영향이 큰 단계는 확인 버튼이나 담당자 승인 뒤 실행하도록 설계합니다.' },
    { q: '맞춤형 AI 모델 학습도 기본 범위인가요?', a: '기본은 검증된 외부 AI API를 업무 흐름에 연결하고 입력·출력·사람 검수 기준을 설계하는 방식입니다. 별도 모델 학습이 필요한지는 보유 데이터의 양·품질·보안 조건을 확인한 뒤 판단하며, 데이터 정리와 모델 운영 비용은 자동으로 포함되지 않습니다.' },
  ],
  platform: [
    { q: '플랫폼 개발은 일반 앱 개발과 무엇이 다른가요?', a: '사용자가 두 종류 이상이라는 점이 가장 큰 차이입니다. 수요자·공급자·운영자가 각각 다른 화면을 쓰고 그 사이에서 매칭·정산·분쟁 처리가 오가기 때문에, 화면 수보다 흐름 설계에 시간이 더 듭니다.' },
    { q: '중개 수수료와 정산도 구현할 수 있나요?', a: '가능합니다. 국내 PG를 연동해 결제를 받고, 수수료 계산과 정산 내역 집계를 관리자에서 다루도록 설계합니다. 다만 정산 규칙이 복잡할수록 범위가 커지므로 규칙을 먼저 정리한 뒤 견적을 잡습니다.' },
    { q: '처음부터 모든 기능을 만들어야 하나요?', a: '아닙니다. 플랫폼은 양쪽 사용자가 모두 모여야 돌아가기 때문에, 한쪽 흐름부터 열어 검증한 뒤 확장하는 편이 안전합니다. 무엇부터 열지는 사업 계획을 듣고 함께 정합니다.' },
    { q: '개발 비용은 어떻게 정해지나요?', a: '사용자 유형 수, 화면 수, 매칭·정산 로직의 복잡도, 결제·외부 API 연동, 실시간 기능 유무로 정해집니다. 름랩은 VAT 포함 정액으로 계약 전에 금액을 공개하며, 범위 안에서는 진행 중 추가 비용이 없습니다.' },
    { q: '사용자가 늘어나면 감당할 수 있나요?', a: '초기부터 확장을 염두에 둔 구조로 만들되, 처음부터 대규모 트래픽 설계를 하지는 않습니다. 실제 사용량이 보이면 그 시점의 데이터를 기준으로 개선하는 편이 비용 면에서 합리적입니다.' },
  ],
  'reservation-commerce': [
    { q: '예약과 결제를 한 흐름으로 묶을 수 있나요?', a: '네. 예약 신청부터 결제, 확정 알림, 취소·환불까지 하나의 흐름으로 설계합니다. 선정한 PG의 계약·심사와 지원 수단을 확인한 뒤 결제를 연동하고, 운영 규칙에 맞춰 취소·환불 처리를 반영합니다.' },
    { q: '노쇼를 줄이는 기능도 넣을 수 있나요?', a: '가능합니다. 예약금 결제, 예약 확정·리마인드 알림, 취소 기한 규칙 같은 장치를 운영 방식에 맞춰 조합합니다. 어떤 조합이 맞는지는 업종과 취소 패턴을 듣고 정합니다.' },
    { q: '이미 쓰는 예약 서비스가 있는데 새로 만들어야 하나요?', a: '꼭 그렇지는 않습니다. 지금 도구로 충분하면 홈페이지에서 연결만 하는 편이 낫고, 정원·차수·회원 등급처럼 기성 도구가 막는 규칙이 있을 때 맞춤 구축이 유리합니다. 현재 방식을 먼저 확인하고 판단해 드립니다.' },
    { q: '회원 등급이나 정기 결제도 가능한가요?', a: '가능합니다. 회원 등급별 가격·혜택, 정기권·구독 결제, 잔여 횟수 관리 등을 운영 규칙에 맞춰 구현합니다. 규칙이 복잡할수록 범위가 커지므로 상담에서 먼저 정리합니다.' },
    { q: '매출과 정산 내역을 볼 수 있나요?', a: '네. 예약·결제·취소·환불 내역과 기간별 매출을 관리자에서 집계해 보고 엑셀로 내려받을 수 있도록 구성합니다. 어떤 기준으로 보고 싶은지 알려 주시면 그 화면으로 만듭니다.' },
  ],
  website: [
    { q: '홈페이지 제작과 웹 서비스 개발은 무엇이 다른가요?', a: '홈페이지는 정보를 보여 주고 문의로 이어지게 하는 것이 목적이고, 웹 서비스는 회원·결제·데이터 처리처럼 사용자가 무언가를 하는 기능이 중심입니다. 름랩은 둘 다 진행하며, 목적에 따라 필요한 범위를 먼저 정합니다.' },
    { q: '검색에 잘 나오게 만들어 주나요?', a: '메타 태그·구조화 데이터·사이트맵·모바일 반응형·페이지 속도 같은 기본기를 제작에 포함합니다. 다만 순위를 보장하지는 않습니다. 사업 형태에 맞는 외부 사업자 프로필과 홈페이지의 상호·주소·연락처가 일치하는지도 확인합니다.' },
    { q: '완성 후 제가 직접 수정할 수 있나요?', a: '네. 연락처·가격·문구·이미지·블로그처럼 계약에 포함한 수정 항목은 관리 화면에서 직접 바꾸도록 만들고 사용법을 1:1로 알려 드립니다. 호스팅·도메인·문자·API 등 외부 서비스 실비와 선택 유지보수, 범위 밖 추가 개발비는 별도입니다.' },
    { q: '제작 비용은 어떻게 정해지나요?', a: '페이지 수, 예약·회원·결제 같은 기능 유무, 관리자 기능 범위, 기존 사이트 이전 여부로 정해집니다. 원페이지 랜딩은 VAT 포함 98만 원부터, 멀티페이지에 CMS·블로그를 갖춘 구성은 380만 원이 기준이며 계약 전에 금액을 공개합니다.' },
    { q: '기존 홈페이지를 옮기면 검색 순위가 떨어지나요?', a: '기존 URL과 콘텐츠를 보존하고 주소가 바뀌는 페이지에 301 리다이렉트를 설계하면 손실을 최소화할 수 있습니다. 이전 전후 주요 URL의 응답·본문·canonical·검색 노출을 대조하며, 이전 후 순위 유지나 상승을 보장하지는 않습니다.' },
    // 업종별 홈페이지 294개에서 걷어낸 공통 질문 — 허브인 이 페이지가 맡는다(lib/website-copy.ts 머리말)
    { q: '만든 뒤 정보를 직접 수정할 수 있나요?', a: '네. 소스코드를 이관하고, 가격·소식·이미지를 대표님이 직접 고칠 수 있도록 관리 화면과 1:1 교육을 제공합니다. 수정할 때마다 제작사에 요청하지 않아도 됩니다.' },
    { q: '소개 홈페이지와 별도 업무 시스템은 어떻게 구분하나요?', a: '비교 정보와 문의 접수가 중심이면 소개 홈페이지의 범위를 먼저 정합니다. 예약·결제·회원·진료기록처럼 권한과 데이터가 필요한 기능은 별도 구축 범위이며, 필요한 외부 서비스의 API와 이용 권한을 확인한 뒤 포함 기능과 비용을 협의합니다.' },
    { q: '결제가 필요한 홈페이지도 만들 수 있나요?', a: '네. 름랩은 토스페이먼츠 협력사로, 결제가 필요하면 가입부터 연동·테스트까지 개발 과정에서 함께 진행합니다. 름랩 고객사는 가입비·수수료 혜택을 받을 수 있습니다.' },
  ],
  'data-seo': [
    { q: '페이지를 많이 만들면 검색에 유리한가요?', a: '아닙니다. 내용이 비슷한 페이지를 대량으로 찍어 내면 오히려 도어웨이로 판단돼 색인에서 빠집니다. 페이지마다 고유한 정보가 있고 검색 의도가 다를 때만 늘리는 것이 의미가 있습니다.' },
    { q: '저품질 페이지가 양산되는 것을 어떻게 막나요?', a: '페이지별 고유 정보 확보, 검색 의도에 맞는 콘텐츠, canonical·중복 제거, 내부 링크 클러스터링, 색인 상태 관리를 함께 설계합니다. 기존 공개 페이지가 부족하면 실제 자료·비교 정보·조건과 예외를 보강합니다. 단순 분량이나 공통 점수만으로 페이지를 일괄 제외하지 않습니다.' },
    { q: '검색 순위를 보장해 주나요?', a: '보장하지 않습니다. 순위는 검색엔진이 정하고 경쟁 상황에 따라 달라집니다. 름랩이 하는 일은 크롤링·색인·구조화 데이터·내부 링크 같은 기술 기반을 정확히 갖추는 것까지입니다.' },
    { q: '네이버와 구글을 함께 대응할 수 있나요?', a: '가능합니다. 사이트맵·robots·구조화 데이터 같은 공통 기반을 갖추고, 네이버 서치어드바이저 등록과 RSS 같은 채널을 함께 정리합니다. 다만 두 엔진의 노출 방식이 달라 결과가 같지는 않습니다.' },
    { q: '작업 후 효과를 어떻게 확인하나요?', a: '구글 서치콘솔·네이버 서치어드바이저의 색인 수와 검색 노출·클릭, GA4의 유입과 문의 전환을 기준으로 봅니다. 검색 결과는 반영에 시간이 걸려 보통 몇 주 단위로 확인합니다.' },
  ],
  'service-renewal': [
    { q: '다른 업체가 만든 서비스도 이어받을 수 있나요?', a: '네. 소스코드와 저장소가 있으면 구조를 점검한 뒤 수정·개선을 이어받습니다. 없으면 보유 자료와 권한 관계로 어디까지 이관·복구가 가능한지부터 확인하고 시작합니다.' },
    { q: '소스코드를 못 받았는데 고칠 수 있나요?', a: '보유하신 자료와 계약·권한 관계에 따라 다릅니다. 현황을 점검해 복구·이관 가능 범위를 알려 드리고, 복구가 어려우면 기존 데이터를 살려 다시 만드는 방안도 함께 검토합니다.' },
    { q: '먼저 무엇부터 확인하나요?', a: '넘겨받은 코드가 실제로 빌드되고 배포 가능한 상태인지부터 확인합니다. 저장소·배포 권한·계정이 있는지, 구조가 이어받을 만한지를 진단해 가능 범위와 위험을 먼저 알려 드립니다.' },
    { q: '전부 다시 만들어야 하나요?', a: '코드 실행·권한·데이터 상태를 먼저 확인해야 판단할 수 있습니다. 부분 수정과 재구축의 데이터 이전 비용·운영 중단·검수 범위를 비교합니다. 다시 만드는 편이 나은 경우에는 그 이유와 예상 범위를 함께 설명드립니다.' },
    { q: '오래돼 스토어에서 오류가 나는 앱도 되나요?', a: '가능합니다. OS·스토어 정책과 의존성 변경으로 생긴 빌드·심사 오류를 조사할 수 있습니다. 점검 후 수정 범위와 일정을 안내해 다시 정상 배포되도록 진행합니다.' },
  ],
};

/** FAQ_BY_SLUG 에 없는 랜딩용 최소 공통 세트 */
const FAQ_FALLBACK = [
  { q: '개발 지식이 없어도 의뢰할 수 있나요?', a: '가능합니다. 기술 용어 대신 화면과 사용자 흐름을 기준으로 설명드리고, 꼭 필요한 기능과 우선순위를 함께 정리해 드립니다.' },
  { q: '소스코드는 모두 받을 수 있나요?', a: '네. 프로젝트 종료 시 계약 범위의 전체 소스코드와 실행·빌드·배포 방법 문서를 함께 전달합니다.' },
  { q: '도메인과 서버 계정은 누구 명의로 만들어지나요?', a: '가능하면 대표님(고객) 명의로 생성하거나 대표님 소유로 이전하는 것을 원칙으로 합니다. 배포·데이터베이스·도메인 등 주요 계정 권한을 정리해 이관합니다.' },
  { q: '계약 후 추가 비용이 발생할 수 있나요?', a: '계약서에 확정된 개발 범위는 추가 비용 없이 진행합니다. 범위 밖의 신규 기능, 외부 서비스 실비는 진행 전 비용과 일정을 먼저 안내드립니다.' },
  { q: '실제 고객사와 서비스명이 공개되지 않은 이유는 무엇인가요?', a: '일부 프로젝트명과 고객사 URL은 공개하지 않습니다. 공개 가능한 개발 범위와 주요 기능, 화면 구성 예시를 익명화된 사례로 제공합니다. 사례 카드와 모달의 화면은 예시 데이터 목업이며 실제 고객 화면이나 성과 증빙이 아닙니다.' },
];

/* ---------------- 목적 랜딩 데이터 ---------------- */
const LANDINGS = [
  {
    slug: 'mvp', navLabel: '앱·SaaS MVP',
    metaTitle: 'MVP 개발업체 | 비용·기간·소스코드 이관 기준 — 름랩',
    metaDesc: '기획서가 없어도 핵심 기능을 정리해 앱·웹·관리자까지 배포 가능한 MVP로 제작합니다. 비용과 기간을 먼저 정하고 소스코드·운영 권한을 함께 이관합니다.',
    eyebrow: '앱·SaaS MVP',
    h1: '앱·웹 MVP 개발<br><span class="hl">아이디어를 직접 써볼 수 있는 서비스로</span>',
    sub: '기획서가 없어도 괜찮습니다. 핵심 기능을 정리해 앱·웹·관리자까지 실제로 배포 가능한 MVP로 제작합니다.',
    subline: '기획 · 디자인 · 개발 · 배포 · 소스코드 이관',
    serviceType: '웹 MVP / 홈페이지',
    audience: ['아이디어만 있고 기획서가 없는 경우', '앱과 관리자페이지가 함께 필요한 경우', '적은 기능으로 먼저 시장 반응을 보고 싶은 경우', '지원사업이나 투자용 데모가 필요한 경우', '개발자 없이 서비스를 시작해야 하는 경우'],
    features: ['사용자 웹', 'iOS·Android 앱', '관리자페이지', '회원·권한', '결제·구독', '알림', '검색·필터', '외부 API 연동'],
    bespoke: [{ title: 'MVP 범위는 이렇게 정합니다', type: 'scope', rows: [['처음 요청', '회원가입, 커뮤니티, 채팅, 결제, AI 추천, 관리자'], ['1차 MVP', '회원가입, 핵심 콘텐츠, 신청·결제, 관리자'], ['후속 버전', '커뮤니티, 채팅, AI 추천, 고급 통계']] }],
    caseIds: ['edu-review', 'b2b-lead', 'soho-saas', 'life-match', 'ai-work-hub', 'research-writer'],
    caseAngles: {
      'edu-review': '앱과 관리자를 함께 만들어 사용자 화면과 운영 화면을 연결한 구성',
      'b2b-lead': '파트너 앱과 본사 관리자를 하나의 MVP로 출시한 사례',
      'soho-saas': '회원과 운영 기능을 갖춘 SaaS 구성',
      'life-match': '요청서와 매칭 흐름을 구현한 구성',
      'ai-work-hub': 'AI 결과 생성과 문서 작업 화면을 연결한 구성',
      'research-writer': '자료 정리와 초안 작성 보조 기능 구성',
    },
    pricingIds: ['web-starter', 'app-light', 'app-standard', 'app-premium'],
    formHint: '서비스를 한 문장으로 · 누가 사용하나요 · 반드시 필요한 기능 · 앱/웹/둘 다 · 관리자페이지 필요 여부 · 현재 단계',
    ctaLabel: '내 MVP 범위 검토받기',
  },
  {
    slug: 'erp', navLabel: 'ERP·관리 시스템',
    metaTitle: 'ERP·운영관리 시스템 개발 — 흩어진 업무를 하나로 | 름랩 REUMLAB',
    metaDesc: '회원·직원·예약·수납·상담·정산 데이터를 하나의 관리자 화면에서. 엑셀·수기 업무를 우리 회사에 맞는 운영 시스템으로 설계합니다. 름랩.',
    eyebrow: 'ERP·관리 시스템',
    h1: '맞춤형 ERP·관리 시스템 개발<br><span class="hl">엑셀과 반복 입력을 우리 회사 운영 시스템으로</span>',
    sub: '회원·직원·예약·수납·상담·정산 데이터를 하나의 관리자 화면에서 관리할 수 있도록 설계합니다.',
    subline: '업무 인터뷰 · 데이터·권한 설계 · 관리자 개발 · 이관',
    serviceType: '운영관리 ERP·SaaS',
    audience: ['엑셀과 카카오톡으로 업무를 관리하는 사업자', '여러 지점이나 직원을 관리하는 회사', '회원·수납·출결·상담 기록을 통합하려는 업체', '고객용 앱과 내부 관리자 시스템을 연결하려는 기업', '범용 솔루션이 업무 방식과 맞지 않는 업체'],
    features: ['고객·회원 관리', '직원·권한 관리', '상담·문의 관리', '예약·일정 관리', '수납·미납 관리', '매출·정산 관리', '계약·문서 관리', '대시보드·통계', '알림·메시지', '외부 서비스 연동'],
    bespoke: [
      { title: '현재 vs 개선 후', type: 'compare', left: ['엑셀마다 정보가 다름', '직원이 바뀌면 인수인계 어려움', '요청이 카카오톡·전화에 흩어짐', '매출·미수금을 수기 계산', '관리자만 아는 업무 방식'], right: ['회원 데이터 통합', '역할별 직원 권한', '상담·처리 이력 기록', '매출·정산 자동 집계', '업무 상태 실시간 공유'] },
      { title: '실제 업무 흐름 예시', type: 'flow', steps: ['고객 신청', '담당자 배정', '상담 기록', '계약·결제', '서비스 진행', '완료 처리', '정산·통계'] },
      { title: '권한 구조', type: 'roles', items: [['대표', '전체 매출·직원·설정 관리'], ['관리자', '고객·업무·정산 관리'], ['직원', '담당 고객과 업무만 열람'], ['고객', '본인 신청·결제·진행상황 확인']] },
    ],
    caseIds: ['edu-erp', 'b2b-lead', 'soho-saas', 'space-booking', 'quote-doc'],
    caseAngles: {
      'edu-erp': '수납·출결·상담 업무를 하나의 관리자로 통합한 사례',
      'b2b-lead': '파트너별 리드 현황을 본사 대시보드로 실시간 통합한 사례',
      'soho-saas': '예약·고객·매출을 한 관리자에서 운영하는 사례',
      'space-booking': '예약·정산 운영을 관리자 중심으로 정리한 사례',
      'quote-doc': '반복 문서 발행을 관리 도구로 표준화한 사례',
    },
    pricingIds: ['web-premium', 'app-standard', 'app-ai', 'app-premium'],
    formHint: '현재 업무 관리 방식 · 사용하는 엑셀/프로그램 · 사용 직원 수 · 관리할 고객/회원 수 · 통합하고 싶은 업무 · 기존 데이터 이전 필요 여부',
    ctaLabel: '우리 회사 ERP 범위 상담하기',
  },
  {
    slug: 'ai-automation', navLabel: 'AI 업무 자동화',
    metaTitle: 'AI 업무자동화 개발 | 기존 프로그램·산업별 반복업무 | 름랩',
    metaDesc: 'Excel·AutoCAD·Revit·스마트스토어 등 지금 쓰는 프로그램과 사내 시스템의 반복 업무를 AI·API·RPA·플러그인·웹·앱으로 자동화합니다.',
    eyebrow: 'AI 업무 자동화',
    h1: 'AI 업무자동화 프로그램 개발<br><span class="hl">기존 프로그램의 반복 업무를 소프트웨어로 줄입니다</span>',
    sub: 'Excel·AutoCAD·Revit·스마트스토어부터 문서·영업·회계·물류까지, 사람이 프로그램을 열고 반복하던 과정을 실제 업무 흐름에 맞게 연결합니다.',
    subline: '업무 진단 · 공식 API·플러그인 검토 · PoC · 사람 검수',
    serviceType: 'AI 기능·업무 자동화',
    audience: ['Excel·메일·ERP 사이에서 데이터를 반복 복사하는 회사', 'CAD·BIM 도면과 모델 작업을 줄이려는 설계 조직', '상품·주문·재고를 여러 쇼핑몰에서 관리하는 사업자', '견적·회계·물류 문서를 반복 작성하는 팀', '현재 쓰는 프로그램을 유지하면서 맞춤 자동화가 필요한 기업'],
    features: ['Excel·Google Sheets 자동화', 'AutoCAD·Revit/BIM 자동화', 'OCR·PDF·문서 처리', '이메일·CRM·견적·제안 자동화', '스마트스토어·Cafe24·Shopify 연동', '회계·세무·ERP 업무 보조', '물류·WMS·통관 흐름 연결', '비전검사·현장점검 AI'],
    bespoke: [
      { title: '구축 유형', type: 'cards3', items: [['기존 서비스에 AI 추가', '현재 앱·웹에 요약·추천·검색·생성 기능을 추가'], ['사내용 AI 도구', '직원만 사용하는 문서·영업·관리 자동화 시스템'], ['AI SaaS 출시', '외부 고객에게 판매할 수 있는 AI 기반 구독 서비스']] },
      { title: '자동화 전후 예시', type: 'flow2', before: '직원이 고객 정보를 확인하고 매번 제안서 작성', after: ['고객 정보 입력', '자료 검색', '제안서 초안 생성', '직원 검수', 'PDF 출력'] },
      { title: '계약 전에 나누는 범위', type: 'scope', rows: [['기본 확인', '자동화할 업무 · 입력 데이터 · 출력 결과 · 사람 검수 · 오류 시 중단/이관'], ['계약 범위', '합의한 자동화 단계 · 연동 · 테스트 · 소스코드 · 운영 문서'], ['별도 협의', '원본 데이터 정리 · 맞춤 모델 학습 · 외부 API 사용료 · 대규모 레거시 연동']] },
      { title: '데이터 보안은 과장 없이 설명합니다', type: 'note', text: '어떤 데이터가 외부 AI API로 전달되는지, 저장 여부와 접근 권한을 사전에 정의합니다. "무엇이든 다 된다"고 말하지 않습니다.' },
      // 이 페이지는 "반복 업무를 실행"하는 축이다. 사내 문서에서 찾아 답하는 것이 목적이면
      // 검색·질의응답 축(/enterprise-ai/)이 맞다 — 의도가 갈리는 지점에서 길을 나눠 준다.
      { title: '사내 문서에서 찾아 답하는 것이 목적이라면', type: 'linknote', text: '반복 업무를 대신 실행하는 것이 아니라 사내 문서와 데이터를 검색해 답하는 AI가 필요하시다면, 검색·질의응답을 다루는 별도 페이지가 있습니다.', href: '/enterprise-ai/', linkLabel: '사내 AI 구축 알아보기' },
      // 이 페이지는 "정해진 업무 흐름"을 자동화하는 축이다. 요청마다 써야 할 도구와
      // 순서가 달라지는 경우는 Agent 구조 검토 대상이라, 그 설명이 있는 곳으로 보낸다.
      { title: '요청마다 흐름이 달라진다면', type: 'linknote', text: '자동화는 정해진 업무 흐름을 그대로 실행하는 구조입니다. 요청마다 필요한 도구와 순서가 달라져 고정 흐름으로 담기 어렵다면 AI Agent 구조를 검토할 수 있습니다. 경계와 실제 제공 범위를 정리해 두었습니다.', href: '/enterprise-ai/#ai-agent', linkLabel: 'AI Agent 구조 확인하기' },
    ],
    publicCase: {
      title: '우트스튜디오 예약·이용 AI 상담',
      detail: '수원 영통 우트스튜디오의 공개 AI 상담에서 대관 요금, 주차, 입실 방법을 물어볼 수 있습니다. 예약과 결제는 이용 중인 예약 플랫폼에서 확인합니다.',
      siteUrl: 'https://ute.kr/',
      consultationUrl: 'https://ute.kr/chat',
    },
    caseIds: ['ai-work-hub', 'ai-sales', 'sns-content', 'gov-search', 'research-writer'],
    caseAngles: {
      'ai-work-hub': '반복 문서 작성을 템플릿 + AI로 자동화한 사례',
      'ai-sales': '리드 정리·메시지 작성을 시퀀스 + AI로 자동화한 사례',
      'sns-content': '콘텐츠 기획·제작을 초안 자동 생성으로 줄인 사례',
      'gov-search': '흩어진 정보 탐색을 대화형 AI 검색으로 바꾼 사례',
      'research-writer': '자료 정리·초안 작성에 AI 보조 기능을 적용한 구성',
    },
    pricingIds: ['app-ai', 'app-premium', 'web-premium'],
    formHint: '현재 반복하는 업무 · 1건 처리 시간 · 한 달 처리 건수 · 사용 중인 문서/데이터 · 결과물 검수 주체 · 사내용/외부 고객용 여부',
    ctaLabel: '자동화 가능 업무 확인하기',
  },
  {
    slug: 'platform', navLabel: '플랫폼·매칭',
    metaTitle: '플랫폼·중개·매칭 서비스 개발 — 전체 흐름 설계 | 름랩 REUMLAB',
    metaDesc: '회원 역할, 검색, 신청, 견적, 매칭, 결제, 관리자 운영까지 — 고객과 공급자를 연결하는 플랫폼의 전체 흐름을 설계합니다. 름랩.',
    eyebrow: '플랫폼·매칭',
    h1: '플랫폼·매칭 서비스 개발<br><span class="hl">고객과 공급자를 잇는 전체 흐름을 설계합니다</span>',
    sub: '회원 역할, 검색, 신청, 견적, 매칭, 결제, 관리자 운영까지 하나의 서비스로 구축합니다.',
    subline: '참여자 구조 설계 · 매칭 · 결제 · 정산 · 관리자',
    serviceType: '기타 / 잘 모르겠음',
    audience: ['고객과 전문가를 연결하려는 창업자', '견적 비교 플랫폼을 만들려는 사업자', '공급자 입점·승인 구조가 필요한 서비스', '구매자·판매자·관리자 역할이 나뉘는 서비스', '지역·업종 기반 검색 플랫폼이 필요한 기업'],
    features: ['회원 역할 분리', '입점·승인', '검색·필터', '지역·지도', '신청·견적', '매칭 로직', '채팅·알림', '예약·결제', '리뷰·신고', '정산', '관리자'],
    bespoke: [
      { title: '플랫폼 참여자 구조', type: 'roles', items: [['고객', '서비스 검색·신청·결제'], ['파트너', '프로필·상품·견적·일정 관리'], ['운영자', '입점 승인·신고·정산·분쟁 관리']] },
      { title: '참여자 흐름', type: 'flow', steps: ['고객 검색·요청', '견적·매칭', '수락·결제', '진행', '완료', '리뷰·정산'] },
      { title: '가장 먼저 결정할 내용', type: 'list', items: ['누가 누구를 찾는가', '매칭이 자동인가 수동인가', '결제는 플랫폼이 받는가', '수수료는 언제 발생하는가', '파트너 검증은 어떻게 하는가', '분쟁·환불은 누가 처리하는가'] },
      { title: '최소 MVP와 확장', type: 'scope', rows: [['1차', '회원 역할 · 목록 · 상세 · 신청 · 관리자'], ['2차', '결제 · 채팅 · 리뷰 · 알림'], ['3차', '추천 · 정산 · 구독 · 자동 매칭']] },
    ],
    caseIds: ['life-match', 'edu-review', 'b2b-lead', 'digital-market'],
    caseAngles: {
      'life-match': '고객 요청과 업체를 요청서 기반으로 매칭한 양면 플랫폼 사례',
      'edu-review': '정보 탐색·리뷰로 사용자와 공급자를 잇는 플랫폼 관점',
      'b2b-lead': '파트너와 본사를 잇는 B2B 연결 구조 관점',
      'digital-market': '구매자·판매자·관리자 3자 마켓플레이스 관점',
    },
    pricingIds: ['app-standard', 'app-premium', 'web-premium'],
    formHint: '연결하려는 두 사용자 유형 · 공급자 입점 방식 · 검색 조건 · 매칭 방식 · 결제·수수료 구조 · 채팅/리뷰/정산 필요 여부',
    ctaLabel: '플랫폼 핵심 구조 검토받기',
  },
  {
    slug: 'reservation-commerce', navLabel: '예약·결제',
    metaTitle: '예약·결제·회원제 서비스 개발 — 예약부터 운영까지 | 름랩 REUMLAB',
    metaDesc: '실시간 일정, 상품·시간 관리, 결제, 알림, 관리자 운영 화면을 사업 방식에 맞게 구축합니다. 예약 충돌 방지 구조까지. 름랩.',
    eyebrow: '예약·결제·회원제',
    h1: '예약·결제 시스템 개발<br><span class="hl">예약부터 결제와 운영까지 한곳에서</span>',
    sub: '실시간 일정, 상품·시간 관리, 결제, 알림, 관리자 운영 화면을 사업 방식에 맞게 구축합니다.',
    subline: '예약 유형 설계 · 결제 · 충돌 방지 · 관리자',
    serviceType: '웹 MVP / 홈페이지',
    audience: ['공간대여·스튜디오·교육·상담 사업자', '시간대별 예약을 받는 서비스', '회원권이나 이용권을 판매하는 업체', '상품 주문과 결제를 온라인화하려는 브랜드', '여러 채널의 예약을 통합하려는 운영자'],
    features: ['일정 조회·예약 신청', '상품·옵션·시간 선택', '결제·취소·환불', '예약 확인·변경', '알림(문자·알림톡)', '예약 현황·운영 시간', '가격·상품 설정', '채널별 예약 통합'],
    bespoke: [
      { title: '예약 유형부터 정합니다', type: 'chips', items: ['시간 예약', '날짜·숙박 예약', '회차·수업 예약', '직원별 예약', '공간·객실 예약', '상품 주문', '회원권·이용권'] },
      { title: '고객 화면 / 관리자 화면', type: 'roles', items: [['고객 화면', '일정 조회 · 예약 신청 · 결제 · 확인 · 취소·변경 · 알림'], ['관리자 화면', '예약 현황 · 운영 시간 · 가격·상품 설정 · 고객 관리 · 취소·환불 · 매출 · 채널 통합']] },
      { title: '예약 충돌 방지 구조', type: 'list', items: ['동일 시간 중복 예약 방지', '결제 대기 시간 관리', '관리자 수동 예약 반영', '취소 시 재고 복구', '외부 채널 예약 반영'] },
      { title: '결제·취소 정책을 먼저 정합니다', type: 'list', items: ['결제 시점(예약 시 / 방문 시)', '취소·환불 규칙과 기한', '노쇼(no-show) 처리 방식', '부분 환불·수수료 기준'] },
      { title: '결제 범위', type: 'note', text: '사용할 PG의 계약·심사, 결제 수단과 정기결제 지원 여부를 먼저 확인합니다. 결제·환불 API와 알림 검증, 운영자 대사 화면은 필요한 범위에 맞춰 계약합니다.' },
    ],
    caseIds: ['space-booking', 'digital-market', 'quote-doc', 'soho-saas'],
    caseAngles: {
      'space-booking': '실시간 예약 캘린더와 결제·환불을 통합한 사례',
      'digital-market': '상품 주문·결제·정산을 온라인화한 사례',
      'quote-doc': '견적·청구를 결제 흐름과 연결한 사례',
      'soho-saas': '예약·결제·회원 운영을 하나로 묶은 사례',
    },
    pricingIds: ['web-premium', 'app-standard', 'web-business'],
    formHint: '예약 대상 · 시간/일/회차 방식 · 동시 예약 가능 수량 · 결제 시점 · 취소·환불 규칙 · 관리자 수 · 현재 예약 채널 · 알림톡 필요 여부',
    ctaLabel: '예약 흐름 설계받기',
  },
  {
    slug: 'website', navLabel: '홈페이지·랜딩',
    metaTitle: '홈페이지·랜딩페이지 제작 — 문의가 들어오는 구조 | 름랩 REUMLAB',
    metaDesc: '예쁜 홈페이지를 넘어, 고객이 상담·예약·구매로 이동하도록 전환 구조로 설계합니다. 반응형·기본 SEO·관리자 수정·소스코드 이관 포함. 름랩.',
    eyebrow: '홈페이지·랜딩',
    h1: '홈페이지·랜딩페이지 제작<br><span class="hl">예쁜 사이트를 넘어 문의가 들어오는 구조로</span>',
    sub: '고객이 필요한 정보를 빠르게 이해하고 상담·예약·구매로 이동할 수 있도록 설계합니다.',
    subline: '반응형 · 기본 SEO · 문의 폼 · 관리 기능 · 소스코드 이관',
    serviceType: '웹 MVP / 홈페이지',
    audience: ['기업 또는 브랜드 홈페이지가 필요한 업체', '광고 전환용 랜딩페이지가 필요한 사업자', '서비스 소개와 문의 수집이 필요한 스타트업', '검색 노출이 필요한 지역 사업자', '관리자에서 직접 수정 가능한 홈페이지가 필요한 고객'],
    features: ['반응형 디자인', '기본 SEO', '문의 폼', '분석 이벤트', '도메인 연결·배포', '관리 기능', '소스코드 이관'],
    bespoke: [
      { title: '전환 구조', type: 'flow', steps: ['광고·검색 유입', '핵심 문제 공감', '서비스 설명', '사례와 신뢰', '가격·진행 방식', '문의'] },
      { title: '제작 유형', type: 'chips', items: ['원페이지 랜딩', '기업 홈페이지', '서비스 소개 사이트', '예약형 홈페이지', '쇼핑몰·결제 사이트', '콘텐츠·SEO 사이트'] },
      /*
        업종별 홈페이지(/website/<업종>/) 294개가 똑같이 되풀이하던 공통 원칙을 허브인 이 페이지 한 곳으로 옮겼다
        (2026-10 유사문서 정비, lib/website-copy.ts 머리말). /website/ 는 이 랜딩이 유일한 페이지다
        (그림자였던 Next 허브 app/website/page.tsx 는 지웠다).
      */
      { title: '업종 홈페이지 공통 제작 원칙', type: 'list', items: [
        '실제 제공 범위와 이용 조건을 확인한 뒤 안내·자료·문의 페이지를 구성합니다. 업종별 페이지의 구성은 설계 예시이며, 기능과 연동의 계약 범위는 상담에서 정합니다.',
        '사진에는 대상과 제공 범위를 설명하고, 실제 사업자의 자료와 공개 권한이 확인된 이미지만 씁니다. 공개할 수 없는 사례는 넣지 않습니다.',
        '자료의 예시와 실제 판매·제공 조건이 다르면 차이를 설명합니다. 첨부 문서에만 중요한 내용을 넣지 않고 비교 기준과 이용 조건을 본문에도 제공합니다.',
        '문의는 방문자가 안내를 읽고 필요한 항목을 고른 뒤 연락 방법을 남기도록 구성합니다. 접수 완료를 계약·예약 확정으로 표시하지 않고, 상세 개인정보나 비공개 자료가 필요한 단계는 초기 공개 문의와 분리합니다.',
        '검색에 필요한 설명을 이미지 안에만 넣지 않고 읽을 수 있는 본문으로 제공합니다. 검색 순위는 검색엔진이 정하므로 보장하지 않지만, 검색엔진이 내용을 정확히 읽을 수 있는 구조를 기본으로 갖춥니다.',
        '예약·결제·회원 같은 업무 기능은 사용자 권한·데이터·업무 규칙이 필요한 별도 구축 범위입니다. 기존 서비스로 연결할지 별도 화면과 데이터를 만들지 정한 뒤 제작비·운영 실비·추가 개발을 구분합니다.',
      ] },
    ],
    caseIds: ['space-booking', 'pseo-engine', 'digital-market'],
    caseAngles: {
      'space-booking': '예약까지 이어지는 전환형 웹 관점',
      'pseo-engine': '검색 노출을 노린 대규모 콘텐츠 웹 관점',
      'digital-market': '상품 소개에서 구매로 이어지는 전환 웹 관점',
    },
    pricingIds: ['web-starter', 'web-marketing', 'web-business', 'web-premium'],
    formHint: '사이트 목적 · 필요 페이지 · 참고 사이트 · 로고/사진/원고 보유 여부 · 문의/예약/결제 기능 · 관리자 수정 필요 여부 · 희망 오픈일',
    ctaLabel: '내 홈페이지 범위 확인하기',
  },
  {
    slug: 'data-seo', navLabel: '데이터·SEO',
    metaTitle: '데이터·SEO 시스템 구축 — 대규모 수집·검색·자동화 | 름랩 REUMLAB',
    metaDesc: '크롤링, 정제, 검색, 인덱싱, 대규모 SEO 페이지 생성까지. 수작업으로 만들 수 없는 규모를 데이터와 자동화로 구축합니다. 름랩.',
    eyebrow: '데이터·SEO',
    h1: '데이터·SEO 자동화 구축<br><span class="hl">수작업으로 만들 수 없는 규모를 자동화로</span>',
    sub: '크롤링, 정제, 검색, 인덱싱, 대규모 SEO 페이지 생성까지 설계합니다.',
    subline: '수집 · 정제 · 인덱싱 · 페이지 자동화 · 색인 관리',
    serviceType: '데이터·SEO 시스템',
    audience: ['수백·수천 개의 검색 페이지가 필요한 업체', '외부 데이터를 자동 수집하려는 기업', '내부 또는 외부 검색 시스템이 필요한 서비스', '고유 상품·자료를 검색 가능한 페이지로 제공하려는 사업자', '대량 콘텐츠 관리가 필요한 기업'],
    features: ['웹 데이터 수집', '공공 API 연동', '데이터 정제·중복 제거', '검색·필터', '전문 검색 인덱스', '고유 데이터의 상세 페이지 생성', '사이트맵 자동화', '콘텐츠 갱신'],
    bespoke: [
      { title: '프로그래매틱 SEO를 쉽게', type: 'note', text: '예를 들어 제품별 규격·호환 조건·설치 자료처럼 서로 다른 원본 데이터를 검색 가능한 상세 페이지로 제공합니다. 각 페이지가 독립된 질문에 답할 자료를 갖추었는지 확인하고 제목·본문·주소·사이트맵·내부 링크와 갱신 절차를 함께 설계합니다. 지역명과 키워드만 바꾸는 조합 페이지와는 범위가 다릅니다.' },
      { title: '데이터 흐름', type: 'flow', steps: ['수집', '검증·정제', '데이터베이스 저장', '검색·분류', '페이지·서비스 노출', '정기 업데이트'] },
      { title: '저품질 페이지를 만들지 않기 위해', type: 'list', items: ['페이지별 고유 정보 확보', '검색 의도에 맞는 콘텐츠', 'canonical·중복 제거', '내부 링크 클러스터링', '색인 상태 지속 관리'] },
      { title: '일반 업체 홈페이지가 필요하다면', type: 'linknote', text: '대규모 데이터 수집·자동화가 아니라 업종과 서비스 지역을 설명하고 문의를 받는 홈페이지가 목적이라면 제작 범위가 다릅니다.', href: '/seo-website/', linkLabel: '검색 잘되는 홈페이지 제작 범위 확인하기' },
      { title: '먼저 확인하는 것', type: 'list', items: ['수집 대상 사이트의 이용약관·접근 정책', '개인정보 포함 여부', '데이터 갱신 주기', '중복·오류 데이터 처리', '검색엔진 품질 정책'] },
    ],
    caseIds: ['data-crawl', 'pseo-engine', 'gov-search'],
    caseAngles: {
      'data-crawl': '대량 데이터 수집·정제·검색 인프라 사례',
      'pseo-engine': '키워드 매트릭스로 대량 페이지를 자동 생성한 사례',
      'gov-search': '수집 데이터를 검색·탐색으로 노출한 사례',
    },
    pricingIds: ['web-premium', 'app-premium'],
    pricingNote: '데이터·SEO 시스템은 수집 규모·출처·갱신 주기에 따라 범위가 크게 달라져, 상담·진단 후 별도 견적으로 안내드립니다. 위 금액은 다른 개발 패키지의 범위 비교용 기준입니다.',
    formHint: '수집하려는 데이터 · 데이터 출처 · 예상 데이터 수 · 갱신 주기 · 검색 기능 필요 여부 · 자동 생성할 페이지 유형 · 현재 사이트/기술 환경',
    ctaLabel: '데이터 구축 가능 여부 확인하기',
  },
  {
    slug: 'service-renewal', navLabel: '기존 서비스 개선',
    metaTitle: '기존 서비스 오류 수정·리뉴얼·인수 개발 | 름랩 REUMLAB',
    metaDesc: '멈춰 있는 서비스를 다시 운영 가능한 상태로. 기존 소스코드·배포 환경을 먼저 점검한 뒤 오류 수정, 리뉴얼, 기능 추가, 인수 개발 가능 여부를 안내합니다. 름랩.',
    eyebrow: '기존 서비스 개선',
    h1: '기존 서비스 개선·인수 개발<br><span class="hl">멈춰 있는 서비스를 다시 운영 가능한 상태로</span>',
    sub: '기존 소스코드와 배포 환경을 먼저 점검한 뒤 오류 수정, 리뉴얼, 기능 추가 가능 여부를 안내합니다.',
    subline: '자료 점검 · 실행·빌드 확인 · 위험요소 파악 · 범위 제안',
    serviceType: '기타 / 잘 모르겠음',
    audience: ['기존 개발자와 연락이 끊긴 업체', '오류가 많아 출시하지 못하는 서비스', '느리거나 디자인이 오래된 앱·웹', '소스코드는 있지만 구조를 모르는 업체', '다른 업체가 만든 프로젝트를 이어서 개발하려는 고객'],
    features: ['오류 수정', '배포 실패 해결', '로그인·결제 문제', '속도 개선', '모바일 반응형 개선', 'UI 리뉴얼', '기능 추가', '관리자페이지 개선', '기존 프로젝트 인수', '앱스토어 재배포'],
    bespoke: [
      { title: '바로 견적을 확정할 수 없는 이유', type: 'list', items: ['기존 코드 품질', '접근 가능한 계정', '데이터베이스 구조', '사용 중인 외부 서비스', '미완성 범위', '보안 상태'] },
      { title: '진단 절차', type: 'flow', steps: ['자료 확인', '실행·빌드 점검', '구조·위험요소 파악', '수정 가능 범위 제안', '비용·일정 확정'] },
      { title: '제출해 주시면 좋은 자료', type: 'list', items: ['소스코드 또는 저장소 접근 권한', '현재 서비스 주소', '오류 화면', '관리자 계정', '서버·배포 정보', '기존 기획서', '원하는 수정 목록'] },
    ],
    caseIds: [],
    pricingIds: [],
    pricingNote: '기존 서비스는 코드 품질·계정 접근·구조에 따라 작업량이 크게 달라져, 먼저 점검(진단)한 뒤 수정 가능 범위와 비용·일정을 확정해 안내드립니다.',
    formHint: '현재 서비스 주소 · 앱/웹 여부 · 소스코드 보유 여부 · 관리자 권한 보유 여부 · 현재 가장 큰 문제 · 오픈/수정 희망일',
    ctaLabel: '서비스 인수 가능 여부 확인하기',
  },
];

const PURPOSE_ACCEPTANCE = {
  mvp: ['출시 판단에 사용할 검수 자료', '검증할 가설·핵심 사용자·완료 행동을 한 장으로 정리하고 시연용 계정과 테스트 데이터를 준비합니다. 가입→핵심 행동→관리자 확인까지 재현하며, 로그인 실패·중복 제출·결제 실패·권한 없는 조회는 MVP에서도 확인합니다. 데모 완료와 실제 고객의 구매·재방문 검증은 구분하고 후속 기능은 관찰 결과로 결정합니다.'],
  erp: ['엑셀 이전과 마감 검수', '현재 장부의 익명화 표본, 상태 값, 담당자별 권한, 마감 후 수정 규칙을 준비합니다. 동일 거래의 중복 업로드, 누락된 거래처, 부분 수납과 취소를 시험하고 이전 전후 건수·잔액을 대조합니다. 수정 이력과 승인자를 남길 범위, 월말 내보내기·백업 복구 책임도 함께 정합니다.'],
  'ai-automation': ['자동화 전후를 비교하는 기준', '현재 처리 시간·월간 건수와 익명화된 정상·예외 표본을 준비합니다. 사람이 승인해야 하는 발송·결제·외부 등록은 실행 전 멈추며, API 중단·중복 실행·잘못된 추출값을 시험합니다. 초안 생성 시간뿐 아니라 검수·재작업 시간과 건당 외부 비용을 비교하고, 실패 시 재처리 담당자와 수동 업무 복귀 절차를 정합니다.'],
  platform: ['매칭 실패와 정산 검수', '수요자·공급자·운영자별 계정을 나눠 신청 거절, 공급자 미응답, 취소·분쟁, 정산 보류 흐름을 확인합니다. 수수료 적용 시점과 부분 환불 후 잔액을 표본 거래로 대조하며, 관리자가 대신 처리한 이력을 남깁니다. 상대방 개인정보 공개 시점과 탈퇴 후 거래 기록 보관 범위도 계약 전에 정합니다.'],
  'reservation-commerce': ['예약 상태와 결제 상태를 따로 확인', '결제 대기 중 좌석을 얼마 동안 점유할지, 결제는 성공했지만 예약 확정이 지연된 경우 누가 처리할지 정합니다. 동일 시간대 동시 신청, 관리자 수동 예약, 결제 알림 중복 수신, 부분 환불과 취소 후 재고 복원을 시험합니다. 외부 채널은 API 제공 범위와 갱신 지연을 확인하고 통합이 어려우면 수동 확인 경로를 둡니다.'],
  website: ['준비 자료와 홈페이지 인수 기준', '서비스별 사진·가격 포함 범위·사례 공개 권한·문의 담당자를 준비합니다. 모바일 메뉴, 전화·외부 예약 링크와 문의 폼의 실제 접수 성공을 확인합니다. CTA 클릭·폼 시작·서버 접수·상담 완료는 별도 지표로 봅니다. 회원·재고·결제·예약 상태 관리가 필요하면 소개 홈페이지와 업무 시스템의 범위를 나눠 견적을 정합니다.'],
  'data-seo': ['원본 데이터와 페이지별 검수', '출처·이용 권한·갱신 시점·고유 식별자를 가진 표본 데이터를 먼저 확인합니다. 삭제된 원본, 누락 값, 중복 수집, 수집 중단을 처리하고 이전 값으로 복구할 방법을 정합니다. 각 URL의 질문·고유 자료·비교 정보·내부 링크를 개별 확인하며, 기존 공개 페이지의 정보가 부족하면 원문을 보강합니다. 등록·색인·노출·클릭·실제 문의를 나누어 확인합니다.'],
  'service-renewal': ['운영 중단을 줄이는 인수 순서', '저장소·배포·도메인·DB·외부 서비스의 소유자와 접근 가능 범위를 확인하고 비밀값은 공개 문의에 첨부하지 않습니다. 현재 운영본과 복제 검수 환경을 구분해 백업 복구, 로그인·결제·관리자 핵심 흐름을 확인합니다. 데이터 이전과 주소 변경이 있다면 대조 항목·전환 시간·되돌릴 조건을 먼저 정하고 인수 문서에 남깁니다.'],
};
for (const landing of LANDINGS) {
  landing.metaDesc = DESCRIPTION_REPAIRS[`/${landing.slug}/`] ?? landing.metaDesc;
  const [title, text] = PURPOSE_ACCEPTANCE[landing.slug];
  landing.bespoke.push({ title, type: 'note', text });
}

/* ---------------- 히어로 화면(목적별 관련 화면) ---------------- */
const HERO_SHOT = {
  mvp: 'mobile', erp: 'erp', 'ai-automation': 'ai', platform: 'matching',
  'reservation-commerce': 'calendar', website: 'search', 'data-seo': 'data', 'service-renewal': 'erp',
};

/* ---------------- 화면 목업 ---------------- */
function shotHTML(type) {
  const S = {
    erp: '<div class="s-erp"><div class="s-erp__side"><i class="on"></i><i></i><i></i></div><div class="s-erp__main"><div class="s-erp__kpi"><span></span><span></span><span></span></div><div class="s-erp__chart"><b style="height:40%"></b><b style="height:70%"></b><b style="height:52%"></b><b style="height:88%"></b><b style="height:64%"></b></div></div></div>',
    mobile: '<div class="s-mob"><span class="s-mob__bar"></span><div class="s-mob__row"><i></i><em></em></div><div class="s-mob__row"><i></i><em></em></div><div class="s-mob__row"><i></i><em></em></div><div class="s-mob__tab"><b></b><b></b><b></b><b></b></div></div>',
    matching: '<div class="s-match"><div class="s-match__col"><i></i><i></i><i></i></div><div class="s-match__link">⇄</div><div class="s-match__col"><i></i><i></i><i></i></div></div>',
    kanban: '<div class="s-kan"><div class="s-kan__col"><b></b><b></b></div><div class="s-kan__col"><b></b></div><div class="s-kan__col"><b></b><b></b></div></div>',
    saas: '<div class="s-saas"><div class="s-saas__kpi"><span></span><span></span></div><div class="s-saas__chart"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><polyline points="0,32 20,24 40,28 60,14 80,18 100,6" fill="none" stroke="currentColor" stroke-width="2"/></svg></div></div>',
    calendar: '<div class="s-cal"><span class="s-cal__top"></span><div class="s-cal__grid"><s></s><s></s><s class="on"></s><s></s><s></s><s class="on"></s><s></s><s></s><s></s><s></s><s class="on"></s><s></s></div></div>',
    ai: '<div class="s-ai"><span class="s-ai__in"></span><span class="s-ai__arrow">↓</span><div class="s-ai__out"><i></i><i></i><i class="short"></i></div></div>',
    search: '<div class="s-srch"><span class="s-srch__bar"></span><div class="s-srch__bubble"></div><div class="s-srch__res"><i></i><i></i><i></i></div></div>',
    market: '<div class="s-mkt"><span></span><span></span><span></span><span></span><span></span><span></span></div>',
    doc: '<div class="s-doc"><span class="s-doc__h"></span><i></i><i></i><i class="short"></i><span class="s-doc__pdf">PDF</span></div>',
    data: '<div class="s-data"><span class="s-data__h"></span><i></i><i></i><i></i><i></i></div>',
  };
  return S[type] || S.erp;
}

/* ---------------- 공통 조각 ---------------- */
const TRACKING_HEAD = `<script>
window.dataLayer=window.dataLayer||[];
(function(f){if(f.fbq)return;var n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};f._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];})(window);
(function(w,d){var loaded=false;function load(){if(loaded)return;loaded=true;w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});var g=d.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtm.js?id=GTM-WHLMP8ZD';d.head.appendChild(g);var m=d.createElement('script');m.async=true;m.src='https://connect.facebook.net/en_US/fbevents.js';d.head.appendChild(m);w.fbq('init','1019901144020877');w.fbq('track','PageView');}function schedule(){w.setTimeout(function(){if('requestIdleCallback'in w)w.requestIdleCallback(load,{timeout:2000});else load();},8000);}if(d.readyState==='complete')schedule();else w.addEventListener('load',schedule,{once:true});['pointerdown','keydown','touchstart'].forEach(function(e){w.addEventListener(e,load,{once:true,passive:true});});})(window,document);
</script>`;

const PIXEL = `<noscript><img height="1" width="1" loading="lazy" decoding="async" style="display:none" src="https://www.facebook.com/tr?id=1019901144020877&ev=PageView&noscript=1" alt=""/></noscript>`;

const KAKAO_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.477 3 2 6.463 2 10.735c0 2.762 1.84 5.185 4.607 6.55-.152.53-.98 3.4-1.012 3.625 0 0-.02.166.088.23.107.063.234.014.234.014.316-.044 3.67-2.4 4.25-2.812.59.087 1.2.132 1.833.132 5.523 0 10-3.463 10-7.735S17.523 3 12 3z"/></svg>';

function header(activeSlug) {
  const items = PURPOSES.map((p) => `          <a role="menuitem" href="/${p.slug}/"><b>${esc(p.label)}</b><span>${esc(p.short)}</span></a>`).join('\n');
  const macc = PURPOSES.map((p) => `      <a href="/${p.slug}/">${esc(p.label)}</a>`).join('\n');
  return `<header class="header" id="top">
  <div class="wrap header__inner">
    <a class="logo" href="/" aria-label="REUMLAB 홈"><img class="rl-brand" src="/assets/brand/logo-stacked.svg" alt="REUMLAB · 름랩" width="128" height="34" /></a>
    <nav class="nav" aria-label="주요 메뉴">
      <div class="nav-dd">
        <button class="nav-dd__btn" type="button" aria-expanded="false" aria-haspopup="true">서비스 <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="nav-dd__menu" role="menu">
${items}
        </div>
      </div>
      <a href="/#portfolio">포트폴리오</a>
      <a href="#pricing">가격</a>
      <a href="#process">진행 방식</a>
      <a href="#faq">FAQ</a>
      <a href="/en/" hreflang="en" lang="en">English</a>
    </nav>
    <div class="header__cta">
      <a class="btn btn--ghost" href="tel:0312160905" data-cta="call" data-cta-loc="header">031-216-0905</a>
      <a class="btn btn--primary" href="#contact" data-cta="apply" data-cta-loc="header">프로젝트 상담하기</a>
    </div>
    <button class="burger" id="burger" aria-label="메뉴 열기" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
</header>
<div class="mobile-nav" id="mobileNav">
  <div class="mnav-acc">
    <button class="mnav-acc__btn" type="button" aria-expanded="false">서비스 <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <div class="mnav-acc__panel">
${macc}
    </div>
  </div>
  <a href="/#portfolio">포트폴리오</a>
  <a href="#pricing">가격</a>
  <a href="#process">진행 방식</a>
  <a href="#faq">FAQ</a>
  <a href="/en/" hreflang="en" lang="en">English</a>
  <a class="btn btn--kakao btn--block" href="https://pf.kakao.com/_xkxjQxgn" target="_blank" rel="noopener noreferrer" data-cta="kakao" data-cta-loc="mobile-nav" style="margin-top:14px;">${KAKAO_SVG}카카오톡 상담</a>
  <a class="btn btn--primary btn--block" href="#contact">프로젝트 상담하기</a>
</div>`;
}

function crossNav(activeSlug) {
  const links = PURPOSES.filter((p) => p.slug !== activeSlug).map((p) => `<a href="/${p.slug}/">${esc(p.label)}</a>`).join('<span aria-hidden="true">·</span>');
  return `<div class="lx-cross"><span>다른 제작 유형 보기</span><nav aria-label="다른 제작 유형">${links}</nav></div>`;
}

function casesSection(caseIds, angles = {}, publicCase) {
  if (!caseIds || !caseIds.length) return '';
  const cards = caseIds.map((id) => {
    const p = PROJECTS[id];
    if (!p) return '';
    const angle = angles[id];
    const angleLine = angle ? `<p class="lx-case__angle"><span>이 목적에서</span>${esc(angle)}</p>` : '';
    return `      <article class="lx-case">
        <div class="lx-case__shot shot" aria-hidden="true">${shotHTML(p.shot)}</div>
        <div class="lx-case__body">
          <span class="pf-chip">${esc(p.chip)}</span>
          <h3>${esc(p.title)}</h3>
          ${angleLine}
          <p class="lx-case__lbl">문제</p><p class="lx-case__t">${esc(p.problem)}</p>
          <p class="lx-case__lbl">구현</p><p class="lx-case__t">${esc(p.build)}</p>
          <p class="lx-case__scope"><b>담당 범위</b> ${esc(p.scope)}</p>
          <p class="lx-case__more"><a href="/portfolio/${esc(id)}/">이 사례 자세히 보기 →</a></p>
        </div>
      </article>`;
  }).join('\n');
  const publicCard = publicCase ? `      <article class="lx-case">
        <div class="lx-case__body">
          <span class="pf-chip">공개 운영 사례</span>
          <h3>${esc(publicCase.title)}</h3>
          <p class="lx-case__t">${esc(publicCase.detail)}</p>
          <p class="lx-case__more"><a href="${esc(publicCase.siteUrl)}">우트스튜디오 공식 사이트 →</a></p>
          <p class="lx-case__more"><a href="${esc(publicCase.consultationUrl)}">예약·이용 AI 상담 화면 →</a></p>
        </div>
      </article>
` : '';
  const title = publicCase ? 'AI 업무 자동화 적용 사례' : '이 목적과 관련된 익명 사례';
  const intro = publicCase
    ? '공개 서비스의 상담 화면과 익명 고객 프로젝트의 구현 범위를 확인할 수 있습니다.'
    : '고객사 요청에 따라 프로젝트명·URL·화면 속 개인정보는 비공개 처리했습니다.';
  return `<section class="section section--soft" id="cases">
  <div class="wrap">
    <div class="sec-head center reveal"><span class="eyebrow">CASES</span><h2 class="sec-title">${title}</h2><p class="sec-sub">${intro}</p></div>
    <div class="lx-cases">
${publicCard}${cards}
    </div>
    <p class="lx-cases__all"><a href="/portfolio/">개발 사례 15건 전체 보기 →</a></p>
  </div>
</section>`;
}

function bespokeSection(b) {
  let inner = '';
  if (b.type === 'list') inner = `<ul class="lx-list">${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  else if (b.type === 'chips') inner = `<div class="lx-chips">${b.items.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
  else if (b.type === 'note') inner = `<div class="lx-note"><span class="lx-note__i" aria-hidden="true">!</span><p>${esc(b.text)}</p></div>`;
  // linknote — note 와 같은 모양이되 문장 끝에 실제 내부링크를 붙인다.
  // 앵커 텍스트는 링크 대상의 주제를 그대로 쓴다("자세히 보기" 같은 앵커를 쓰지 않는다).
  else if (b.type === 'linknote') inner = `<div class="lx-note"><span class="lx-note__i" aria-hidden="true">!</span><p>${esc(b.text)} <a href="${esc(b.href)}">${esc(b.linkLabel)}</a></p></div>`;
  else if (b.type === 'flow') inner = `<div class="lx-flow">${b.steps.map((s, i) => `<span class="lx-flow__s">${esc(s)}</span>${i < b.steps.length - 1 ? '<span class="lx-flow__a" aria-hidden="true">→</span>' : ''}`).join('')}</div>`;
  else if (b.type === 'flow2') inner = `<div class="lx-flow2"><div class="lx-flow2__b"><span class="lx-flow2__lbl">기존</span>${esc(b.before)}</div><div class="lx-flow2__arrow" aria-hidden="true">↓</div><div class="lx-flow">${b.after.map((s, i) => `<span class="lx-flow__s">${esc(s)}</span>${i < b.after.length - 1 ? '<span class="lx-flow__a" aria-hidden="true">→</span>' : ''}`).join('')}</div></div>`;
  else if (b.type === 'scope') inner = `<div class="lx-scope">${b.rows.map((r) => `<div class="lx-scope__row"><span class="lx-scope__k">${esc(r[0])}</span><span class="lx-scope__v">${esc(r[1])}</span></div>`).join('')}</div>`;
  else if (b.type === 'compare') inner = `<div class="lx-compare"><div class="lx-compare__col lx-compare__col--x"><span class="lx-compare__h">현재</span>${b.left.map((x) => `<p><i aria-hidden="true">✕</i>${esc(x)}</p>`).join('')}</div><div class="lx-compare__col lx-compare__col--v"><span class="lx-compare__h">개선 후</span>${b.right.map((x) => `<p><i aria-hidden="true">✓</i>${esc(x)}</p>`).join('')}</div></div>`;
  else if (b.type === 'roles') inner = `<div class="lx-roles">${b.items.map((r) => `<div class="lx-role"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}</div>`;
  else if (b.type === 'cards3') inner = `<div class="lx-cards3">${b.items.map((c) => `<div class="lx-card3"><b>${esc(c[0])}</b><p>${esc(c[1])}</p></div>`).join('')}</div>`;
  return `<div class="lx-bespoke reveal"><h3 class="lx-bespoke__t">${esc(b.title)}</h3>${inner}</div>`;
}

function pricingSection(ids, note) {
  const cards = (ids || []).map((id) => {
    const p = PRICING[id];
    if (!p) return '';
    const incl = p.incl.map((x) => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12l4 4L19 6" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(x)}</li>`).join('');
    return `        <div class="price-card${p.featured ? ' featured' : ''}">
          <div class="price-card__label"><span class="price-name">${esc(p.name)}</span>${p.featured ? '<span class="pill badge-rec">추천</span>' : ''}</div>
          <div class="price-tag-label">${esc(p.tag)}</div>
          <div class="price-amount">${esc(p.price)}<small> 원</small></div>
          <span class="price-term"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>${esc(p.term)} · VAT 포함</span>
          <ul class="price-incl">${incl}</ul>
          <p class="price-note">${esc(p.note)}</p>
          <a class="btn ${p.featured ? 'btn--primary' : 'btn--ghost'} btn--block" href="#contact" data-cta="apply" data-cta-loc="pricing" data-plan="${esc(p.name)}">${esc(p.name)} 상담하기</a>
        </div>`;
  }).join('\n');
  const grid = cards ? `<div class="price-grid--4" style="margin-top:8px;">\n${cards}\n      </div>` : '';
  const noteBlock = note ? `<div class="price-policy reveal" style="margin-top:${cards ? '26px' : '0'};"><div class="price-policy__ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9c1.54 0 2.99.39 4.26 1.07"/></svg></div><div class="price-policy__txt"><b>범위에 따라 견적이 달라집니다.</b>${esc(note)}</div></div>` : '';
  const policy = cards ? `<div class="price-policy reveal" style="margin-top:24px;"><div class="price-policy__ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9c1.54 0 2.99.39 4.26 1.07"/></svg></div><div class="price-policy__txt"><b>계약서에 확정된 개발 범위는 추가 비용 없이 진행합니다.</b>범위 밖의 신규 기능·외부 서비스 실비는 진행 전 비용과 일정을 먼저 안내합니다.</div></div>` : '';
  return `<section class="section section--soft" id="pricing">
  <div class="wrap">
    <div class="sec-head center reveal"><span class="eyebrow">PRICING</span><h2 class="sec-title">이 목적에 맞는 가격</h2><p class="sec-sub">VAT 포함 정액 기준입니다. 전체 가격은 <a href="/#pricing" style="color:var(--accent-d);font-weight:700;">메인 가격표</a>에서 확인하실 수 있습니다.</p></div>
    ${grid}
    ${noteBlock || policy}
  </div>
</section>`;
}

const PROCESS = `<section class="section" id="process">
  <div class="wrap">
    <div class="sec-head reveal"><span class="eyebrow">PROCESS</span><h2 class="sec-title">맡기면 어떻게 진행되는지</h2></div>
    <ol class="lx-proc">
      <li><b>01</b><h3>문의 및 가능 여부 검토</h3><p>핵심 기능·일정·예산을 받고 구현 가능 여부, 권장 범위, 예상 비용 구간을 안내합니다.</p></li>
      <li><b>02</b><h3>범위 확정</h3><p>포함 기능과 제외 범위를 나눠 확정하고, 화면 구조·일정·결제 단계를 제공합니다.</p></li>
      <li><b>03</b><h3>화면·기능 제작</h3><p>확인 가능한 테스트 화면과 진행 내역을 공유하며 방향을 맞춥니다.</p></li>
      <li><b>04</b><h3>통합 테스트</h3><p>핵심 흐름·모바일 반응형·권한·오류를 QA 체크리스트로 점검합니다.</p></li>
      <li><b>05</b><h3>배포 및 인수인계</h3><p>운영 서비스·소스코드·주요 계정과 운영 가이드·수정 방법을 전달합니다.</p></li>
    </ol>
  </div>
</section>`;

const HANDOVER = `<section class="section">
  <div class="wrap">
    <div class="sec-head reveal"><span class="eyebrow">HANDOVER</span><h2 class="sec-title">완성된 서비스뿐 아니라,<br class="br-pc">직접 운영할 수 있는 권한까지 전달합니다.</h2><p class="sec-sub">외주사에 종속되지 않도록 결과물과 함께 아래 항목을 정리해 이관합니다.</p></div>
    <ul class="hlist reveal">
      <li><span class="hlist__ck" aria-hidden="true">✓</span>최종 소스코드</li>
      <li><span class="hlist__ck" aria-hidden="true">✓</span>배포 환경·프로젝트 권한</li>
      <li><span class="hlist__ck" aria-hidden="true">✓</span>데이터베이스 권한</li>
      <li><span class="hlist__ck" aria-hidden="true">✓</span>도메인 연결 정보</li>
      <li><span class="hlist__ck" aria-hidden="true">✓</span>관리자 계정</li>
      <li><span class="hlist__ck" aria-hidden="true">✓</span>주요 환경변수 목록</li>
      <li><span class="hlist__ck" aria-hidden="true">✓</span>운영·수정 가이드</li>
      <li><span class="hlist__ck" aria-hidden="true">✓</span>기본 장애 대응 방법</li>
      <li><span class="hlist__ck" aria-hidden="true">✓</span>계약 범위 운영 교육</li>
    </ul>
  </div>
</section>`;

function faqsFor(land) {
  return FAQ_BY_SLUG[land.slug] || FAQ_FALLBACK;
}

function faqSection(land) {
  const items = faqsFor(land).map((f) => `      <div class="faq-item"><button class="faq-q"><span class="qm">Q</span>${esc(f.q)}<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="faq-a"><div class="faq-a__in">${esc(f.a)}</div></div></div>`).join('\n');
  return `<section class="section section--soft" id="faq">
  <div class="wrap">
    <div class="sec-head center reveal"><span class="eyebrow">FAQ</span><h2 class="sec-title">자주 묻는 질문</h2></div>
    <div class="faq reveal">
${items}
    </div>
  </div>
</section>`;
}

function contactSection(land) {
  return `<section class="section" id="contact">
  <div class="wrap">
    <div class="final">
      <div class="final__intro reveal">
        <span class="eyebrow">START</span>
        <h2 class="sec-title">${esc(land.navLabel)} 프로젝트,<br class="br-pc">가능한 범위부터 정리해드립니다.</h2>
        <p class="sec-sub">완성된 기획서가 없어도 괜찮습니다. 필요한 내용만 적어주시면 검토 후 가능한 범위와 예상 비용을 먼저 안내드립니다.</p>
        <ul class="final__trust">
          <li><span aria-hidden="true">✓</span>문의만으로 계약이 진행되지 않습니다</li>
          <li><span aria-hidden="true">✓</span>범위와 비용을 확인한 뒤 결정할 수 있습니다</li>
          <li><span aria-hidden="true">✓</span>전달한 내용은 견적 검토 목적으로만 사용합니다</li>
        </ul>
        <p class="final__alt">전화·카카오가 편하시면 — <a href="tel:0312160905" data-cta="call" data-cta-loc="final-intro">031-216-0905</a> · <a href="mailto:ceo@eternalsix.com" data-cta="email" data-cta-loc="final-intro">ceo@eternalsix.com</a> · <a href="https://pf.kakao.com/_xkxjQxgn" target="_blank" rel="noopener noreferrer" data-cta="kakao" data-cta-loc="final-intro">카카오톡 채널</a></p>
      </div>
      <div class="final__form reveal d1">
        <div class="af-card">
          <div class="af-head"><span class="af-badge"><span class="dot"></span>프로젝트 검토 요청</span><h3 class="af-title">필요한 내용만 적어주세요</h3><p class="af-desc">${esc(land.navLabel)} 기준으로 검토해 안내드립니다.</p></div>
          <form class="af-form" name="main-apply" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" data-reum-apply>
            <input type="hidden" name="form-name" value="main-apply" />
            <p class="af-hp" aria-hidden="true"><label>이 칸은 비워두세요 <input name="bot-field" tabindex="-1" autocomplete="off" /></label></p>
            <input type="hidden" name="유입_랜딩" value="/${esc(land.slug)}/" data-ctx="firstLanding" />
            <input type="hidden" name="utm_source" data-utm="utm_source" /><input type="hidden" name="utm_medium" data-utm="utm_medium" /><input type="hidden" name="utm_campaign" data-utm="utm_campaign" /><input type="hidden" name="utm_content" data-utm="utm_content" /><input type="hidden" name="utm_term" data-utm="utm_term" /><input type="hidden" name="fbclid" data-utm="fbclid" />
            <input type="hidden" name="유입_경로" data-ctx="path" />
            <input type="hidden" name="페이지_유형" data-ctx="pageType" />
            <input type="hidden" name="관심_서비스축" data-ctx="service" />
            <input type="hidden" name="유입_출처" data-ctx="referrer" />
            <input type="hidden" name="최초_유입_페이지" data-ctx="firstLanding" />
            <input type="hidden" name="유입_채널" data-ctx="leadSource" />
            <input type="hidden" name="참고서비스" value="" />
            <div class="af-row">
              <div class="af-field"><label class="af-label" for="af-name">이름 또는 업체명 <span class="af-req">*</span></label><input id="af-name" class="af-input" name="이름" type="text" placeholder="예: 홍길동 / 름랩" required autocomplete="name" /></div>
              <div class="af-field"><label class="af-label" for="af-phone">연락처 <span class="af-req">*</span></label><input id="af-phone" class="af-input" name="휴대폰번호" type="tel" inputmode="numeric" placeholder="010-1234-5678" required autocomplete="tel" /></div>
            </div>
            <div class="af-row">
              <div class="af-field"><label class="af-label" for="af-email">이메일</label><input id="af-email" class="af-input" name="이메일" type="email" placeholder="name@example.com" autocomplete="email" /></div>
              <div class="af-field"><label class="af-label" for="af-type">서비스 유형</label>
                <select id="af-type" class="af-input af-select" name="서비스유형">
                  <option value="웹 MVP / 홈페이지"${land.serviceType === '웹 MVP / 홈페이지' ? ' selected' : ''}>웹 MVP / 홈페이지</option>
                  <option value="모바일 앱 (Flutter)"${land.serviceType === '모바일 앱 (Flutter)' ? ' selected' : ''}>모바일 앱 (Flutter)</option>
                  <option value="운영관리 ERP·SaaS"${land.serviceType === '운영관리 ERP·SaaS' ? ' selected' : ''}>운영관리 ERP·SaaS</option>
                  <option value="AI 기능·업무 자동화"${land.serviceType === 'AI 기능·업무 자동화' ? ' selected' : ''}>AI 기능·업무 자동화</option>
                  <option value="데이터·SEO 시스템"${land.serviceType === '데이터·SEO 시스템' ? ' selected' : ''}>데이터·SEO 시스템</option>
                  <option value="기타 / 잘 모르겠음"${land.serviceType === '기타 / 잘 모르겠음' ? ' selected' : ''}>기타 / 잘 모르겠음</option>
                </select>
              </div>
            </div>
            <div class="af-field"><label class="af-label" for="af-features">핵심 내용</label><textarea id="af-features" class="af-input af-textarea" name="핵심기능" rows="3" placeholder="참고: ${esc(land.formHint)}"></textarea></div>
            <div class="af-row">
              <div class="af-field"><label class="af-label" for="af-budget">예상 예산</label><select id="af-budget" class="af-input af-select" name="예상예산"><option value="" selected>선택해 주세요</option><option>100만 원 이하</option><option>100만 ~ 300만 원</option><option>300만 ~ 500만 원</option><option>500만 ~ 1,000만 원</option><option>1,000만 원 이상</option><option>아직 미정</option></select></div>
              <div class="af-field"><label class="af-label" for="af-timeline">원하는 일정</label><select id="af-timeline" class="af-input af-select" name="희망일정"><option value="" selected>선택해 주세요</option><option>최대한 빠르게</option><option>1개월 내</option><option>1 ~ 3개월</option><option>3개월 이상</option><option>미정</option></select></div>
            </div>
            <label class="af-check"><input type="checkbox" name="개인정보동의" value="동의" required /><span>(필수) <a href="/privacy/" target="_blank" rel="noopener">개인정보 수집·이용</a>에 동의합니다. 전달한 내용은 견적 검토 목적으로만 사용합니다.</span></label>
            <p class="af-error" role="alert" hidden>전송에 실패했어요. 잠시 후 다시 시도하거나 031-216-0905으로 연락 주세요.</p>
            <button type="submit" class="btn btn--primary btn--block af-submit">${esc(land.ctaLabel)}</button>
            <div class="af-or"><span>전화가 부담되면</span></div>
            <a class="btn btn--kakao btn--block af-kakao" href="https://pf.kakao.com/_xkxjQxgn" target="_blank" rel="noopener noreferrer" data-cta="kakao" data-cta-loc="final-form">${KAKAO_SVG}카카오톡으로 먼저 물어보기</a>
          </form>
          <div class="af-done" role="status" aria-live="polite" hidden><div class="af-done-ico" aria-hidden="true">✓</div><h3>검토 요청이 접수됐어요!</h3><p>영업일 기준 1~2일 내에 남겨 주신 연락처로 안내드릴게요.<br />급하시면 <a href="tel:0312160905">031-216-0905</a>으로 전화 주세요.</p></div>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

const FOOTER = `<footer class="footer">
  <div class="wrap">
    <div class="footer__grid">
      <div>
        <a class="logo" href="/"><img class="rl-brand rl-brand-inverse" src="/assets/brand/logo-stacked-white.svg" alt="REUMLAB · 름랩" width="128" height="34" /></a>
        <p class="footer__tag">앱·웹·AI 개발 스튜디오 · 소스코드·운영 권한 이관 · 콘텐츠 수정 운영 교육</p>
        <p class="footer__local">화성 동탄(동탄첨단산업단지)에 위치한 앱·웹·AI 개발 스튜디오입니다. 경기 남부 전역과 전국 어디서든 의뢰하실 수 있습니다.</p>
        <nav class="footer__links" aria-label="제작 목적" style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px 16px;font-size:13px;">
${PURPOSES.map((p) => `          <a href="/${p.slug}/">${esc(p.label)}</a>`).join('\n')}
          <a href="/payment-integration/">결제·PG 연동 (토스페이먼츠 협력사)</a>
          <a href="/portfolio/">개발 사례</a>
          <a href="/">메인 허브</a>
        </nav>
      </div>
      <div>
        <h4>사업자 정보</h4>
        <ul class="footer__info"><li><span>상호</span>${esc(contact.legalName)}</li><li><span>대표자</span>성아름</li><li><span>사업자등록번호</span>303-28-65658</li><li><span>주소</span>${esc(contact.address)}</li><li><span>상담시간</span>${esc(contact.hours)}</li></ul>
      </div>
      <div>
        <h4>상담 · 문의</h4>
        <ul class="footer__info"><li><span>전화</span><a href="tel:${contact.phone.replace(/\D/g, '')}" data-cta="call" data-cta-loc="footer">${esc(contact.phone)}</a></li>
          <li><span>휴대전화</span><a href="tel:${contact.mobile.replace(/\D/g, '')}">${esc(contact.mobile)}</a></li><li><span>이메일</span><a href="mailto:ceo@eternalsix.com" data-cta="email" data-cta-loc="footer">ceo@eternalsix.com</a></li></ul>
        <a class="btn btn--primary" href="#contact" data-cta="apply" data-cta-loc="footer" style="margin-top:18px;min-height:46px;">프로젝트 상담하기</a>
      </div>
    </div>
    <div class="footer__bottom"><span>© 2026 이터널식스. All rights reserved.</span><nav aria-label="법적 고지" style="display:flex;flex-wrap:wrap;gap:4px 14px;"><a href="/privacy/">개인정보처리방침</a><a href="/terms/">이용약관</a><a href="/refund/">환불정책</a></nav></div>
  </div>
</footer>
<div class="mcta" id="mcta" role="navigation" aria-label="빠른 상담 바로가기">
  <a class="mcta__btn mcta__btn--kakao" href="https://pf.kakao.com/_xkxjQxgn" target="_blank" rel="noopener noreferrer" data-cta="kakao" data-cta-loc="sticky-bar">${KAKAO_SVG}<span>카톡 상담</span></a>
  <a class="mcta__btn mcta__btn--call" href="tel:0312160905" data-cta="call" data-cta-loc="sticky-bar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg><span>전화</span></a>
  <a class="mcta__btn mcta__btn--apply" href="#contact" data-cta="apply" data-cta-loc="sticky-bar"><span>프로젝트 상담하기</span></a>
</div>
<script src="/script.js"></script>`;

/**
 * 사이트 전역 엔티티 — WebSite / Organization / ProfessionalService.
 *
 * ⚠️ 단일 출처는 `lib/schema.ts` 다. 이 파일은 Next 번들 밖(순수 node)이라 TS 를 import 할 수
 * 없어 같은 값을 손으로 맞춰 둔다. lib/schema.ts 의 @id·값을 바꾸면 여기와 index.html 도
 * 함께 고칠 것. (@id 가 어긋나면 홈·하위 페이지의 엔티티가 서로 다른 것으로 읽힌다.)
 *
 * 사업장은 동탄 한 곳뿐이다. 목적별 랜딩마다 별도 사업체를 만들지 않고,
 * 아래 #business 하나를 Service.provider 가 참조한다.
 */
const SCHEMA_ID = {
  website: `${DOMAIN}/#website`,
  organization: `${DOMAIN}/#organization`,
  business: `${DOMAIN}/#business`,
};
const SAME_AS = [
  'https://naver.me/FORRCoFc',
  'https://blog.naver.com/reumlab',
  'https://www.instagram.com/reumlab/',
  'https://pf.kakao.com/_xkxjQxgn',
  'https://maps.app.goo.gl/rkKTdHCvhSyYrEkq8',
];
const POSTAL_ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: '동탄첨단산업1로 58, 307호',
  addressLocality: '화성시 동탄구',
  addressRegion: '경기도',
  postalCode: '18469',
  addressCountry: 'KR',
};
/** lib/seo.ts SITE.description 과 같은 문장 — 사업 설명 단일 출처(수동 동기화) */
const BUSINESS_DESC =
  '름랩(REUMLAB)은 경기 화성 동탄에 있는 소프트웨어 개발 스튜디오입니다. Flutter 앱, Next.js 웹사이트·랜딩페이지, MVP, 관리자 페이지·ERP 같은 업무 시스템, AI 챗봇·업무 자동화를 기획부터 개발·배포까지 구축하고, 완성 후 소스코드와 운영 권한을 고객에게 이관합니다. VAT 포함 정액으로 가격과 기간을 먼저 공개하며, 화성 동탄에 소재하며 수원을 포함한 전국 프로젝트를 비대면으로 진행합니다. 토스페이먼츠 협력사로서 결제(PG) 가입부터 연동·테스트까지 함께 진행하고, 출시 후 마케팅은 같은 사업자의 현랩(HYUNLAB)과 이어져 개발부터 결제·마케팅까지 한 곳에서 맡길 수 있습니다.';

const SITE_ENTITY_NODES = [
  {
    '@type': 'WebSite',
    '@id': SCHEMA_ID.website,
    url: DOMAIN + '/',
    name: '름랩',
    alternateName: 'REUMLAB',
    inLanguage: 'ko-KR',
    publisher: { '@id': SCHEMA_ID.organization },
  },
  {
    '@type': 'Organization',
    '@id': SCHEMA_ID.organization,
    name: '름랩',
    alternateName: 'REUMLAB',
    url: DOMAIN + '/',
    // 로고는 정사각 아이콘, 공유 카드 이미지(og:image)는 별도 — 용도가 다르다
    logo: `${DOMAIN}/icon-512.png`,
    description: BUSINESS_DESC,
    email: 'ceo@eternalsix.com',
    telephone: '031-216-0905',
    address: POSTAL_ADDRESS,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: '031-216-0905',
      email: 'ceo@eternalsix.com',
      areaServed: 'KR',
      availableLanguage: ['Korean'],
    },
    identifier: { '@type': 'PropertyValue', name: '사업자등록번호', value: '303-28-65658' },
    sameAs: SAME_AS,
    // lib/schema.ts organizationNode().knowsAbout 와 같은 목록 — 함께 고칠 것.
    knowsAbout: [
      '앱 개발',
      'Flutter 앱 개발',
      'iOS·Android 크로스플랫폼 앱 개발',
      'MVP 개발',
      '웹사이트 제작',
      '홈페이지 제작',
      '랜딩페이지 제작',
      'Next.js 웹 개발',
      '관리자 페이지 개발',
      'ERP·업무 시스템 개발',
      '결제·PG 연동 개발',
      '토스페이먼츠 결제 연동',
      '예약·중개·O2O 플랫폼 개발',
      'AI 챗봇 개발',
      'AI 업무 자동화',
      '사내 AI·RAG 구축',
      'AI 음성 상담 개발',
      '앱·웹 유지보수',
      '소스코드 이관',
    ],
  },
  {
    // 타입 근거는 lib/schema.ts businessNode() 주석 참고(ProfessionalService deprecated → LocalBusiness).
    '@type': 'LocalBusiness',
    '@id': SCHEMA_ID.business,
    name: '름랩',
    alternateName: 'REUMLAB',
    url: DOMAIN + '/',
    image: `${DOMAIN}/og-image.jpg`,
    description: BUSINESS_DESC,
    telephone: '031-216-0905',
    email: 'ceo@eternalsix.com',
    address: POSTAL_ADDRESS,
    areaServed: { '@type': 'Country', name: '대한민국' },
    priceRange: '₩₩',
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '10:00',
      closes: '18:00',
    },
    parentOrganization: { '@id': SCHEMA_ID.organization },
    sameAs: SAME_AS,
  },
];

/** JSON-LD 안전 직렬화 — 값에 `</script>` 가 섞여 script 가 조기 종료되는 것을 막는다 */
function ldJson(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** H1 첫 줄(서비스명)만 뽑아 낸다 — 화면 H1 과 Service.name 을 한 출처로 묶기 위해 */
function h1Lead(land) {
  return String(land.h1)
    .split(/<br\s*\/?>/i)[0]
    .replace(/<[^>]+>/g, '')
    .trim();
}

function jsonLd(land) {
  const url = `${DOMAIN}/${land.slug}/`;
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      ...SITE_ENTITY_NODES,
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        // Service.name 은 H1 첫 줄에서 파생한다. 예전에는 navLabel+'개발' 로 따로 만들어
        // H1 을 고칠 때 스키마만 옛 문구로 남았다("플랫폼·매칭 개발" vs "플랫폼·매칭 서비스 개발").
        name: h1Lead(land),
        serviceType: land.navLabel,
        url,
        description: land.metaDesc,
        provider: { '@id': SCHEMA_ID.business },
        areaServed: { '@type': 'Country', name: '대한민국' },
      },
      { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: DOMAIN + '/' },
        { '@type': 'ListItem', position: 2, name: land.navLabel, item: url },
      ] },
      { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faqsFor(land).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };
  return `<script type="application/ld+json">\n${ldJson(graph)}\n</script>`;
}

/**
 * 거점 지역 링크 블록.
 *
 * /mvp/ 는 Next 라우트(app/[slug])가 만든 페이지를 이 생성기가 덮어쓴다. 그런데 Next 쪽
 * SeoServicePage 에는 거점 지역(동탄·화성·수원) 링크가 있었고 이 랜딩에는 없어서,
 * 덮어쓰는 순간 "서비스 허브 → 지역 페이지" 역방향 내부링크가 /mvp/ 에서만 끊겼다.
 * (실측: 다른 4개 서비스 허브는 3개씩, /mvp/ 만 0개)
 * → 지역 페이지가 존재하는 슬러그에만 같은 링크 블록을 렌더해 링크 구조를 맞춘다.
 */
const REGION_SERVICE_SLUGS = new Set(['mvp']);
const BASE_REGIONS = [
  { slug: 'dongtan', ko: '동탄' },
  { slug: 'hwaseong', ko: '화성' },
  { slug: 'suwon', ko: '수원' },
  // lib/pseo.ts INDEXED_REGION_SLUGS 와 같은 집합 (Next 번들 밖이라 손으로 맞춘다)
  { slug: 'seongnam', ko: '성남' },
  { slug: 'bundang', ko: '분당' },
];
/**
 * /website/ 랜딩이 연결하는 하위 업종 페이지(예전 Next 서비스 허브가 하던 역할 — 그 허브는 2026-10 에 지웠다).
 * lib/pseo.ts 의 SERVICES[].industryLinks 와 같은 역할 — 이 파일은 Next 번들 밖이라
 * import 할 수 없어 같은 URL 을 손으로 맞춘다. (실재 여부는 빌드 후 검증 스크립트가 확인)
 */
const WEBSITE_INDUSTRIES = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'content', 'website-industries.json'), 'utf8'),
);
const AUTOMATION_DOMAINS = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'content', 'automation-domains.json'), 'utf8'),
);
const FEATURED_WEBSITE_SLUGS = [
  'kape', 'sigdang', 'pensyeon', 'syopingmol', 'jejoeob', 'geonseolhoesa', 'budongsan',
  'beobmubeobin', 'semusa', 'jadongcha-jeongbiso', 'wedinghol', 'cheongsoeobche', 'it-company', 'gieob',
  'kwigseobiseu', 'banchangage',
];
const featuredWebsiteSet = new Set(FEATURED_WEBSITE_SLUGS);
const websiteLinks = WEBSITE_INDUSTRIES.map((industry) => ({
  href: `/website/${industry.slug}/`,
  label: `${industry.ko} 홈페이지 제작`,
}));

const INDUSTRY_LINKS = {
  website: {
    items: websiteLinks.filter((item) => featuredWebsiteSet.has(item.href.split('/')[2])),
    moreItems: websiteLinks.filter((item) => !featuredWebsiteSet.has(item.href.split('/')[2])),
  },
  mvp: {
    index: { href: '/cost/', label: '업종별 개발 비용 전체 보기' },
    items: [
      { href: '/cost/hospital/', label: '병원 앱 개발 비용' },
      { href: '/cost/fitness/', label: '피트니스 앱 개발 비용' },
      { href: '/cost/academy/', label: '학원 앱 개발 비용' },
      { href: '/cost/shopping/', label: '쇼핑몰 앱 개발 비용' },
    ],
  },
};

/**
 * 서비스 허브 → 정보성 가이드 (§44).
 *
 * 매핑과 라벨은 lib/content-cluster.ts 가 단일 출처다. TS 를 여기서 import 할 수 없어
 * scripts/extract-content-cluster.mjs 가 content/content-cluster.json 으로 내려 준다.
 * 매핑이 없는 랜딩은 빈 문자열 → 관련 없는 가이드가 붙지 않는다.
 */
const CLUSTER = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'content', 'content-cluster.json'), 'utf8'),
);

function guideLinks(land) {
  const links = CLUSTER[`/${land.slug}/`];
  if (!links || !links.length) return '';
  return `<section class="section"><div class="wrap">
    <div class="sec-head"><span class="eyebrow">GUIDES</span><h2 class="sec-title">문의 전에 확인하면 좋은 가이드</h2><p class="sec-sub">비용과 기간이 어떻게 정해지는지, 진행이 어떤 순서로 이뤄지는지 먼저 보시면 상담에서 범위를 훨씬 빨리 좁힐 수 있습니다.</p></div>
    <ul class="lx-feat-grid">
${links.map((l) => `        <li><a href="${l.href}">${esc(l.label)}</a></li>`).join('\n')}
    </ul>
    <p style="margin-top:14px"><a href="/guide/">개발 가이드 전체 보기 →</a></p>
  </div></section>`;
}

/**
 * 70개 업무자동화 연구 분야 디렉터리.
 * 공개 품질 게이트를 통과한 항목만 링크하고, 나머지는 URL 없이 상담 가능 분야로 표시한다.
 * 전체 목록은 서버 HTML에 있어 JS가 꺼져도 읽을 수 있고, 검색·필터만 점진적으로 보강한다.
 */
function automationDirectory(land) {
  if (land.slug !== 'ai-automation') return '';
  const categories = [...new Set(AUTOMATION_DOMAINS.map((item) => item.category))];
  const filterButtons = ['전체', ...categories]
    .map((category, index) => `<button type="button" class="auto-filter${index === 0 ? ' is-active' : ''}" data-automation-filter="${esc(category)}" aria-pressed="${index === 0 ? 'true' : 'false'}">${esc(category)}</button>`)
    .join('');
  const items = AUTOMATION_DOMAINS.map((item) => {
    const heading = item.published
      ? `<h3><a href="${esc(item.href)}">${esc(item.name)} <span aria-hidden="true">→</span></a></h3>`
      : `<h3>${esc(item.name)}</h3><span class="auto-item__status">업무 확인 후 설계</span>`;
    const searchText = [item.name, item.category, item.shortDescription, ...item.tools].join(' ').toLowerCase();
    return `<article class="auto-item" data-automation-category="${esc(item.category)}" data-automation-search="${esc(searchText)}">
      <div class="auto-item__head"><span class="auto-item__category">${esc(item.category)}</span>${heading}</div>
      <p>${esc(item.shortDescription)}</p>
      <p class="auto-item__tools">${item.tools.map(esc).join(' · ')}</p>
    </article>`;
  }).join('');

  return `<section class="section section--soft" id="automation-directory"><div class="wrap">
    <div class="sec-head"><span class="eyebrow">70 AUTOMATION DOMAINS</span><h2 class="sec-title">어떤 업무를 자동화하고 싶으세요?</h2><p class="sec-sub">프로그램명이나 반복 업무를 검색해 보세요. 별도 상세 설명이 준비된 분야만 링크하며, 나머지는 같은 페이지에서 업무를 적어 상담할 수 있습니다.</p></div>
    <div class="auto-controls">
      <label for="automation-search">프로그램·업무 검색</label>
      <input id="automation-search" type="search" inputmode="search" autocomplete="off" placeholder="예: Cubase, AutoCAD, Excel, 견적서, 스마트스토어">
      <div class="auto-filters" aria-label="산업 필터">${filterButtons}</div>
    </div>
    <div class="auto-directory" aria-live="polite">${items}</div>
    <p class="auto-empty" hidden>일치하는 분야가 없습니다. 사용 중인 프로그램과 반복 업무를 문의란에 적어 주세요.</p>
    <noscript><p class="auto-noscript">검색 기능 없이도 아래 70개 분야 전체를 확인할 수 있습니다.</p></noscript>
  </div>
  <script>
  (() => {
    const root = document.getElementById('automation-directory');
    if (!root) return;
    const input = root.querySelector('#automation-search');
    const items = [...root.querySelectorAll('[data-automation-search]')];
    const buttons = [...root.querySelectorAll('[data-automation-filter]')];
    const empty = root.querySelector('.auto-empty');
    let category = '전체';
    const apply = () => {
      const query = String(input && input.value || '').trim().toLowerCase();
      let visible = 0;
      for (const item of items) {
        const categoryMatch = category === '전체' || item.dataset.automationCategory === category;
        const searchMatch = !query || String(item.dataset.automationSearch || '').includes(query);
        item.hidden = !(categoryMatch && searchMatch);
        if (!item.hidden) visible += 1;
      }
      if (empty) empty.hidden = visible !== 0;
    };
    input && input.addEventListener('input', apply);
    for (const button of buttons) button.addEventListener('click', () => {
      category = button.dataset.automationFilter || '전체';
      for (const peer of buttons) {
        const active = peer === button;
        peer.classList.toggle('is-active', active);
        peer.setAttribute('aria-pressed', String(active));
      }
      apply();
    });
  })();
  </script></section>`;
}

function regionLinks(land) {
  // 업종 블록과 지역 블록은 조건이 다르다.
  //  · 지역 — 지역 스포크 페이지가 실제로 생성되는 슬러그만(REGION_SERVICE_SLUGS)
  //  · 업종 — INDUSTRY_LINKS 에 항목이 있는 슬러그면 지역 여부와 무관하게 노출
  // 전에는 지역 조건에서 먼저 return 해 버려서, /website/ 에 업종 링크를 넣어도 나가지 않았다.
  const regions = REGION_SERVICE_SLUGS.has(land.slug)
    ? BASE_REGIONS.map(
        (r) => `        <li><a href="/${land.slug}/${r.slug}/">${r.ko} ${esc(land.navLabel)}</a></li>`,
      ).join('\n')
    : '';
  const ind = INDUSTRY_LINKS[land.slug];
  if (!ind && !regions) return '';
  const industrySection = ind
    ? `<section class="section"><div class="wrap">
    <div class="sec-head"><span class="eyebrow">TYPES</span><h2 class="sec-title">자주 만드는 ${esc(land.navLabel)} 유형</h2><p class="sec-sub">업종마다 먼저 만들어야 할 기능이 다릅니다. 대표적인 유형별 비용과 범위를 정리해 두었습니다.</p></div>
    <ul class="lx-feat-grid">
${ind.items.map((i) => `        <li><a href="${i.href}">${esc(i.label)}</a></li>`).join('\n')}
    </ul>
    ${ind.moreItems?.length ? `<details class="industry-directory"><summary>전체 업종 보기 (${ind.items.length + ind.moreItems.length}개)</summary><ul class="lx-feat-grid industry-directory__grid">
${ind.moreItems.map((i) => `        <li><a href="${i.href}">${esc(i.label)}</a></li>`).join('\n')}
    </ul></details>` : ''}
    ${ind.index ? `<p style="margin-top:14px"><a href="${ind.index.href}">${esc(ind.index.label)} →</a></p>` : ''}
  </div></section>`
    : '';
  const regionSection = regions
    ? `<section class="section"><div class="wrap">
    <div class="sec-head"><span class="eyebrow">LOCAL</span><h2 class="sec-title">거점 지역 ${esc(land.navLabel)}</h2><p class="sec-sub">름랩 사업장이 있는 화성 동탄을 중심으로 한 지역별 안내입니다. 전국 어디든 비대면으로 같은 조건으로 진행합니다.</p></div>
    <ul class="lx-feat-grid">
${regions}
    </ul>
  </div></section>`
    : '';
  return `${industrySection}${regionSection}`;
}

/**
 * 서비스 축 — lib/analytics.ts 의 SERVICE_BY_FIRST_SEGMENT 와 같은 값이어야 한다.
 * script.js 는 <body data-page-type/data-service> 를 읽기만 하므로 분류 로직이
 * 두 곳에 복제되지는 않지만, 이 값이 어긋나면 GA4 에서 같은 서비스가 갈린다.
 * service-renewal 은 서비스 축이 하나로 정해지지 않아 비워 둔다(값을 지어내지 않는다).
 */
const SERVICE_AXIS = {
  mvp: 'mvp',
  erp: 'erp',
  'ai-automation': 'ai',
  platform: 'platform',
  'reservation-commerce': 'platform',
  website: 'web',
  'data-seo': 'data',
  'service-renewal': '',
  soho: 'web',
};

function renderLanding(land) {
  const url = `${DOMAIN}/${land.slug}/`;
  const audience = land.audience.map((x) => `        <li><span class="lx-fit__ck" aria-hidden="true">✓</span>${esc(x)}</li>`).join('\n');
  const feats = land.features.map((x) => `        <li>${esc(x)}</li>`).join('\n');
  const bespoke = (land.bespoke || []).map(bespokeSection).join('\n');
  const cases = casesSection(land.caseIds, land.caseAngles, land.publicCase);
  const publicCasesView = { website: 'web', 'data-seo': 'programmatic' }[land.slug];
  const academyErpCase = land.slug === 'erp' ? `
<section class="section section--soft" id="hakwooner-erp-case" aria-labelledby="hakwooner-erp-title">
  <div class="wrap">
    <header class="sec-head">
      <h2 class="sec-title" id="hakwooner-erp-title">학원 ERP 공개 사례 | 학우너</h2>
      <p class="sec-sub">학우너의 원장용 웹 ERP는 원생·반·시간표와 출결, 수강료 청구·수납·미납, 상담 기록을 관리합니다.</p>
    </header>
    <div class="lx-case">
      <div class="lx-case__body">
        <dl>
          <dt class="lx-case__lbl">원생과 수업</dt>
          <dd class="lx-case__t">원생을 반에 배정하고 시간표와 출결을 관리합니다.</dd>
          <dt class="lx-case__lbl">청구와 수납</dt>
          <dd class="lx-case__t">수강료 청구와 입금 기록, 미납 현황을 확인합니다.</dd>
          <dt class="lx-case__lbl">학원 정보와 상담</dt>
          <dd class="lx-case__t">원장님이 학원 정보를 등록하고 상담 문의를 관리합니다. 학부모용 검색·비교 앱은 스토어 출시 준비 중으로 안내하고 있습니다.</dd>
        </dl>
        <p class="lx-case__more"><a href="https://hakwooner.kr/">학우너 서비스 안내 →</a></p>
        <p class="lx-case__more"><a href="https://owner.hakwooner.kr/">학우너 원장 ERP 공개 화면 →</a></p>
      </div>
    </div>
  </div>
</section>
` : '';
  const pricing = pricingSection(land.pricingIds, land.pricingNote);

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${TRACKING_HEAD}
<title>${esc(land.metaTitle)}</title>
<meta name="theme-color" content="#0a1830">
<meta name="description" content="${esc(land.metaDesc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:url" content="${url}"><meta property="og:site_name" content="름랩">
<meta property="og:title" content="${esc(land.metaTitle)}"><meta property="og:description" content="${esc(land.metaDesc)}">
<meta property="og:image" content="${DOMAIN}/og-image.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(land.metaTitle)}"><meta name="twitter:description" content="${esc(land.metaDesc)}"><meta name="twitter:image" content="${DOMAIN}/og-image.jpg">
${jsonLd(land)}
<link rel="stylesheet" href="/styles.css">
<script>document.documentElement.className = "js";</script>
${PIXEL}
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<script src="/naver-wcs.js" async></script>
</head>
<body data-page-type="service"${SERVICE_AXIS[land.slug] ? ` data-service="${SERVICE_AXIS[land.slug]}"` : ''}>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WHLMP8ZD" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
${header(land.slug)}
${TOSS_BANNER_HTML}
<main>
<section class="hero hero--lx">
  <div class="wrap hero__grid">
    <div class="hero__text">
      <span class="hero__eyebrow reveal"><span class="dot"></span>${esc(land.eyebrow)}</span>
      <h1 class="reveal d1">${land.h1}</h1>
      <p class="hero__sub reveal d2">${esc(land.sub)}</p>
      <ul class="hero__trust reveal d2">${(land.subline || '').split(' · ').map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      <div class="hero__cta reveal d3">
        <a class="btn btn--primary btn--lg" href="#contact" data-cta="apply" data-cta-loc="hero" data-hero-cta="primary">${esc(land.ctaLabel)}</a>
        <a class="btn btn--ghost btn--lg" href="${publicCasesView ? '#public-web-cases' : academyErpCase ? '#hakwooner-erp-case' : '#cases'}" data-hero-cta="portfolio">관련 사례 보기</a>
      </div>
      ${crossNav(land.slug)}
    </div>
    <div class="hero__stage lx-hero-stage reveal d2" role="img" aria-label="${esc(land.navLabel)} 관련 익명 화면 예시(예시 데이터)">
      <div class="lx-hero-frame" aria-hidden="true">
        <div class="lx-hero-frame__bar"><span></span><span></span><span></span><em>example.com</em></div>
        <div class="lx-hero-frame__body shot shot--${HERO_SHOT[land.slug] || 'erp'}">${shotHTML(HERO_SHOT[land.slug] || 'erp')}</div>
      </div>
    </div>
  </div>
</section>

<section class="section section--soft">
  <div class="wrap lx-2col">
    <div class="lx-fit reveal">
      <div class="sec-head"><span class="eyebrow">FIT</span><h2 class="sec-title">이런 상황에 적합합니다</h2></div>
      <ul class="lx-fit__list">
${audience}
      </ul>
    </div>
    <div class="lx-feats reveal d1">
      <div class="sec-head"><span class="eyebrow">BUILD</span><h2 class="sec-title">제작 가능한 구성</h2></div>
      <ul class="lx-feat-grid">
${feats}
      </ul>
    </div>
  </div>
</section>

${bespoke ? `<section class="section"><div class="wrap"><div class="lx-bespokes">${bespoke}</div></div></section>` : ''}
${automationDirectory(land)}

${publicCasesView ? publicWebCasesMarkup(publicCasesView) + '\n' : ''}${academyErpCase}${cases}
${guideLinks(land)}
${PROCESS}
${pricing}
${HANDOVER}
${regionLinks(land)}
${faqSection(land)}
${contactSection(land)}
</main>
${TOSS_SECTION_HTML}
${FOOTER}
</body>
</html>
`;
}

/* ---------------- 실행 ---------------- */
let written = 0;
for (const land of LANDINGS) {
  const dir = path.join(OUT, land.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderLanding(land), 'utf8');
  written++;
}
console.log(`✓ purpose landings generated: ${written} → ${path.relative(ROOT, OUT)}/<slug>/index.html`);
console.log(`  slugs: ${LANDINGS.map((l) => l.slug).join(', ')}`);
