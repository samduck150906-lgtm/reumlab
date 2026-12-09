import PublicPageReview from '@/components/PublicPageReview';
import Link from '@/components/SiteLink';
import {
  getSite,
  getHubBySlug,
  getHubBodyTemplate,
  getKeywordBySlug,
  getLandingBySlug,
  landingRedirectTarget,
} from '../lib/data';
import { getHubContent } from '../lib/hub-content';
import { buildLandingMeta } from '../lib/search-intent';
import BusinessFooter from './BusinessFooter';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://reumlab.com';

/**
 * 허브의 랜딩 카드 목록.
 *
 * 예전에는 키워드 변형마다 카드를 하나씩 그렸다. 변형 랜딩 다수가 대표 랜딩으로 301 통합된 뒤에도
 * 카드는 남아, "쇼핑몰제작 개발비 / 견적문의 / 비용상담 / 외주비"처럼 이름만 다른 카드 여러 장이
 * 같은 URL을 가리켰고, 설명은 "쇼핑몰제작 견적문의 문의하세요."같은 원본 데이터 문구 그대로였다.
 * → 실제 목적지(href) 기준으로 한 장만 남기고, 설명은 목적지 랜딩이 실제로 쓰는 메타 설명을 쓴다.
 */
export function hubCards(landingSlugs) {
  const seen = new Set();
  const cards = [];
  for (const slug of landingSlugs) {
    // 앱 pSEO로 통합된 랜딩은 301 홉 없이 대상 페이지로 직접 링크
    const href = landingRedirectTarget(slug) || `/l/${slug}/`;
    if (seen.has(href)) continue;
    seen.add(href);
    const targetSlug = href.startsWith('/l/') ? href.split('/')[2] : null;
    const target = targetSlug ? getLandingBySlug(targetSlug) : null;
    const keyword = target ? getKeywordBySlug(target.slug) : getKeywordBySlug(slug);
    const description = target
      ? buildLandingMeta({
          keyword: target.keyword,
          serviceKo: target.serviceKo || target.keyword,
          intentKey: target.intentKey,
          svcType: target.svcType,
          regionKo: target.regionKo,
          industryKo: target.industryKo,
          slug: target.slug,
        }).description
      : '견적·상담 안내';
    cards.push({ slug, href, keyword, description });
  }
  return cards;
}

export default function HubPage({ hubSlug }) {
  const site = getSite();
  const hub = getHubBySlug(hubSlug);
  if (!hub) return null;

  const content = getHubContent(hubSlug);
  const bodyText = (content && content.intro) || getHubBodyTemplate(hub);
  const tel = `tel:${String(site.tel || '').replace(/-/g, '')}`;
  const mail = `mailto:${site.email}`;
  /*
    중복 허브로 통합된 쪽의 랜딩도 함께 싣는다.

    /h/mobile-app/ 은 canonical 이 /h/app-dev/ 를 가리키는 중복 허브라 noindex 다.
    그런데 그 밑의 색인 랜딩 8개(/l/mobile-app-*)는 이 허브에서만 링크되고 있어서,
    "색인 대상인데 도달 경로가 noindex 페이지뿐"인 상태였다(홈에서 도달 불가).
    canonical 을 흡수한 대표 허브가 링크도 함께 흡수해야 링크 그래프와 색인 판정이 어긋나지 않는다.
    표는 app/h/[hubSlug]/page.js 의 DUP_HUB_CANONICAL 과 같아야 한다.
  */
  const DUP_HUB_CANONICAL = { 'mobile-app': 'app-dev' };
  const absorbed = Object.entries(DUP_HUB_CANONICAL)
    .filter(([, canonical]) => canonical === hubSlug)
    .flatMap(([dup]) => getHubBySlug(dup)?.landings || []);
  const landings = [...new Set([...(hub.landings || []), ...absorbed])].slice(0, 60);

  return (
    <>
      <main className="bg-white font-sans text-slate-800">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 px-5 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl"
        />
        <div className="relative mx-auto max-w-4xl text-center">
          <nav className="mb-6 text-sm text-slate-400">
            <Link href="/" className="hover:text-slate-200">홈</Link>
            <span className="mx-2">/</span>
            <span className="text-slate-300">{hub.ko}</span>
          </nav>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-sky-300 ring-1 ring-white/15">
            키워드별 견적·상담
          </span>
          <h1 className="mt-6 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {hub.ko}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {bodyText || `${hub.ko} 관련 키워드별 상담 페이지를 모았습니다. 원하는 항목에서 바로 견적·상담을 받아 보세요.`}
          </p>
          {hubSlug === 'suwon-app-dev' && (
            <Link href="/app-development/suwon/" className="mt-5 inline-block font-semibold text-white underline underline-offset-4">
              수원 앱개발 서비스·제작 비용 안내
            </Link>
          )}
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href={tel} className="inline-flex items-center gap-2 rounded-xl bg-accent-deep px-7 py-4 text-base font-bold text-white shadow-lg transition-all hover:bg-accent-darker">
              📞 {site.tel} 전화 상담
            </a>
            <a href={mail} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-7 py-4 text-base font-bold text-white ring-1 ring-white/20 transition-all hover:bg-white/15">
              ✉️ 이메일 문의
            </a>
          </div>
        </div>
      </section>

      {/* ── 키워드 그리드 ── */}
      <section className="px-5 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <span className="text-sm font-bold uppercase tracking-wide text-accent-deep">EXPLORE</span>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            {hub.ko} 관련 견적·상담 페이지
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hubCards(landings).map(({ slug, href, keyword, description }) => {
              return (
                <Link
                  key={slug}
                  href={href}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-card-hover"
                >
                  <div>
                    <p className="text-[15px] font-bold text-navy-900">{keyword}</p>
                    <p className="mt-1 text-xs text-slate-500">{description}</p>
                  </div>
                  <span className="flex-none text-accent transition-transform group-hover:translate-x-1">→</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 업종/지역 고유 본문 + FAQ (색인 허브 심화) ── */}
      {content ? (
        <section className="px-5 pb-4 sm:px-6">
          <div className="mx-auto max-w-3xl">
            {content.sections.map((s) => (
              <div key={s.h} className="mb-9">
                <h2 className="font-display text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                  {s.h}
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-600 sm:text-base">
                  {s.body}
                </p>
              </div>
            ))}

            {content.relatedLinks?.length > 0 && (
              <ul className="space-y-3 text-sm text-accent-deep">
                {content.relatedLinks.map(({ href, label }) => (
                  <li key={href}><Link href={href} className="underline underline-offset-4">{label} →</Link></li>
                ))}
              </ul>
            )}

            <h2 className="mt-12 font-display text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
              자주 묻는 질문
            </h2>
            <div className="mt-5 space-y-4">
              {content.faqs.map((f) => (
                <div key={f.q} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                  <p className="text-[15px] font-bold text-navy-900">{f.q}</p>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ── 최종 CTA ── */}
      <section className="bg-gradient-to-br from-accent to-accent-deep px-5 py-16 text-center sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {hub.ko} 견적, 지금 문의하세요
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
            전화·이메일로 편하게 상담받아 보세요. 가능 여부와 예상 비용·일정을 솔직하게 안내드립니다.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={tel} className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-base font-bold text-accent-deep shadow-lg transition-transform hover:-translate-y-0.5">
              📞 {site.tel} 전화 상담
            </a>
            <a href={mail} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-7 py-4 text-base font-bold text-white ring-1 ring-white/40 transition-all hover:bg-white/25">
              ✉️ 이메일 문의
            </a>
          </div>
        </div>
      </section>

        <PublicPageReview path={`/h/${hubSlug}/`} />
      </main>
      <BusinessFooter />
    </>
  );
}
