import type { MetadataRoute } from 'next';
import { PAGE_SEO_MAP, SITE, REDIRECTED_PILLAR_SLUGS, NOINDEX_PILLAR_SLUGS } from '@/lib/seo';
import { getLandings, getClusters, landingIndexable, hubShouldIndex } from '../lib/data';
import { BLOG_POSTS, blogCanonical, blogShouldIndex } from '@/lib/blog-posts';
import { allRegionServiceParams, regionServiceCanonical, regionServiceDecision } from '@/lib/pseo';
import { INDUSTRIES, industryCanonical, industryDecision } from '@/lib/industries';
import { WEBSITE_INDUSTRIES, websiteCanonical, websiteDecision } from '@/lib/website-industries';
import { COSTS, costCanonical, costDecision } from '@/lib/cost';
import { SOLUTIONS, solutionCanonical, solutionDecision } from '@/lib/solution';
import { GUIDES, guideCanonical, guideDecision } from '@/lib/guides';
import { COMPARES, compareCanonical, compareDecision } from '@/lib/compare';
import { PROJECTS, portfolioCanonical, PORTFOLIO_HUB } from '@/lib/portfolio';
import { SYSTEMS, systemCanonical, systemDecision, SYSTEM_HUB } from '@/lib/systems';
import { ENTERPRISE_AI_CANONICAL, enterpriseAiDecision } from '@/lib/enterprise-ai';
import { ENTERNAL_CANONICAL, enternalAiDecision } from '@/lib/enternal-ai';
import { AI_VOICE_CANONICAL, aiVoiceDecision } from '@/lib/ai-voice';
import { AISA_CANONICAL, aisaDecision } from '@/lib/ai-search-architecture';
import { AI_WORKER_CANONICAL, aiWorkerDecision, WORKERS, workerCanonical, workerDecision } from '@/lib/ai-worker';
import { MULTIMODAL_CANONICAL, multimodalDecision } from '@/lib/multimodal-ai-worker';
import { GENERATED_AUTOMATION_DOMAINS, automationCanonical, automationDecision } from '@/lib/automation-domains';
import { SEO_WEBSITE_GUIDES, SEO_WEBSITE_PAGES } from '@/lib/seo-website';
import { ANSWER_TOPICS, ANSWERS_HUB, answerCanonical, answerDecision } from '@/lib/answers';
import { gitLastModified } from '../lib/lastmod';
import { ENGLISH_INDEXABLE, englishUrl } from '../lib/english';

// Next 15 GET handlers must opt in to build-time output for static export.
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = [];
  for (const page of ENGLISH_INDEXABLE) out.push({ url: englishUrl(page.path), lastModified: gitLastModified('lib/english.ts'), changeFrequency: 'monthly', priority: page.path === '/en/' ? 0.85 : 0.7 });

  // lastmod는 빌드시각(new Date())이 아니라 각 콘텐츠 소스의 git 커밋 날짜를 쓴다.
  // → 같은 커밋을 재배포해도 lastmod가 그대로라 크롤 예산 churn이 없다(§4-1).
  const seoMod = gitLastModified('lib/seo.ts');
  // 홈(/)은 Next 렌더가 아니라 정적 index.html(+styles.css/script.js)로 서빙된다(copy:home).
  // 홈 lastmod가 lib/seo.ts 커밋만 따라가면, 실제 홈 콘텐츠(index.html)가 바뀐 배포에서도
  // 프레시 신호가 전진하지 않아 크롤러가 옛 홈을 계속 캐시한다(색인 stale 원인).
  // → 홈 lastmod는 실제 배포되는 홈 소스 파일들의 최신 git 날짜를 함께 반영한다.
  const latest = (...ds: Date[]) => new Date(Math.max(...ds.map((d) => d.getTime())));
  const homeMod = latest(
    seoMod,
    gitLastModified('index.html'),
    gitLastModified('styles.css'),
    gitLastModified('script.js'),
  );
  const blogMod = gitLastModified('lib/blog-posts.ts');
  const pseoMod = gitLastModified('lib/pseo.ts');
  const industryMod = gitLastModified('lib/industries.ts');
  const clustersMod = gitLastModified('content/clusters.json');
  const landingsMod = gitLastModified('content/landings.json');
  const sohoMod = gitLastModified('app/soho/page.tsx');

  for (const [slug, seo] of Object.entries(PAGE_SEO_MAP)) {
    // 얇은 한글 pillar는 301(정적 생성 제외) 또는 noindex → 사이트맵에서 제외
    if (REDIRECTED_PILLAR_SLUGS.has(slug) || NOINDEX_PILLAR_SLUGS.has(slug)) continue;
    out.push({
      url: seo.canonical,
      lastModified: slug === '' ? homeMod : seoMod,
      changeFrequency: slug === '' ? 'weekly' : 'monthly',
      priority: slug === '' ? 1 : 0.8,
    });
  }

  // 목적별 랜딩 허브 — 정적 생성(scripts/generate-purpose-landings.mjs → out/<slug>/).
  // mvp·website 는 PAGE_SEO_MAP 에 이미 포함되어(같은 URL을 리치 랜딩으로 덮어씀) 위에서 추가됨.
  // 여기서는 신규 6종만 사이트맵에 추가한다.
  const purposeMod = gitLastModified('scripts/generate-purpose-landings.mjs');
  for (const slug of ['erp', 'ai-automation', 'platform', 'reservation-commerce', 'data-seo', 'service-renewal']) {
    out.push({
      url: `${SITE.domain}/${slug}/`,
      lastModified: purposeMod,
      changeFrequency: 'monthly',
      priority: 0.82,
    });
  }

  // 산업별 AI·업무자동화 — 연구 키워드 8천여 개와 URL 수를 분리한다.
  // 고유 업무·제약·FAQ를 갖추고 품질 게이트를 통과한 상세 페이지만 포함한다.
  const automationMod = gitLastModified('lib/automation-domains.ts');
  for (const domain of GENERATED_AUTOMATION_DOMAINS) {
    const decision = automationDecision(domain.slug);
    if (!decision?.inSitemap) continue;
    out.push({
      url: automationCanonical(domain),
      lastModified: automationMod,
      changeFrequency: 'monthly',
      priority: domain.priority === 'S' ? 0.78 : 0.68,
    });
  }

  // GEO 홈페이지 제작 — 기존 /website/(일반 홈페이지)·/data-seo/(자동화 시스템)와
  // 검색 의도가 분리된 단일 서비스 상세페이지. 지역·업종 변형은 만들지 않는다.
  out.push({
    url: `${SITE.domain}/geo-website/`,
    lastModified: gitLastModified('app/geo-website/page.tsx'),
    changeFrequency: 'monthly',
    priority: 0.84,
  });

  // 검색 유입형 홈페이지 제작 — 역할이 서로 다른 4개 서비스 페이지와 2개 실무 가이드만 노출한다.
  // 업종 페이지는 이미 운영 중인 /website/<industry>/ canonical을 강화해 중복 URL을 만들지 않는다.
  const seoWebsiteMod = gitLastModified('lib/seo-website.ts');
  for (const page of [...SEO_WEBSITE_PAGES, ...SEO_WEBSITE_GUIDES]) {
    out.push({
      url: page.canonical,
      lastModified: 'publishedAt' in page ? new Date(page.updatedAt || page.publishedAt) : seoWebsiteMod,
      changeFrequency: page.slug === '' ? 'monthly' : 'yearly',
      priority: page.slug === '' ? 0.86 : page.pageId.startsWith('GUIDE_') ? 0.68 : 0.76,
    });
  }

  // AI 음성 상담·전화 자동화 — 기존 AI 페이지 3종(/ai-development/·/ai-automation/·/enterprise-ai/)과
  // 검색 의도가 분리된 독립 서비스 상세페이지. self-canonical 이라 색인 게이트 통과 시 사이트맵에 싣는다.
  const aiVoice = aiVoiceDecision();
  if (aiVoice.inSitemap) {
    out.push({
      url: AI_VOICE_CANONICAL,
      lastModified: gitLastModified('lib/ai-voice.ts'),
      changeFrequency: 'monthly',
      priority: 0.85,
    });
  }

  // 기존 홈페이지 검색 구조 개선 — /geo-website/(신규 제작)·/data-seo/(자동화 시스템)와
  // 검색 의도가 분리된 독립 서비스 상세페이지. 색인 게이트를 통과할 때만 싣는다.
  const aiSearch = aisaDecision();
  if (aiSearch.inSitemap) {
    out.push({
      url: AISA_CANONICAL,
      lastModified: gitLastModified('lib/ai-search-architecture.ts'),
      changeFrequency: 'monthly',
      priority: 0.85,
    });
  }

  // AI Worker 구축 — "업무를 끝까지 수행하는 AI" 축. 기존 AI 페이지 4종(/ai-development/·
  // /ai-automation/·/enterprise-ai/·/ai-voice-development/)이 "무엇으로 답하느냐"로 나뉜 것과
  // 달리 "무엇을 처리하느냐"가 주제라 self-canonical 이다. 색인 게이트 통과 시에만 싣는다.
  const aiWorker = aiWorkerDecision();
  if (aiWorker.inSitemap) {
    out.push({
      url: AI_WORKER_CANONICAL,
      lastModified: gitLastModified('lib/ai-worker.ts'),
      changeFrequency: 'monthly',
      priority: 0.85,
    });
  }
  // 영상·사진·음성·문서를 함께 이해해 현장·시스템 업무로 연결하는 독립 하위 서비스.
  const multimodal = multimodalDecision();
  if (multimodal.inSitemap) {
    out.push({
      url: MULTIMODAL_CANONICAL,
      lastModified: gitLastModified('lib/multimodal-ai-worker.ts'),
      changeFrequency: 'monthly',
      priority: 0.82,
    });
  }
  // 역할별 스포크. 전화 응대 역할은 이미 /ai-voice-development/ 가 있어 새로 만들지 않는다.
  const workerMod = gitLastModified('lib/ai-worker.ts');
  for (const w of WORKERS) {
    const d = workerDecision(w.slug);
    if (!d?.inSitemap) continue;
    out.push({
      url: workerCanonical(w.slug),
      lastModified: workerMod,
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  }

  out.push({
    url: `${SITE.domain}/blog/`,
    lastModified: blogMod,
    changeFrequency: 'weekly',
    priority: 0.78,
  });

  // 법적 고지 페이지 — public/{privacy,terms,refund}/index.html 로 서빙되는 정적 페이지.
  // Next 라우트가 아니라 사이트맵에서 누락돼 있었다. 색인 자체보다 사업자·환불·개인정보
  // 처리 주체가 공개돼 있다는 신뢰(E-E-A-T) 신호가 크롤러·생성형 검색에 닿게 한다.
  const legalMod = gitLastModified('public/privacy/index.html');
  for (const slug of ['privacy', 'terms', 'refund']) {
    out.push({
      url: `${SITE.domain}/${slug}/`,
      lastModified: legalMod,
      changeFrequency: 'yearly',
      priority: 0.3,
    });
  }

  for (const b of BLOG_POSTS) {
    if (!blogShouldIndex(b.slug)) continue; // 얇은·중복 글은 사이트맵 제외
    out.push({
      url: blogCanonical(b.slug),
      lastModified: new Date(b.updatedAt || b.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.68,
    });
  }

  out.push({
    url: `${SITE.domain}/soho/`,
    lastModified: sohoMod,
    changeFrequency: 'monthly',
    priority: 0.85,
  });

  // 프로그래매틱 1축 — 지역×서비스 (색인 게이트 통과분만 포함)
  // 본거지(동탄·화성)와 핵심 인접지(수원)는 크롤 우선순위·갱신빈도를 높여 노출 강화
  const HOME_BASE_REGIONS = new Set(['dongtan', 'hwaseong', 'suwon']);
  for (const { slug, region } of allRegionServiceParams()) {
    const decision = regionServiceDecision(slug, region);
    if (decision && !decision.inSitemap) continue;
    const homeBase = HOME_BASE_REGIONS.has(region);
    out.push({
      url: regionServiceCanonical(slug, region),
      lastModified: pseoMod,
      changeFrequency: homeBase ? 'weekly' : 'monthly',
      priority: homeBase ? 0.8 : 0.7,
    });
  }

  // 업종 인덱스 허브 — 100개 업종을 3축으로 잇는 크롤 진입점
  out.push({
    url: `${SITE.domain}/app/`,
    lastModified: industryMod,
    changeFrequency: 'weekly',
    priority: 0.85,
  });

  // 프로그래매틱 2축 — 업종×앱개발 (색인 게이트 통과분만 포함)
  for (const ind of INDUSTRIES) {
    const decision = industryDecision(ind.slug);
    if (decision && !decision.inSitemap) continue;
    out.push({
      url: industryCanonical(ind.slug),
      lastModified: industryMod,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  // 6축 — 업종별 홈페이지 제작 (파워링크 키워드 294종, 색인 게이트 통과분만 포함)
  // /app(앱개발)와 검색 의도 분리(홈페이지 페이지구성·검색노출·제작비용) — 자기잠식 방지
  const websiteMod = gitLastModified('lib/website-industries.ts');
  out.push({
    url: `${SITE.domain}/website/`,
    lastModified: websiteMod,
    changeFrequency: 'weekly',
    priority: 0.82,
  });
  for (const d of WEBSITE_INDUSTRIES) {
    const decision = websiteDecision(d.slug);
    if (decision && !decision.inSitemap) continue;
    out.push({
      url: websiteCanonical(d.slug),
      lastModified: websiteMod,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  // 4축 — 업종별 앱개발 비용/견적 (색인 게이트 통과분만 포함)
  // /app/[industry] 와 검색 의도 분리(무엇을 만드나 vs 얼마가 드나) — 자기잠식 방지
  const costMod = gitLastModified('lib/cost.ts');
  out.push({
    url: `${SITE.domain}/cost/`,
    lastModified: costMod,
    changeFrequency: 'weekly',
    priority: 0.82,
  });
  for (const c of COSTS) {
    const decision = costDecision(c.slug);
    if (decision && !decision.inSitemap) continue;
    out.push({
      url: costCanonical(c.slug),
      lastModified: costMod,
      changeFrequency: 'monthly',
      priority: 0.72,
    });
  }

  // 5축 — 업종별 솔루션·시스템 구축 (색인 게이트 통과분만 포함)
  // /app(무엇)·/cost(얼마)와 검색 의도 분리(어떻게 구축) — 자기잠식 방지
  const solutionMod = gitLastModified('lib/solution.ts');
  out.push({
    url: `${SITE.domain}/solution/`,
    lastModified: solutionMod,
    changeFrequency: 'weekly',
    priority: 0.82,
  });
  for (const s of SOLUTIONS) {
    const decision = solutionDecision(s.slug);
    if (decision && !decision.inSitemap) continue;
    out.push({
      url: solutionCanonical(s.slug),
      lastModified: solutionMod,
      changeFrequency: 'monthly',
      priority: 0.72,
    });
  }

  // 7축 — 기능·시스템별 개발 (/system). 업종이 아니라 기능 이름으로 들어오는 검색어를 받는다.
  // 개수를 의도적으로 적게 유지한다 — 조합으로 페이지를 불리지 않는다.
  const systemMod = gitLastModified('lib/systems.ts');
  out.push({
    url: SYSTEM_HUB,
    lastModified: systemMod,
    changeFrequency: 'monthly',
    priority: 0.82,
  });
  for (const sys of SYSTEMS) {
    const decision = systemDecision(sys.slug);
    if (decision && !decision.inSitemap) continue;
    out.push({
      url: systemCanonical(sys.slug),
      lastModified: systemMod,
      changeFrequency: 'monthly',
      priority: 0.78,
    });
  }

  // 사내 AI·기업용 AI 구축 — 기존 두 AI 페이지(/ai-development·/ai-automation)와
  // 검색 의도가 분리된 독립 페이지라 self-canonical 로 사이트맵에 싣는다.
  const entAiDecision = enterpriseAiDecision();
  if (entAiDecision.inSitemap) {
    out.push({
      url: ENTERPRISE_AI_CANONICAL,
      lastModified: gitLastModified('lib/enterprise-ai.ts'),
      changeFrequency: 'monthly',
      priority: 0.85,
    });
  }

  // Enternal AI — 고객이 통제하는 데이터 경로와 로컬 추론 가능성을 기업별 PoC로
  // 검증하는 Private AI 제품 방향. 기존 RAG 구축 서비스와 다른 단일 canonical이다.
  const enternal = enternalAiDecision();
  if (enternal.inSitemap) {
    out.push({
      url: ENTERNAL_CANONICAL,
      lastModified: gitLastModified('lib/enternal-ai.ts'),
      changeFrequency: 'monthly',
      priority: 0.84,
    });
  }

  // 가이드 인덱스 허브 — 가이드·비교·레거시 허브(h)로 이어지는 크롤 진입점
  out.push({
    url: `${SITE.domain}/guide/`,
    lastModified: gitLastModified('lib/guides.ts'),
    changeFrequency: 'weekly',
    priority: 0.78,
  });

  // 질문별 답변(/answers/) — 검색어 873개를 질문 유형 11개로 묶은 답변 페이지(lib/answers.ts).
  // 색인 게이트를 통과한 토픽만 싣는다. 허브는 토픽 목록이라 항상 싣는다.
  const answersMod = gitLastModified('lib/answers.ts');
  out.push({ url: ANSWERS_HUB, lastModified: answersMod, changeFrequency: 'monthly', priority: 0.8 });
  for (const t of ANSWER_TOPICS) {
    if (!answerDecision(t.slug)?.inSitemap) continue;
    out.push({ url: answerCanonical(t.slug), lastModified: answersMod, changeFrequency: 'monthly', priority: 0.78 });
  }

  // 3축 — 비용·견적·가이드 (색인 게이트 통과분만 포함)
  for (const g of GUIDES) {
    const decision = guideDecision(g.slug);
    if (decision && !decision.inSitemap) continue;
    out.push({
      url: guideCanonical(g.slug),
      // 실질 수정일이 있는 글은 발행일로 고정하지 않는다. Article.dateModified와
      // sitemap lastmod가 같아야 IndexNow 변경분에도 수정된 가이드가 포함된다.
      lastModified: new Date(g.updatedAt || g.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.72,
    });
  }

  // 3축 — 비교 (색인 게이트 통과분만 포함)
  for (const c of COMPARES) {
    const decision = compareDecision(c.slug);
    if (decision && !decision.inSitemap) continue;
    out.push({
      url: compareCanonical(c.slug),
      lastModified: new Date(c.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  // 허브·랜딩 본문은 데이터(json)뿐 아니라 렌더 템플릿에서도 바뀐다(카드 목록·설명·JSON-LD).
  // 데이터 파일 날짜만 쓰면 템플릿 수정 배포에서 lastmod가 전진하지 않아 재수집 신호가 빠진다.
  const hubMod = latest(clustersMod, gitLastModified('components/HubPage.js'));
  const landingMod = latest(landingsMod, gitLastModified('app/l/[slug]/page.js'), gitLastModified('components/LandingPage.js'));
  for (const hubSlug of Object.keys(getClusters())) {
    if (hubSlug === 'mobile-app') continue; // /h/app-dev/ 와 중복 → canonical 통합, 사이트맵 제외
    if (!hubShouldIndex(hubSlug)) continue; // 도어웨이·앱 pSEO 대체 허브 제외 — robots noindex와 동기화
    out.push({
      url: `${SITE.domain}/h/${hubSlug}/`,
      lastModified: hubMod,
      changeFrequency: 'weekly',
      priority: 0.75,
    });
  }

  for (const l of getLandings()) {
    if (!landingIndexable(l)) continue; // near-duplicate 랜딩은 사이트맵 제외 (robots noindex와 동기화)
    out.push({
      url: `${SITE.domain}/l/${l.slug}/`,
      lastModified: landingMod,
      changeFrequency: 'monthly',
      priority: 0.65,
    });
  }

  // 개발 사례 — 허브 + 상세 15건.
  // 데이터 출처가 script.js(PROJECTS)이므로 lastmod 도 그 파일의 커밋 날짜를 따른다.
  // 사례에는 발행일 개념이 없어(원본에 날짜 필드 없음) 임의 날짜를 만들지 않는다.
  const portfolioMod = gitLastModified('script.js');
  out.push({
    url: PORTFOLIO_HUB,
    lastModified: portfolioMod,
    changeFrequency: 'monthly',
    priority: 0.85,
  });
  for (const p of PROJECTS) {
    out.push({
      url: portfolioCanonical(p.id),
      lastModified: portfolioMod,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  // URL 중복 제거(마지막 방어선) — 데이터에 중복 slug가 있어도 사이트맵엔 URL당 1개만.
  // (예: 여러 블로그 글이 같은 slug를 가지면 실제 렌더 페이지는 1개인데 loc가 중복됨)
  const seen = new Set<string>();
  return out.filter((e) => {
    const url = String(e.url);
    if (seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}
