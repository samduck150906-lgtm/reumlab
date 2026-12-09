import { IndustryPublicWebCase } from '@/components/PublicWebCases';
import PublicPageReview from '@/components/PublicPageReview';
import type { Metadata } from 'next';
import Link from '@/components/SiteLink';
import { notFound } from 'next/navigation';
import { SITE } from '@/lib/seo';
import {
  WEBSITE_INDUSTRIES,
  getWebsiteIndustry,
  websiteCanonical,
  websiteTitle,
  websiteDescription,
  websiteDecision,
  buildWebsiteContent,
} from '@/lib/website-industries';
import { robotsFor } from '@/lib/index-quality';
import { IndustryServiceJsonLd } from '@/components/JsonLd';
import BusinessFooter from '@/components/BusinessFooter';
import { ctaPrimary, operatorNote } from '@/lib/voice';
import { pickSiblings } from '@/lib/sibling-picker';
import { getSeoWebsiteIndustryByExistingSlug } from '@/lib/seo-website';
import SeoWebsiteIndustryEnhancement from '@/components/SeoWebsiteIndustryEnhancement';
import { WEBSITE_SERVICE_FAMILY } from '@/lib/website-editorial';
import { getIndustry } from '@/lib/industries';
import { hasCost } from '@/lib/cost';
import { hasSolution } from '@/lib/solution';

type Props = { params: Promise<{ industry: string }> };

export function generateStaticParams() {
  return WEBSITE_INDUSTRIES.map((d) => ({ industry: d.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const d = getWebsiteIndustry(params.industry);
  if (!d) notFound();

  const title = websiteTitle(d);
  const description = websiteDescription(d);
  const canonical = websiteCanonical(d.slug);

  return {
    metadataBase: new URL(SITE.domain),
    title: { absolute: title },
    description,
    keywords: [
      `${d.ko} 홈페이지 제작`,
      `${d.ko} 홈페이지`,
      `${d.ko}홈페이지`,
      `${d.ko} 홈페이지 제작 비용`,
      `${d.ko} 홈페이지 제작 업체`,
      '홈페이지 제작',
      '홈페이지 제작 비용',
      '반응형 홈페이지 제작',
    ],
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: 'ko_KR',
      url: canonical,
      siteName: SITE.name,
      title,
      description,
      images: [{ url: SITE.defaultOgImage, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [SITE.defaultOgImage] },
    // 색인 품질 게이트: 80점↑만 index (사이트맵과 동일 판정)
    robots: robotsFor(websiteDecision(d.slug)!),
  };
}

export default async function WebsiteIndustryPage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const d = getWebsiteIndustry(params.industry);
  if (!d) notFound();

  const c = buildWebsiteContent(d);
  const canonical = websiteCanonical(d.slug);
  const crumbs = [
    { name: '홈', url: `${SITE.domain}/` },
    { name: '업종별 홈페이지 제작', url: `${SITE.domain}/website/` },
    { name: `${d.ko} 홈페이지 제작`, url: canonical },
  ];
  const others = pickSiblings(WEBSITE_INDUSTRIES, d.slug, 8);
  const seoWebsiteProfile = getSeoWebsiteIndustryByExistingSlug(d.slug);
  const serviceSlug = WEBSITE_SERVICE_FAMILY[d.slug];
  const relatedService = serviceSlug ? getIndustry(serviceSlug) : undefined;
  const hasScopeTable = websiteDecision(d.slug)?.inSitemap === true;
  const showQuote = hasScopeTable || ['cheongsoeobche', 'kwigseobiseu', 'banchangage'].includes(d.slug);
  const scopeRows = [
    {
      label: '제작 전에 준비할 사진·자료',
      detail: `${c.editorial.materials} 자료를 준비합니다. 공개 권한이 확인된 실제 자료만 쓰고, 부족한 사진은 촬영할 대상부터 정합니다.`,
    },
    {
      label: '운영자가 갱신할 정보',
      detail: `수정 대상은 ${c.editorial.maintain}입니다. 항목별 담당자와 갱신 시점을 정하고, 바뀐 조건이 소개·문의 안내에도 함께 반영되게 구성합니다.`,
    },
    {
      label: '소개 홈페이지와 업무 시스템의 범위',
      detail: `${c.editorial.system} 기능은 사용자 권한·데이터·업무 규칙이 필요한 별도 구축 범위입니다. 홈페이지 기본 패키지에 포함되지 않으며, 기존 서비스로 연결할지 별도 화면을 만들지 정한 뒤 비용을 구분합니다.`,
    },
  ];

  return (
    <>
      <IndustryServiceJsonLd
        name={`${d.ko} 홈페이지 제작`}
        serviceType="웹사이트 개발"
        description={`${d.ko} 홈페이지 제작 — 페이지 구성·검색 노출·비용. 소스코드 이관·직접 수정 안내. 선택 유지보수·외부 실비 별도.`}
        url={canonical}
        faqs={c.faqs}
        crumbs={crumbs}
      />
      <main>
        <article className="dynamic-page">
          <nav className="breadcrumb" aria-label="breadcrumb">
            <Link href="/">홈</Link>
            {' / '}
            <Link href="/website">업종별 홈페이지 제작</Link>
            {' / '}
            <span>{d.ko} 홈페이지 제작</span>
          </nav>

          <div className="section-inner">
            <p className="section-tag">업종별 홈페이지 제작 · 안내·문의 설계</p>
            <h1 className="section-title" style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.1rem)' }}>
              {d.ko} 홈페이지 제작
            </h1>
            <p className="hub-intro">{c.intro}</p>
            {d.slug === 'aebgaebaleobche' && (
              <p className="hub-intro" style={{ marginTop: 12 }}>
                이 페이지는 앱개발 회사의 소개 홈페이지를 만드는 안내입니다. 앱 제작을 맡길 업체를 찾고 있다면{' '}
                <Link href="/app-agency/">앱개발 업체 선택 기준과 비용 안내</Link>를 확인하세요.
              </p>
            )}
            <p className="hub-intro" style={{ marginTop: 12, fontSize: '0.95rem', color: 'var(--muted, #667085)', borderLeft: '3px solid var(--green)', paddingLeft: 12 }}>
              {operatorNote('web-' + d.slug)}
            </p>
            <h2 className="section-title" style={{ fontSize: '1.3rem', marginTop: 28 }}>{d.ko} 홈페이지가 바꾸는 것</h2>
            <p className="hub-intro">{c.why}</p>

            <div className="cta-buttons" style={{ marginTop: 24 }}>
              {showQuote && (
                <a href="/#quote-form" data-seo-open-form className="btn-primary" data-analytics="cta_website_quote">
                  {d.ko} 홈페이지 견적 문의
                </a>
              )}
              <a href={SITE.phoneHref} className="btn-primary" data-analytics="cta_website_call">
                📞 {SITE.phone} 제작 상담
              </a>
              <a href={`mailto:${SITE.email}`} className="btn-outline" data-analytics="cta_website_email">
                ✉️ 이메일 문의
              </a>
            </div>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{d.ko} 홈페이지 페이지 구성</h2>
            <ul className="hub-intro" style={{ marginTop: 8, paddingLeft: 18, lineHeight: 2 }}>
              {c.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>방문자가 문의까지 가는 흐름</h2>
            <ol className="hub-intro" style={{ marginTop: 8, paddingLeft: 22, lineHeight: 2 }}>
              {c.journey.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{d.ko}에 맞는 제작 범위</h2>
            <ul className="hub-intro" style={{ marginTop: 8, paddingLeft: 18, lineHeight: 2 }}>
              {c.scope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="hub-intro" style={{ marginTop: 16 }}><strong>제작 비용·기간</strong> — {c.priceLine}</p>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{d.ko} 홈페이지에서 자주 놓치는 점</h2>
            <p className="hub-intro">{c.pitfalls}</p>
          </div>

          {hasScopeTable ? (
            <section className="section-inner" aria-labelledby="website-scope-heading" style={{ paddingTop: 8 }}>
              <h2 id="website-scope-heading" className="section-title" style={{ fontSize: '1.3rem' }}>견적서에서 비교할 제작 범위</h2>
              <div className="guide-table-wrap" role="region" aria-labelledby="website-scope-heading" tabIndex={0}>
                <table className="guide-table" data-website-scope-table>
                  <caption>{d.ko} 홈페이지의 자료 준비·운영·별도 개발 범위</caption>
                  <thead><tr><th scope="col">확인 항목</th><th scope="col">견적에 적을 내용</th></tr></thead>
                  <tbody>
                    {scopeRows.map(({ label, detail }) => (
                      <tr key={label}><th scope="row">{label}</th><td>{detail}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="hub-intro" style={{ marginTop: 12 }}>
                <Link href="/guide/quote/#compare-two-estimates">같은 검수 조건으로 두 업체 견적 비교하기</Link>
              </p>
            </section>
          ) : scopeRows.map(({ label, detail }) => (
            <div key={label} className="section-inner" style={{ paddingTop: 8 }}>
              <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{label}</h2>
              <p className="hub-intro">{detail}</p>
            </div>
          ))}

          {seoWebsiteProfile ? <SeoWebsiteIndustryEnhancement profile={seoWebsiteProfile} /> : null}

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{d.ko} 정보를 검색에서 이해할 수 있도록</h2>
            <p className="hub-intro">{c.searchLine}</p>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{d.ko} 홈페이지, 어떻게 문의로 이어지나</h2>
            <p className="hub-intro">{c.scenario}</p>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{d.ko} 홈페이지 제작 자주 묻는 질문</h2>
            <div className="faq-grid">
              {c.faqs.map((f) => (
                <div className="faq-item" key={f.q}>
                  <p className="faq-q">{f.q}</p>
                  <p className="faq-a">{f.a}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.15rem' }}>함께 보면 좋은 서비스</h2>
            <div className="link-grid">
              <Link href="/web-development/">웹사이트 제작 — 패키지·프로세스</Link>
              <Link href="/website-agency/">홈페이지 제작 업체 — 선택 기준·비용</Link>
              <Link href="/seo-website/">검색 잘되는 홈페이지 제작 — 검색·문의 구조</Link>
              <Link href="/app-development/">앱개발 — 앱까지 필요할 때</Link>
              {relatedService && (
                <>
                  <Link href={`/app/${relatedService.slug}/`}>{relatedService.ko} 앱 — 사용자·운영자 기능</Link>
                  {hasCost(relatedService.slug) && <Link href={`/cost/${relatedService.slug}/`}>{relatedService.ko} 앱·시스템 비용 — 범위별 견적</Link>}
                  {hasSolution(relatedService.slug) && <Link href={`/solution/${relatedService.slug}/`}>{relatedService.ko} 솔루션 — 운영 데이터·도입</Link>}
                </>
              )}
              {/* 검색 의도가 맞닿은 전용 서비스로 컨텍스트 내부링크 */}
              {d.category === 'education' && (
                <Link href="/academy-shopping-mall/">학원 쇼핑몰 제작 — 수강신청·결제 구축</Link>
              )}
              {d.category === 'realestate' && (
                <Link href="/realestate-landing/">부동산 랜딩페이지 — 분양·매물 문의 전환형</Link>
              )}
              <Link href="/website/">업종별 홈페이지 제작 전체 보기</Link>
            </div>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.15rem' }}>다른 업종 홈페이지 제작</h2>
            <div className="link-grid">
              {others.map((x) => (
                <Link key={x.slug} href={`/website/${x.slug}/`}>{x.ko} 홈페이지 제작</Link>
              ))}
            </div>
          </div>

          <div className="cta" style={{ marginTop: 24 }}>
            <h2 className="section-title" style={{ fontSize: '1.15rem' }}>{d.ko} 홈페이지, 꼭 필요한 페이지부터 시작하세요</h2>
            <p className="hub-intro">{c.cta} 확정된 제작 범위는 정액으로 진행하며 선택 유지보수·외부 실비는 별도입니다.</p>
            <div className="cta-buttons">
              <a href={SITE.phoneHref} className="btn-primary" data-analytics="cta_website_call_bottom">
                {ctaPrimary('web-' + d.slug)}
              </a>
              <Link href="/#pricing" className="btn-outline" data-analytics="cta_website_pricing">
                패키지 요금 보기
              </Link>
            </div>
          </div>
        </article>
        <IndustryPublicWebCase path={`/website/${params.industry}/`} />
        <PublicPageReview path={`/website/${params.industry}/`} />
      </main>
      <BusinessFooter topExtra={<Link href="/web-development">← 웹사이트 제작 서비스로</Link>} />
    </>
  );
}
