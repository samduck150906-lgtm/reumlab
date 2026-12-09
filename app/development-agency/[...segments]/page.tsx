import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AgencyArticle from '@/components/development-agency/AgencyArticle';
import AgencyCategoryHub from '@/components/development-agency/AgencyCategoryHub';
import { agencyPages, agencyReviewPages } from '@/lib/development-agency/catalog';
import { AGENCY_CATEGORIES, agencyCategory, agencyCategoryHref } from '@/lib/development-agency/categories';
import { agencyMetadata } from '@/lib/development-agency/metadata';
import { AGENCY_DOMAIN, agencySlugFromSegments } from '@/lib/development-agency/types';
import { SITE } from '@/lib/seo';

type Props = { params: Promise<{ segments: string[] }> };
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    // 범위별 하위 허브 — /development-agency/<key>/ (lib/development-agency/categories.ts)
    ...AGENCY_CATEGORIES.map((c) => ({ segments: [c.key] })),
    ...[...agencyPages, ...agencyReviewPages].map((page) => ({ segments: page.slug.split('/') })),
  ];
}

function findCategory(segments: string[]) {
  return segments.length === 1 ? agencyCategory(segments[0]) : undefined;
}

const liveBySlug = new Map(agencyPages.map(page => [page.slug, page]));
const reviewBySlug = new Map(agencyReviewPages.map(page => [page.slug, page]));
function findPage(segments: string[]) {
  const slug = agencySlugFromSegments(segments);
  if (!slug) return undefined;
  const page = liveBySlug.get(slug);
  if (page) return { page, indexable: true };
  const review = reviewBySlug.get(slug);
  return review ? { page: review, indexable: false } : undefined;
}

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const category = findCategory(params.segments);
  if (category) {
    const url = `${AGENCY_DOMAIN}${agencyCategoryHref(category)}`;
    return {
      title: { absolute: category.title },
      description: category.description,
      alternates: { canonical: url },
      robots: { index: true, follow: true },
      openGraph: {
        type: 'website', locale: 'ko_KR', siteName: SITE.name, url,
        title: category.title, description: category.description,
        images: [{ url: SITE.defaultOgImage, width: 1200, height: 630, alt: '름랩 REUMLAB' }],
      },
      twitter: { card: 'summary_large_image', title: category.title, description: category.description, images: [SITE.defaultOgImage] },
    };
  }
  const result = findPage(params.segments);
  if (!result) notFound();
  return agencyMetadata(result.page, result.indexable);
}

export default async function DevelopmentAgencyPage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const category = findCategory(params.segments);
  if (category) return <AgencyCategoryHub category={category} />;
  const result = findPage(params.segments);
  if (!result) notFound();
  if (!result.indexable) {
    const parent = agencyCategory(result.page.release!.parentHubSlug);
    return <main className="dynamic-page">
      <h1>공개 내용을 검수하고 있습니다</h1>
      <p><a href={parent ? agencyCategoryHref(parent) : '/development-agency/'}>개발 범위 안내에서 관련 자료 확인하기</a></p>
    </main>;
  }
  return <AgencyArticle page={result.page} />;
}
