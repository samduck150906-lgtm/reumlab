const CASES = [
  {
    id: 'j-express',
    name: '제이복합물류',
    domain: '1661-0122.com',
    category: '퀵서비스·화물 운송',
    design: '운송 종류를 먼저 고른 뒤 전화나 온라인으로 접수할 수 있는 물류 홈페이지입니다. 전국 퀵·용달과 도시 간 운송의 접수 경로를 첫 화면에서 제공합니다.',
    search: '전국 운송 안내를 서비스 종류, 출발 지역, 도시 간 노선으로 나누어 고객이 보낼 물품과 출발지에 맞는 안내를 찾을 수 있게 구성했습니다.',
    programmatic: '지역, 운송 수단, 도시 간 노선을 서로 다른 페이지 유형으로 구성합니다. 오토바이·다마스·1톤의 운송 안내와 지역별 접수 페이지를 서비스 목록에서 연결합니다.',
    en: { name: 'J Express Logistics', category: 'Courier and freight', design: 'The homepage leads with shipment types and lets customers request service online or by phone.', search: 'Separate transport, region and route pages help customers find guidance for their shipment and departure point.' },
  },
  {
    id: 'proda',
    name: '프로다',
    domain: 'prodaco.kr',
    category: '바닥재 철거·샌딩',
    design: '현장 사진과 바닥재 종류를 보고 작업을 비교할 수 있습니다. 견적에 필요한 면적·재질·현장 사진을 안내하고 전화·카카오톡 상담으로 연결합니다.',
    search: '철거 품목별 설명, 지역별 서비스 안내, 시공 사진, 견적에 영향을 주는 조건을 연결해 바닥재와 현장에 맞는 정보를 찾을 수 있게 구성했습니다.',
    programmatic: '마루·데코타일·장판에 대해 비용과 작업 방법처럼 질문이 달라지는 페이지를 운영합니다. 별도의 지역·서비스 사이트맵과 품목별 페이지를 확인할 수 있습니다.',
    en: { name: 'Proda', category: 'Floor removal and sanding', design: 'Worksite photos and quote requirements help customers explain the material, area and site conditions before making an inquiry.', search: 'Material-specific guides, local service pages and project photos give visitors context for comparing demolition and sanding options.' },
  },
  {
    id: 'clean-company',
    name: '쓱쓱싹싹컴퍼니',
    domain: 'ssssc.kr',
    category: '상업공간 청소',
    design: '사무실·상가·건물 청소의 작업 대상을 구분해 보여주는 서비스 홈페이지입니다. 첫 화면에서 활동 지역과 전화·견적 문의를 확인할 수 있습니다.',
    search: '청소가 필요한 공간과 작업 지역을 각각 찾을 수 있습니다. 서비스별 작업 기준과 가능한 지역을 안내해 방문 견적 전 확인할 정보를 제공합니다.',
    programmatic: '청소 서비스와 활동 지역을 별도 목록으로 운영하고 상세 페이지로 연결합니다. 사무실 청소와 건물 공용부 청소처럼 작업 대상이 다른 질문을 구분해 설명합니다.',
    en: { name: 'Sseuk Sseuk Cleaning Company', category: 'Commercial cleaning', design: 'Office, retail and building cleaning are presented separately, with a service area and inquiry options visible on the homepage.', search: 'Service and area directories help commercial customers find relevant cleaning details before requesting a quote.' },
  },
  {
    id: 'ute-studio',
    name: '우트스튜디오',
    domain: 'ute.kr',
    category: '파티룸·렌탈스튜디오',
    design: '공간 사진으로 촬영 배경과 모임 분위기를 보여주고 갤러리, 요금, 예약으로 연결합니다. 특별 세팅과 이용 조건은 방문자가 예약 전에 확인할 수 있습니다.',
    search: '파티룸, 렌탈스튜디오, 모임공간 등 이용 목적별 안내와 갤러리, 이용 FAQ를 연결합니다. 반복되는 대관 질문은 예약·이용 AI 상담에서도 안내합니다.',
    programmatic: '공간대여·촬영·모임처럼 이용 목적별로 안내 페이지를 구성합니다. 주제에 해당하는 공간 사진과 조건을 보여주고 갤러리·예약 안내·자주 묻는 질문에 연결합니다.',
    en: { name: 'UTE Studio', category: 'Party room and photography studio', design: 'Photographs show how the rooms are used, while pricing, gallery and booking links help visitors plan a rental.', search: 'Pages for parties, photography and gatherings link to the relevant galleries and rental FAQs. An AI assistant covers recurring booking and venue questions.' },
  },
  {
    id: 'jnd-system',
    name: '제이앤디시스템',
    domain: 'jndsystem.kr',
    websiteUrl: 'https://jndsystem.kr/',
    category: '자동문 설치·수리',
    design: '자동문이 열리는 첫 화면으로 업종을 보여주고, 설치·고장 수리·부품 교체 안내를 바로 제공합니다. 전화 상담과 사진 견적, 문의폼을 함께 배치했습니다.',
    search: '자동문 설치·수리·센서 등 작업별 페이지를 운영합니다. 고장 증상을 고르는 안내와 출장 지역 페이지를 통해 문의 전에 확인할 정보를 제공합니다.',
    programmatic: '설치·수리·부품·출장 지역을 각각 탐색할 수 있는 구조입니다. 서비스 상세와 지역 페이지를 사이트맵에 연결하고, 현장 사진이나 고장 증상을 알려줄 문의 경로를 제공합니다.',
    en: { name: 'J&D System', category: 'Automatic door installation and repair', design: 'An animated entrance introduces the service, with clear routes to installation, repairs, phone support and photo-based quoting.', search: 'Installation, repairs, parts and service-area pages let visitors look up the details that apply to their door before contacting a technician.' },
  },
];

const ACARE = {
  id: 'acarert',
  name: '에이케어',
  domain: 'acarert.co.kr',
  category: '업소용 수건 렌탈·세탁',
  laundry: '사업장에 필요한 수건을 정기 배송하고 사용한 수건을 수거해 세탁하는 서비스입니다. 공개 화면에서 배송·수거·위생 세탁 흐름, 전화 상담, 앱 다운로드 경로를 확인할 수 있습니다.',
  business: '수건을 쓰는 사업장에 제공 대상, 계약 조건에 따른 수량 관리, 정기 공급 흐름을 안내합니다. 전화로 도입을 상담하거나 공개 앱 안내를 확인할 수 있는 B2B 서비스 화면입니다.',
  thumbnailHeight: 420,
};

const INDUSTRY_VIEWS = new Map([
  ...[
    '/app/laundry/', '/cost/laundry/', '/solution/laundry/', '/website/setagso/',
    '/app/coin-laundry/', '/cost/coin-laundry/', '/solution/coin-laundry/', '/website/koinsetagso/',
    '/system/subscription-delivery/',
  ].map((path) => [path, 'laundry']),
  ...[
    '/app/b2b-saas/', '/cost/b2b-saas/', '/solution/b2b-saas/', '/guide/b2b-saas-guide/',
    '/portfolio/b2b-lead/', '/website/solrusyeoneobche/',
    '/development-agency/b2b-partner-portal-development/',
    '/development-agency/website/b2b몰/', '/development-agency/platform/b2b몰/',
  ].map((path) => [path, 'business']),
]);

/** Show the single industry example where the service is relevant. */
export function publicIndustryCaseView(path) {
  return INDUSTRY_VIEWS.get(decodeURIComponent(path));
}

const VIEWS = {
  laundry: {
    title: '정기 수거·세탁 서비스 공개 사례',
    intro: '업소용 수건을 정기적으로 공급하는 에이케어의 서비스 안내와 문의 동선입니다.',
    field: 'laundry',
    single: true,
  },
  business: {
    title: '사업장 대상 B2B 서비스 공개 사례',
    intro: '기업 고객이 서비스 범위를 검토하고 상담 또는 앱 안내로 이동하는 실제 화면입니다.',
    field: 'business',
    single: true,
  },
  web: {
    title: '실제 운영 중인 홈페이지 제작 사례',
    intro: '물류·철거·청소·자동문·공간대여 웹사이트의 첫 화면과 문의 동선을 확인해 보세요.',
    lead: 'j-express',
    field: 'design',
  },
  seo: {
    title: '서비스와 지역을 찾기 쉽게 구성한 사례',
    intro: '공개 페이지에서 서비스 구분, 지역 안내, 견적에 필요한 정보가 어떻게 연결되는지 살펴보세요.',
    lead: 'proda',
    field: 'search',
  },
  geo: {
    title: '고객 질문에 답하는 홈페이지 사례',
    intro: '예약 조건, 견적 준비물, 서비스 범위처럼 고객이 먼저 확인하는 정보를 실제 운영 화면에서 살펴보세요.',
    lead: 'ute-studio',
    field: 'search',
  },
  programmatic: {
    title: '프로그래매틱 SEO에 활용할 수 있는 사이트 구조',
    intro: '운송 노선·철거 품목·청소 서비스·출장 지역·대관 목적을 별도 페이지로 운영하는 공개 사례입니다.',
    lead: 'j-express',
    field: 'programmatic',
  },
  'en-web': {
    title: 'Five live website examples',
    intro: 'See how businesses present their services, show their work and help visitors take the next step.',
    lead: 'j-express',
    field: 'design',
  },
  'en-seo': {
    title: 'How live websites organize service information',
    intro: 'See how public pages answer questions about locations, service options, quotes and bookings.',
    lead: 'ute-studio',
    field: 'search',
  },
};

const escape = (value) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

/** Shared server-side markup for the static landing generator and Next export. */
export function publicWebCasesMarkup(view = 'web') {
  const config = VIEWS[view];
  if (!config) throw new Error('Unknown public website case view: ' + view);
  const english = view.startsWith('en-');
  const cases = config.single ? [ACARE] : [CASES.find((item) => item.id === config.lead), ...CASES.filter((item) => item.id !== config.lead)];
  const cards = cases.map((item, index) => {
    const copy = english ? item.en : item;
    const asset = '/assets/public-web-cases/' + item.id;
    const fullWidth = item.id === 'proda' ? 1309 : 1440;
    const thumbHeight = item.thumbnailHeight ?? (item.id === 'proda' ? 495 : 450);
    const label = english ? 'View screenshot' : '실제 화면 확대';
    const alt = english ? copy.name + ' public website screenshot' : copy.name + ' 홈페이지 공개 화면';
    const sizes = index === 0 ? '(max-width: 760px) 100vw, 680px' : '(max-width: 620px) 100vw, 560px';
    const domain = escape(item.domain);
    const domainMarkup = item.websiteUrl ? '<a href="' + escape(item.websiteUrl) + '">' + domain + '</a>' : domain;
    return [
      '      <article class="rl-case-card">',
      '        <a class="rl-case-image" href="' + asset + '-1440.webp" target="_blank" rel="noopener" aria-label="' + escape(copy.name + ' ' + label) + '">',
      '          <img src="' + asset + '-720.webp" srcset="' + asset + '-720.webp 720w, ' + asset + '-1440.webp ' + fullWidth + 'w" sizes="' + sizes + '" width="720" height="' + thumbHeight + '" alt="' + escape(alt) + '" loading="lazy" decoding="async">',
      '          <span aria-hidden="true">' + label + ' <span>↗</span></span>',
      '        </a>',
      '        <div class="rl-case-copy">',
      '          <p class="rl-case-category">' + escape(copy.category) + '</p>',
      '          <h3>' + escape(copy.name) + '</h3>',
      '          <p class="rl-case-description">' + escape(copy[config.field]) + '</p>',
      '          <p class="rl-case-domain">' + domainMarkup + '</p>',
      '        </div>',
      '      </article>',
    ].join('\n');
  }).join('\n');
  const date = english ? 'Captured December 8, 2026' : '2026년 12월 8일 공개 화면 캡처';
  return [
    '<section class="rl-web-cases" id="public-web-cases" aria-labelledby="public-web-cases-title" data-public-web-cases>',
    '  <div class="rl-web-cases-inner">',
    '    <header class="rl-web-cases-heading">',
    '      <h2 id="public-web-cases-title">' + escape(config.title) + '</h2>',
    '      <p>' + escape(config.intro) + '</p>',
    '    </header>',
    '    <div class="rl-web-cases-grid">',
    cards,
    '    </div>',
    '    <p class="rl-cases-date"><time datetime="2026-12-08">' + date + '</time></p>',
    '  </div>',
    '</section>',
  ].join('\n');
}
