import PublicWebCases from '@/components/PublicWebCases';
import { ScopeGuide } from '@/components/ProjectBrief';
import PublicPageReview from '@/components/PublicPageReview';
import DeliveryEvidence from '@/components/DeliveryEvidence';
import Link from '@/components/SiteLink';
import type { PageSeo } from '@/lib/seo';
import { SITE } from '@/lib/seo';
import TossPartnerSection from '@/components/TossPartnerSection';
import { getService, REGIONS, INDEXED_REGION_SLUGS } from '@/lib/pseo';
import { FAQPageJsonLd } from '@/components/JsonLd';
import { projectsForService, CATEGORIES, projectCategories } from '@/lib/portfolio';
import { guidesForService, resolveCluster } from '@/lib/content-cluster';
import { getGuide } from '@/lib/guides';
import { getCompare } from '@/lib/compare';
import { getBlogPostBySlug } from '@/lib/blog-posts';

// 실제 존재하는 블로그 슬러그로만 매칭한다(404 방지). 위에서부터 first-match.
const RELATED_BLOG: { match: RegExp; slug: string; title: string }[] = [
  { match: /admin-page|관리자|어드민|백오피스|maintenance|유지보수|인수|hwaseong|화성/, slug: 'hwaseong-dongtan-business-web', title: '화성 동탄첨단산업단지 기업을 위한 업무용 웹·관리자 시스템 개발' },
  { match: /flutter/, slug: 'flutter-oeju-jangdanjeom', title: 'Flutter 앱개발 외주, 장단점 솔직 정리' },
  { match: /renewal|리뉴얼|cafe24|카페24|nocode|노코드|web-development|웹개발|homepage|홈페이지|랜딩|website/, slug: 'website-or-app-first', title: '소상공인, 홈페이지부터일까 앱부터일까? 선택 기준 5가지' },
  { match: /academy|학원/, slug: 'academy-management-app', title: '학원 수강관리 앱 만들기: 수강신청·출결·수납·학부모 알림 한 번에' },
  { match: /clinic|병원|의원|한의원/, slug: 'clinic-reservation-app', title: '병원·한의원 예약·접수·문진 앱: 대기 줄이고 노쇼 막는 법' },
  { match: /gym|fitness|헬스|피트니스/, slug: 'gym-membership-app', title: '헬스장·필라테스 회원관리 앱: 회원권·PT·자동결제·출석 한 번에' },
  { match: /restaurant|식당|음식점/, slug: 'restaurant-order-app', title: '음식점·카페 주문·웨이팅·포인트 앱: 회전율 높이고 단골 만드는 법' },
  { match: /reservation|예약|dongtan|동탄/, slug: 'dongtan-reservation-app', title: '동탄 카페·학원·헬스장 예약앱 만들기: 노쇼 줄이는 5가지 기능' },
  { match: /suwon|수원|app-development|app-agency|앱개발|앱-개발|app-gaebal|mvp|source-handover|소스코드|이관/, slug: 'suwon-app-gaebal-upche', title: '수원 앱개발 업체 고르는 법' },
];

// 공개 가능한 실제 화면은 름랩 자체 CMS 데모뿐이다. 고객 프로젝트 화면처럼 보이지
// 않도록 웹·관리자 운영 범위가 직접 관련된 서비스에서만 보여 준다. 이 제한은 동시에
// 앱·AI 서비스 첫 화면이 불필요한 영상 metadata와 이미지 섹션을 받는 것도 막는다.
const ADMIN_DEMO_SERVICES = new Set([
  'website', 'web-development', 'website-agency', 'admin-page-development', 'erp',
  'academy-shopping-mall', 'realestate-landing', 'renewal',
]);

export default function SeoServicePage({ seo, pageSlug }: { seo: PageSeo; pageSlug?: string }) {
  const related = pageSlug
    ? RELATED_BLOG.find((r) => r.match.test(pageSlug))
    : undefined;
  // 지역×서비스 허브(app-development, web-development, mvp, flutter, ai-development)면
  // 지역 스포크 페이지로 내부링크를 노출 (허브-스포크 클러스터링)
  const regionService = pageSlug ? getService(pageSlug) : undefined;
  // 이 서비스와 이어지는 실제 개발 사례(lib/portfolio). 매핑이 없는 허브는 빈 배열이므로
  // 사례가 없는 서비스에 무관한 사례가 붙는 일이 없다.
  const cases = pageSlug ? projectsForService(`/${pageSlug}/`) : [];
  // 이 서비스를 검토하는 사람이 문의 전에 확인할 정보성 콘텐츠(lib/content-cluster).
  // 매핑이 없는 허브는 빈 배열 → 관련 없는 가이드가 붙지 않는다.
  const guides = pageSlug
    ? resolveCluster(guidesForService(`/${pageSlug}/`), {
        guide: getGuide,
        compare: getCompare,
        blog: getBlogPostBySlug,
      })
    : [];
  const showAdminDemo = pageSlug ? ADMIN_DEMO_SERVICES.has(pageSlug) : false;
  return (
    <>
      {seo.faqs && seo.faqs.length > 0 ? <FAQPageJsonLd items={seo.faqs} /> : null}
      <main className="seo-landing">
      <section className="hero" style={{ minHeight: 'auto', padding: '120px 0 64px' }}>
        <div className="container">
          <nav className="seo-breadcrumb" aria-label="breadcrumb" style={{ marginBottom: 24, fontSize: 14, color: 'var(--text-dim)' }}>
            <Link href="/">홈</Link>
            <span style={{ margin: '0 8px' }}>/</span>
            {/* 화면 breadcrumb 은 JSON-LD BreadcrumbList 의 name 과 같아야 한다.
                이전에는 40자에서 무조건 잘라 "…" 를 붙여 스키마와 어긋났다. */}
            <span>{seo.h1.length > 40 ? `${seo.h1.slice(0, 39)}…` : seo.h1}</span>
          </nav>
          <h1 className="hero-title" style={{ fontSize: 'clamp(28px, 4vw, 42px)', lineHeight: 1.25, marginBottom: 20 }}>
            {seo.h1}
          </h1>
          <p className="hero-sub" style={{ maxWidth: 720, marginBottom: 28 }}>
            {seo.serviceDesc ?? seo.description}
          </p>
          <div className="hero-btns" style={{ flexWrap: 'wrap' }}>
            {pageSlug && ['app-development', 'web-development', 'app-agency', 'website-agency'].includes(pageSlug) && (
              <a href="/#quote-form" data-seo-open-form className="btn-primary" data-analytics="cta_service_quote">
                {['app-development', 'app-agency'].includes(pageSlug) ? '앱 개발 견적 문의' : '웹 개발 견적 문의'}
              </a>
            )}
            {/* CTA 문구는 무엇을 문의하는지 드러낸다. 기존 문의 동선(전화·카톡·메일)은 그대로. */}
            <a href={SITE.phoneHref} className="btn-primary" data-analytics="cta_service_call">
              📞 {regionService ? regionService.ctaLabel : '전화 상담'} · {SITE.phone}
            </a>
            <a href={SITE.kakaoChannel} target="_blank" rel="noopener noreferrer" className="btn-secondary" data-analytics="cta_service_kakao" style={{ background: '#FEE500', color: '#191919', fontWeight: 700 }}>
              💬 카카오톡 상담
            </a>
            <a href={`mailto:${SITE.email}`} className="btn-secondary">
              ✉️ 이메일 문의
            </a>
          </div>
          {pageSlug && <ScopeGuide service={pageSlug} />}
          {pageSlug && ['app-development', 'web-development', 'app-agency', 'website-agency'].includes(pageSlug) && (
            <nav aria-label="개발 방식과 비용 안내" className="link-grid" style={{ marginTop: 24 }}>
              {(['app-development', 'app-agency'].includes(pageSlug)
                ? [
                    { href: '/app-development/', label: '앱 개발 외주 범위' },
                    { href: '/app-agency/', label: '앱 개발 업체 선택 기준' },
                    { href: '/guide/mvp-cost/', label: '앱 MVP 개발 비용' },
                    { href: '/app/', label: '업종별 앱 제작' },
                  ]
                : [
                    { href: '/web-development/', label: '웹 개발 외주 범위' },
                    { href: '/website-agency/', label: '홈페이지 제작 업체 선택 기준' },
                    { href: '/guide/web-cost/', label: '홈페이지 제작 비용' },
                    { href: '/website/', label: '업종별 웹사이트 제작' },
                  ]).filter((item) => item.href !== `/${pageSlug}/`).map((item) => (
                    <Link key={item.href} href={item.href}>{item.label}</Link>
                  ))}
              <Link href="/guide/quote/#project-brief">견적 요청 전 준비사항</Link>
            </nav>
          )}

        </div>
      </section>

      {showAdminDemo ? (
      /* 직접 운영 세팅 + 공개 가능한 자체 CMS 데모 (테마 독립 네이비 밴드) */
      <section style={{ background: '#0f1f3a', padding: '64px 0' }}>
        <div className="container" style={{ maxWidth: 980 }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#7aa0ff', marginBottom: 12 }}>
              DIRECT HANDOVER
            </p>
            <h2 style={{ fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: 800, color: '#ffffff', lineHeight: 1.3, margin: '0 auto 14px', maxWidth: 760 }}>
              사이트만 넘겨드리지 않습니다 — 직접 유지보수하실 수 있게 전부 세팅해 드립니다
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.72)', lineHeight: 1.75, maxWidth: 680, margin: '0 auto', fontSize: 15.5 }}>
              메뉴별로 정리된 전용 관리 화면을 함께 세팅해 드립니다. 연락처·가격·후기·블로그까지,
              개발자 없이도 클릭 몇 번으로 직접 수정하고 게시하실 수 있습니다.
            </p>
          </div>
          <figure style={{ margin: '8px auto 0', maxWidth: 400, width: '100%' }}>
            {/* 움직임 최소화 설정에서는 영상 대신 포스터 정지 이미지를 보여 준다(globals.css .cms-demo-*) */}
            <div
              className="cms-demo-frame"
              style={{ overflow: 'hidden', borderRadius: 16, border: '1px solid rgba(255,255,255,0.12)', background: '#0a0f1c', aspectRatio: '1080 / 1350', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}
            >
              <video
                className="cms-demo-video"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                controls
                muted
                loop
                playsInline
                preload="none"
                width={1080} height={1350}
                poster="/assets/images/cms-promo-poster.webp"
                aria-label="름랩이 세팅해 드리는 콘텐츠 관리 화면 데모 영상"
              >
                <source src="/assets/videos/cms-promo.mp4" type="video/mp4" />
              </video>
            </div>
            <figcaption style={{ marginTop: 12, fontSize: 13, color: 'rgba(255,255,255,0.6)', textAlign: 'center' }}>
              름랩 자체 CMS의 공개 가능한 실제 데모 화면입니다. 고객사 사례 화면이나 성과 수치를 대신하지 않습니다.
            </figcaption>
          </figure>
          <div style={{ marginTop: 36 }}>
            <p style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: 16 }}>
              관리자 화면 미리보기
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, maxWidth: 620, margin: '0 auto' }}>
              {[
                { src: '/assets/images/admin-preview-1.jpg', cap: '글자 하나도 전화 없이 직접', alt: '관리자 화면 — 매번 개발자에게 전화할 필요 없이 직접 수정' },
                { src: '/assets/images/admin-preview-2.jpg', cap: '연락처·가격·SEO 바로 수정', alt: '관리자 화면 — 연락처·가격·메인 문구·SEO를 클릭해서 바로 수정' },
                { src: '/assets/images/admin-preview-3.jpg', cap: '블로그·후기·FAQ도 직접', alt: '관리자 화면 — 블로그·후기·FAQ도 직접 올리고 삭제' },
              ].map((s) => (
                <figure key={s.src} style={{ margin: 0 }}>
                  <img
                    src={s.src}
                    width={760}
                    height={950}
                    loading="lazy"
                    decoding="async"
                    alt={s.alt}
                    style={{ width: '100%', height: 'auto', borderRadius: 14, border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 16px 40px rgba(0,0,0,0.3)', background: '#0f1f3a' }}
                  />
                  <figcaption style={{ marginTop: 9, textAlign: 'center', fontSize: 12.5, color: 'rgba(255,255,255,0.6)' }}>{s.cap}</figcaption>
                </figure>
              ))}
            </div>
            <p style={{ textAlign: 'center', marginTop: 28 }}>
              <a
                href="/assets/admin-guide-example.html"
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-block', padding: '10px 24px', border: '1px solid rgba(255,255,255,0.35)', borderRadius: 999, fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.75)', textDecoration: 'none' }}
              >
                운영 가이드 예시 보기 →
              </a>
            </p>
          </div>
        </div>
      </section>
      ) : null}

      {(pageSlug === 'web-development' || pageSlug === 'website-agency') && <PublicWebCases view="web" />}
      <section className="sec sec-warm">
        <div className="container" style={{ maxWidth: 800 }}>
          <h2 className="sec-title" style={{ fontSize: 'clamp(22px, 3vw, 28px)', marginBottom: 20 }}>
            왜 {SITE.nameEn}인가요?
          </h2>
          <p style={{ marginBottom: 16, lineHeight: 1.75 }}>
            {seo.description}
          </p>
          <ul className="svc-list" style={{ marginTop: 24 }}>
            {(seo.whyPoints && seo.whyPoints.length > 0
              ? seo.whyPoints
              : [
                  '기획·디자인·개발·배포를 한 팀이 이어서 진행',
                  '주로 Flutter·React Native·Next.js로 작업합니다',
                  '견적·일정을 미리 공개하고, 진행 내역을 단계별로 공유합니다',
                  `사업자 ${SITE.company} · 대표 ${SITE.representative} · ${SITE.phone}`,
                ]
            ).map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>

          {seo.sections && seo.sections.length > 0 && (
            <div style={{ marginTop: 36 }}>
              {seo.sections.map((s) => (
                <div key={s.h2} style={{ marginBottom: 26 }}>
                  <h2 className="sec-title" style={{ fontSize: 'clamp(18px, 2.4vw, 22px)', marginBottom: 12 }}>
                    {s.h2}
                  </h2>
                  <p style={{ lineHeight: 1.75 }}>{s.body}</p>
                </div>
              ))}
            </div>
          )}
          {/* 검색 의도가 갈리는 지점에서 다른 서비스로 보내는 문맥 링크 (PageSeo.crossLinks) */}
          {seo.crossLinks && seo.crossLinks.length > 0 && (
            <div style={{ marginTop: 36 }}>
              {seo.crossLinks.map((c) => (
                <div
                  key={c.href}
                  style={{ borderLeft: '3px solid var(--green)', paddingLeft: 14, marginBottom: 18 }}
                >
                  <h2 className="sec-title" style={{ fontSize: 'clamp(17px, 2.2vw, 20px)', marginBottom: 8 }}>
                    {c.heading}
                  </h2>
                  <p style={{ lineHeight: 1.75, marginBottom: 8 }}>{c.note}</p>
                  <Link href={c.href} style={{ color: 'var(--green)', fontWeight: 600 }}>
                    {c.label} →
                  </Link>
                </div>
              ))}
            </div>
          )}
          {/*
            허브 → 하위 업종 페이지. 112~294개를 전부 나열하지 않고 대표 4~6개만 노출한 뒤
            인덱스 허브로 넘긴다(SEO용 링크 벽을 만들지 않기 위해서).
          */}
          {regionService && regionService.industryLinks.length > 0 && (
            <div style={{ marginTop: 36 }}>
              <h2 className="sec-title" style={{ fontSize: 'clamp(18px, 2.4vw, 22px)', marginBottom: 16 }}>
                자주 만드는 {regionService.short} 유형
              </h2>
              <div className="link-grid">
                {regionService.industryLinks.map((l) => (
                  <Link key={l.href} href={l.href}>{l.label}</Link>
                ))}
              </div>
              {regionService.industryIndex && (
                <p style={{ marginTop: 14 }}>
                  <Link href={regionService.industryIndex.href} style={{ color: 'var(--green)' }}>
                    {regionService.industryIndex.label} →
                  </Link>
                </p>
              )}
            </div>
          )}
          {regionService && (
            <div style={{ marginTop: 36 }}>
              <h2 className="sec-title" style={{ fontSize: 'clamp(18px, 2.4vw, 22px)', marginBottom: 16 }}>
                지역별 {regionService.short} 상담 안내
              </h2>
              {/* 공개 지역 서비스 링크를 안내한다. 링크가 별도 사무소나 거점을 뜻하지 않는다. */}
              <div className="link-grid">
                {REGIONS.filter((r) => INDEXED_REGION_SLUGS.has(r.slug)).map((r) => (
                  <Link key={r.slug} href={`/${regionService.slug}/${r.slug}/`}>
                    {r.full} {regionService.short}
                  </Link>
                ))}
              </div>
              <p style={{ marginTop: 14, fontSize: 14, color: 'var(--text-dim)', lineHeight: 1.7 }}>
                화성 동탄에 소재하며 수원을 포함해 화상 상담·중간 확인·소스코드 이관 기반의 비대면 협업으로
                <strong> 전국 어디서나 동일한 조건</strong>으로 진행합니다.
              </p>
            </div>
          )}
          {guides.length > 0 && (
            <div style={{ marginTop: 36 }}>
              <h2 className="sec-title" style={{ fontSize: 'clamp(18px, 2.4vw, 22px)', marginBottom: 8 }}>
                문의 전에 확인하면 좋은 가이드
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text-dim)', lineHeight: 1.7, marginBottom: 16 }}>
                비용과 기간이 어떻게 정해지는지, 진행이 어떤 순서로 이뤄지는지 먼저 보시면
                상담에서 범위를 훨씬 빨리 좁힐 수 있습니다.
              </p>
              <div className="link-grid">
                {guides.map((g) => (
                  <Link key={g.href} href={g.href}>
                    {g.label} <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>({g.kind})</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {cases.length > 0 && (
            <div style={{ marginTop: 36 }}>
              <h2 className="sec-title" style={{ fontSize: 'clamp(18px, 2.4vw, 22px)', marginBottom: 8 }}>
                관련 개발 사례
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text-dim)', lineHeight: 1.7, marginBottom: 16 }}>
                실제로 구축한 사례입니다. 고객사 요청에 따라 프로젝트명·서비스 URL은 비공개이며,
                해결한 문제와 구현 범위는 그대로 공개합니다.
              </p>
              <div className="link-grid">
                {cases.map((c) => (
                  <Link key={c.id} href={`/portfolio/${c.id}/`}>
                    {c.title} — {projectCategories(c).map((k) => CATEGORIES[k].label).join(' · ')}
                  </Link>
                ))}
              </div>
              <p style={{ marginTop: 14 }}>
                <Link href="/portfolio/" style={{ color: 'var(--green)' }}>개발 사례 전체 보기 →</Link>
              </p>
            </div>
          )}
          {seo.faqs && seo.faqs.length > 0 && (
            <div style={{ marginTop: 36 }}>
              <h2 className="sec-title" style={{ fontSize: 'clamp(18px, 2.4vw, 22px)', marginBottom: 16 }}>
                자주 묻는 질문
              </h2>
              <div className="faq-grid">
                {seo.faqs.map((f) => (
                  <div className="faq-item" key={f.q}>
                    <p className="faq-q">{f.q}</p>
                    <p className="faq-a">{f.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {related && (
            <div style={{ marginTop: 32, padding: '20px 24px', background: 'rgba(255,255,255,0.04)', borderRadius: 12, borderLeft: '3px solid var(--accent, #2f6bff)' }}>
              <p style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 8 }}>관련 글</p>
              <Link href={`/blog/${related.slug}/`} style={{ fontWeight: 600, textDecoration: 'none' }}>
                {related.title} →
              </Link>
            </div>
          )}
          <div style={{ marginTop: 40 }}>
            <p className="section-tag" style={{ marginBottom: 12 }}>주요 서비스</p>
            <div className="link-grid">
              {[
                { href: '/app-agency/', label: '앱개발 업체' },
                { href: '/website-agency/', label: '홈페이지 제작 업체' },
                { href: '/app/', label: '업종별 앱개발' },
                { href: '/mvp/', label: '앱 MVP 개발' },
                { href: '/flutter/', label: 'Flutter 앱개발' },
                { href: '/flutter-development/', label: 'Flutter Development' },
                { href: '/ai-development/', label: 'AI 외주개발' },
                { href: '/admin-page-development/', label: '관리자 페이지 개발' },
                { href: '/academy-shopping-mall/', label: '학원 쇼핑몰 제작' },
                { href: '/realestate-landing/', label: '부동산 랜딩페이지' },
                { href: '/maintenance/', label: '앱·웹 유지보수' },
                { href: '/renewal/', label: '웹사이트 리뉴얼' },
                { href: '/cafe24-limit/', label: '카페24 한계' },
                { href: '/nocode-limit/', label: '노코드 한계' },
                { href: '/source-handover/', label: '소스코드 이관' },
                { href: '/blog/', label: '블로그' },
              ]
                .filter((s) => !pageSlug || !s.href.includes(`/${pageSlug}/`))
                .map((s) => (
                  <Link key={s.href} href={s.href}>{s.label}</Link>
                ))}
            </div>
          </div>

          <div style={{ marginTop: 40, paddingTop: 28, borderTop: '1px solid rgba(0,0,0,0.08)' }}>
            <p style={{ marginBottom: 16, lineHeight: 1.75 }}>
              기능 범위를 듣고 예상 비용과 일정을 먼저 알려 드립니다. 기획서가 없어도
              만들려는 서비스와 꼭 필요한 기능 한두 가지만 있으면 상담을 시작할 수 있습니다.
            </p>
            <div className="hero-btns" style={{ flexWrap: 'wrap' }}>
              <a href={SITE.phoneHref} className="btn-primary" data-analytics="cta_service_call_bottom">
                📞 {regionService ? regionService.ctaLabel : '전화 상담'}
              </a>
              <a
                href={SITE.kakaoChannel}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
                data-analytics="cta_service_kakao_bottom"
                style={{ background: '#FEE500', color: '#191919', fontWeight: 700 }}
              >
                💬 카카오톡 상담
              </a>
              <Link href="/#pricing" className="btn-secondary" data-analytics="cta_service_pricing">
                패키지 요금 보기
              </Link>
            </div>
          </div>

          <div style={{ marginTop: 32 }}>
            <Link href="/" className="btn-light">
              ← 메인으로
            </Link>
          </div>
        </div>
      </section>

      {/* 본문과의 48px 간격은 원래 푸터가 갖고 있었다 — 협력사 섹션이 푸터 위로 들어오며 섹션 쪽으로 옮겼다 */}
      <TossPartnerSection style={{ marginTop: 48 }} />
      <DeliveryEvidence path={pageSlug ? `/${pageSlug}/` : '/'} />
      <PublicPageReview path={pageSlug ? `/${pageSlug}/` : '/'} />
      <footer className="footer">
        <div className="container">
          <p className="footer-info">
            상호: {SITE.legalName} <span>|</span> 대표자: {SITE.representative} <span>|</span> 사업자등록번호: {SITE.bizNo}
            <br />
            주소: {SITE.address}
            <br />
            전화:{' '}
            <a href={SITE.phoneHref} style={{ color: 'var(--text-dim)' }}>{SITE.phone}</a> <span>|</span>{' '}
            휴대전화: <a href={SITE.mobileHref} style={{ color: 'var(--text-dim)' }}>{SITE.mobile}</a> <span>|</span>{' '}
            이메일:{' '}
            <a href={`mailto:${SITE.email}`} style={{ color: 'var(--text-dim)' }}>{SITE.email}</a>
            <br />© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
    </>
  );
}
