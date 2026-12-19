import { IndustryPublicWebCase } from '@/components/PublicWebCases';
import PublicPageReview from '@/components/PublicPageReview';
import type { Metadata } from 'next';
import Link from '@/components/SiteLink';
import { notFound } from 'next/navigation';
import { SITE } from '@/lib/seo';
import { INDUSTRIES, getIndustry, industryCanonical, industryDecision , industryTitle, industryDescription } from '@/lib/industries';
import { robotsFor } from '@/lib/index-quality';
import { IndustryServiceJsonLd } from '@/components/JsonLd';
import BusinessFooter from '@/components/BusinessFooter';
import { hasCost } from '@/lib/cost';
import { hasSolution, getSolution } from '@/lib/solution';
import IndustryOperationalContent from '@/components/IndustryOperationalContent';
import { getGuide, guideDecision } from '@/lib/guides';
import { systemsForIndustry } from '@/lib/systems';
import { ctaPrimary, ctaSecondary, operatorNote } from '@/lib/voice';
import { getDeepDive } from '@/lib/deep-dive';
import { pickSiblings } from '@/lib/sibling-picker';

type Props = { params: Promise<{ industry: string }> };

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ industry: i.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const ind = getIndustry(params.industry);
  if (!ind) notFound();

  // 색인 게이트(industryDecision)와 같은 문자열을 쓴다 — lib/industries.ts 단일 출처.
  const title = industryTitle(ind.slug);
  const description = industryDescription(ind.slug);
  const canonical = industryCanonical(ind.slug);

  return {
    metadataBase: new URL(SITE.domain),
    title: { absolute: title },
    description,
    keywords: [ind.keyword, `${ind.ko} 앱`, `${ind.ko} 앱 제작`, 'MVP 개발', '앱개발 외주', '소스코드 이관'],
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
    robots: robotsFor(industryDecision(ind.slug)!),
  };
}

export default async function IndustryPage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const ind = getIndustry(params.industry);
  if (!ind) notFound();

  const canonical = industryCanonical(ind.slug);
  const crumbs = [
    { name: '홈', url: `${SITE.domain}/` },
    { name: '업종별 앱개발', url: `${SITE.domain}/app-development/` },
    { name: ind.keyword, url: canonical },
  ];
  const others = pickSiblings(INDUSTRIES, ind.slug, 8);
  // 기능/시스템 축으로 넘어가는 문맥 앵커 — /system 페이지가 고아로 뜨지 않게 한다.
  const guide = getGuide(`${ind.slug}-app-guide`);
  const relatedSystems = systemsForIndustry(ind.slug);
  const deep = getDeepDive(ind.slug);
  const solution = getSolution(ind.slug);
  const quoteLabels: Readonly<Record<string, string>> = {
    'party-room': '파티룸 예약·결제 앱 견적 문의',
    'cooking-class': '쿠킹클래스 예약 앱 견적 문의',
    grocery: '동네마트 장보기 앱 견적 문의',
    dental: '치과 예약·문진 앱 견적 문의',
    'music-academy': '음악학원 예약·출결 앱 견적 문의',
  };
  const quoteLabel = quoteLabels[ind.slug];
  const quoteLink = ['party-room', 'cooking-class'].includes(ind.slug) ? (
    <a className="btn-primary" href={`/?quote=${ind.slug}#quote-form`} data-analytics="cta_industry_quote">
      {quoteLabel}
    </a>
  ) : quoteLabel ? (
    <a className="btn-primary" href="/#quote-form" data-seo-open-form data-analytics="cta_industry_quote">
      {quoteLabel}
    </a>
  ) : null;

  return (
    <>
      <IndustryServiceJsonLd
        name={ind.keyword}
        serviceType="모바일 앱 개발"
        description={`${ind.keyword} — ${ind.coreFeatures}. ${ind.ko} 운영에 필요한 핵심 기능 MVP. 소스코드 이관 포함.`}
        url={canonical}
        faqs={ind.faqs}
        crumbs={crumbs}
      />
      <main>
        <article className="dynamic-page">
          <nav className="breadcrumb" aria-label="breadcrumb">
            <Link href="/">홈</Link>
            {' / '}
            <Link href="/app-development">앱개발</Link>
            {' / '}
            <span>{ind.ko}</span>
          </nav>

          <div className="section-inner">
            <p className="section-tag">업종 × 앱개발</p>
            <h1 className="section-title" style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.1rem)' }}>
              {ind.keyword}
            </h1>
            {quoteLink && <div className="cta-buttons">{quoteLink}</div>}
            <p className="hub-intro" style={{ fontWeight: 600, color: 'var(--green)' }}>
              핵심 기능: {ind.coreFeatures}
            </p>
            <p className="hub-intro">{ind.intro}</p>
            {ind.slug === 'party-room' && (
              <p className="hub-intro">
                네이버 예약·전화 문의를 이미 받고 있다면 한 공간의 예약 시간을 어디에서 확정할지 먼저 정하세요.
                청소 시간과 보증금 반환 규칙까지 포함해 <Link href="/cost/party-room/">파티룸 예약 앱 견적 기준</Link>을 비교할 수 있습니다.
              </p>
            )}
            {ind.slug === 'cooking-class' && (
              <p className="hub-intro">
                견적을 받기 전 회차당 정원과 최소 진행 인원, 신청 마감일, 재료 준비 뒤 취소 기준을 정하세요.
                최소 인원 미달 시 대체 회차로 옮길지와 예약금을 어떤 방식으로 환불할지도 관리자 화면 범위를 결정합니다.
              </p>
            )}
            <p className="hub-intro" style={{ marginTop: 12, fontSize: '0.95rem', color: 'var(--muted, #667085)', borderLeft: '3px solid var(--green)', paddingLeft: 12 }}>
              {operatorNote(ind.slug)}
            </p>

            <div className="cta-buttons" style={{ marginTop: 24 }}>
              <a href={SITE.phoneHref} className="btn-primary" data-analytics="cta_industry_call">
                📞 {SITE.phone} 전화 상담
              </a>
              <a href={`mailto:${SITE.email}`} className="btn-outline" data-analytics="cta_industry_email">
                ✉️ 이메일 문의
              </a>
            </div>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{ind.ko} 앱 핵심 기능</h2>
            <ul className="hub-intro" style={{ marginTop: 8, paddingLeft: 18, lineHeight: 2 }}>
              {ind.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p className="hub-intro" style={{ marginTop: 16 }}><strong>예상 비용</strong> — {ind.costRange}</p>
            {hasCost(ind.slug) && (
              <p className="hub-intro" style={{ marginTop: 8 }}>
                <Link href={`/cost/${ind.slug}/`}>💰 {ind.ko} 앱 개발 비용 자세히 보기 (가격대·비용 요인·절감 방법)</Link>
              </p>
            )}
            {hasSolution(ind.slug) && (
              <p className="hub-intro" style={{ marginTop: 6 }}>
                <Link href={`/solution/${ind.slug}/`}>🧩 {ind.ko} 솔루션 구축 보기 (기능 모듈·기술 스택·연동·도입 단계)</Link>
              </p>
            )}
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{ind.ko} 운영 시나리오 예시</h2>
            <p className="hub-intro" style={{ marginBottom: 12 }}>다음은 도입을 검토할 때의 설계 예시입니다. 문의 감소·재방문 등 운영 효과는 도입 전후의 실제 자료로 확인해야 하며, 특정 고객의 실적이나 보장된 성과를 뜻하지 않습니다.</p>
            <p className="hub-intro">{ind.scenario}</p>
            {ind.benefits && <p className="hub-intro" style={{ marginTop: 14 }}>{ind.benefits}</p>}
          </div>

          <IndustryOperationalContent slug={ind.slug} kind="app" firstPhase={solution?.roadmap[0]?.detail} laterPhases={solution?.roadmap.slice(1).map((p) => p.detail)} />

          {deep && (
            <div className="section-inner" style={{ paddingTop: 16 }}>
              <p className="hub-intro" style={{ fontSize: '1.02rem', lineHeight: 1.9 }}>{deep.lead}</p>
              {deep.sections.map((s, i) => (
                <div key={s.h} style={{ marginTop: i === 0 ? 20 : 26 }}>
                  <h2 className="section-title" style={{ fontSize: '1.18rem', marginBottom: 8 }}>{s.h}</h2>
                  <p className="hub-intro" style={{ lineHeight: 1.9 }}>{s.body}</p>
                </div>
              ))}
              <aside
                style={{
                  marginTop: 26,
                  padding: '16px 18px',
                  background: 'var(--surface, #f6f8f7)',
                  borderRadius: 10,
                  borderLeft: '4px solid var(--green)',
                }}
              >
                <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: 'var(--green)' }}>도입 전 판단 기준</p>
                <p className="hub-intro" style={{ margin: '6px 0 0', lineHeight: 1.85 }}>{deep.changed}</p>
              </aside>
            </div>
          )}

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>{ind.ko} 앱 개발 자주 묻는 질문</h2>
            <div className="faq-grid">
              {ind.faqs.map((f) => (
                <div className="faq-item" key={f.q}>
                  <p className="faq-q">{f.q}</p>
                  <p className="faq-a">{f.a}</p>
                </div>
              ))}
            </div>
          </div>

          {relatedSystems.length > 0 && (
            <div className="section-inner" style={{ paddingTop: 8 }}>
              <h2 className="section-title" style={{ fontSize: '1.15rem' }}>이 업종에서 자주 함께 찾는 기능</h2>
              <div className="link-grid">
                {relatedSystems.map((sys) => (
                  <Link key={sys.slug} href={`/system/${sys.slug}/`}>{sys.primary}</Link>
                ))}
              </div>
            </div>
          )}

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.15rem' }}>함께 보면 좋은 서비스</h2>
            <div className="link-grid">
              {guide && guideDecision(guide.slug)?.shouldIndex && (
                <Link href={`/guide/${guide.slug}/`}>{guide.h1}</Link>
              )}
              <Link href="/app-agency/">앱개발 업체 — 견적·업체 선택 기준</Link>
              <Link href="/admin-page-development/">관리자 페이지 개발</Link>
              <Link href="/mvp/">MVP 개발</Link>
              <Link href="/maintenance/">앱·웹 유지보수</Link>
              <Link href="/source-handover/">소스코드 이관</Link>
              {(params.industry === 'academy' || params.industry.endsWith('-academy')) && (
                <Link href="/academy-shopping-mall/">학원 쇼핑몰 제작 — 수강신청·결제</Link>
              )}
              {params.industry === 'realestate' && (
                <Link href="/realestate-landing/">부동산 랜딩페이지 — 문의 전환형</Link>
              )}
              <Link href="/app/">업종별 앱개발 전체 보기</Link>
            </div>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.15rem' }}>다른 업종 앱개발</h2>
            <div className="link-grid">
              {others.map((i) => (
                <Link key={i.slug} href={`/app/${i.slug}/`}>{i.ko} 앱 개발</Link>
              ))}
            </div>
          </div>

          <div className="cta" style={{ marginTop: 24 }}>
            <h2 className="section-title" style={{ fontSize: '1.15rem' }}>{ind.ko} 앱, 핵심부터 시작하세요</h2>
            <p className="hub-intro">기획서가 없어도 핵심 기능 한두 가지만 있으면 상담을 시작할 수 있습니다.</p>
            <div className="cta-buttons">
              {quoteLink}
              <a href={SITE.phoneHref} className={quoteLink ? 'btn-outline' : 'btn-primary'} data-analytics="cta_industry_call_bottom">
                {ctaPrimary(ind.slug)}
              </a>
              <Link href="/#pricing" className="btn-outline" data-analytics="cta_industry_pricing">
                {ctaSecondary(ind.slug)}
              </Link>
            </div>
          </div>
        </article>
        <IndustryPublicWebCase path={`/app/${params.industry}/`} />
        <PublicPageReview path={`/app/${params.industry}/`} />
      </main>
      <BusinessFooter topExtra={<Link href="/app-development">← 앱개발 서비스로</Link>} />
    </>
  );
}
