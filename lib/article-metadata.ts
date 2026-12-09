import type { Metadata } from 'next';
import { SITE } from './seo';

type ArticleMetadata = {
  title: string;
  description: string;
  canonical: string;
  publishedAt: string;
  updatedAt?: string;
  keywords?: string[];
  imageAlt?: string;
  robots: Metadata['robots'];
};

export function articleMetadata(article: ArticleMetadata): Metadata {
  const { title, description, canonical, publishedAt, updatedAt, keywords, robots } = article;
  return {
    metadataBase: new URL(SITE.domain),
    title: { absolute: `${title} | ${SITE.name}` },
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      type: 'article', locale: 'ko_KR', url: canonical, siteName: SITE.name, title, description,
      publishedTime: publishedAt,
      modifiedTime: updatedAt || publishedAt,
      images: [{ url: SITE.defaultOgImage, width: 1200, height: 630, alt: article.imageAlt ?? title }],
    },
    twitter: { card: 'summary_large_image', title, description: description.slice(0, 200), images: [SITE.defaultOgImage] },
    robots,
  };
}
