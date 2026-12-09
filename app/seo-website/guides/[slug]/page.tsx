import PublicPageReview from '@/components/PublicPageReview';
import SeoWebsiteResourceLinks from '@/components/SeoWebsiteResourceLinks';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from '@/components/SiteLink';
import BusinessFooter from '@/components/BusinessFooter';
import { EditorialAnswer, EditorialByline, EditorialSources } from '@/components/EditorialContent';
import { GuideArticleJsonLd } from '@/components/JsonLd';
import { SITE } from '@/lib/seo';
import { articleMetadata } from '@/lib/article-metadata';
import { getSeoWebsiteGuide, SEO_WEBSITE_GUIDES } from '@/lib/seo-website';
import styles from '../../seo-website.module.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return SEO_WEBSITE_GUIDES.map((guide) => ({ slug: guide.slug })); }

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const guide = getSeoWebsiteGuide(params.slug);
  if (!guide) notFound();
  return articleMetadata({ ...guide, imageAlt: guide.h1, robots: { index: true, follow: true } });
}

export default async function SeoWebsiteGuidePage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const guide = getSeoWebsiteGuide(params.slug);
  if (!guide) notFound();
  const crumbs = [{ name: '홈', url: `${SITE.domain}/` }, { name: '검색 잘되는 홈페이지 제작', url: `${SITE.domain}/seo-website/` }, { name: guide.h1, url: guide.canonical }];
  const sections = guide.sections.map((section, index) => ({ ...section, id: `section-${index + 1}` }));
  return <>
    <GuideArticleJsonLd
      title={guide.title} description={guide.description} url={guide.canonical}
      publishedAt={guide.publishedAt} updatedAt={guide.updatedAt}
      keywords={guide.pageId === 'GUIDE_REGISTRATION' ? ['홈페이지 검색 등록', '홈페이지 상위노출', '사이트맵 제출'] : ['SEO 홈페이지 제작', '홈페이지 제작 견적', 'SEO 체크리스트']}
      crumbs={crumbs} citations={guide.sources} faqs={guide.faqs}
      sections={[{ id: 'answer', name: '한눈에 보는 답', text: guide.lead }, ...sections.map((section) => ({ id: section.id, name: section.heading, text: [section.body, ...(section.items || [])].join('\n') }))]}
    />
    <main className={styles.page}>
      <nav className={`${styles.wrap} ${styles.breadcrumb}`} aria-label="breadcrumb"><Link href="/">홈</Link> / <Link href="/seo-website/">검색 잘되는 홈페이지 제작</Link> / <span>가이드</span></nav>
      <article>
        <header className={styles.hero}>
          <div className={styles.wrap}>
            <p className={styles.eyebrow}>름랩 검색형 홈페이지 가이드</p>
            <h1>{guide.h1}</h1>
            <EditorialByline publishedAt={guide.publishedAt} updatedAt={guide.updatedAt} showProfile />
            <EditorialAnswer answer={guide.lead} />
          </div>
        </header>
        <div className={styles.wrap}>
          {sections.map((section) => <section className={styles.section} key={section.id}><header className={styles.sectionHeader}><h2 id={section.id}>{section.heading}</h2></header><p className={styles.lead}>{section.body}</p>{section.items ? <ul className={styles.card}>{section.items.map((item) => <li key={item}>{item}</li>)}</ul> : null}</section>)}
          {guide.table && <div className={styles.comparison}>
            <table>
              <caption>{guide.table.caption}</caption>
              <thead><tr>{guide.table.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
              <tbody>{guide.table.rows.map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody>
            </table>
          </div>}
          {guide.sources && <EditorialSources sources={guide.sources} />}
          {guide.faqs?.length ? <section className={styles.section} aria-labelledby="guide-faq">
            <header className={styles.sectionHeader}><h2 id="guide-faq">자주 묻는 질문</h2></header>
            <div className={styles.faq}>{guide.faqs.map((faq) => <div key={faq.q} className={styles.card}><h3>{faq.q}</h3><p>{faq.a}</p></div>)}</div>
          </section> : null}
          <section className={styles.section}>
            <header className={styles.sectionHeader}><h2>관련 제작 범위와 사례</h2><p>제작비가 달라지는 조건과 기존 사이트의 개선 범위를 함께 확인할 수 있습니다.</p></header>
            <SeoWebsiteResourceLinks className={styles.links} items={['service', 'cost', 'improvement', 'caseStudy']} />
          </section>
          <PublicPageReview path={`/seo-website/guides/${params.slug}/`} />
        </div>
      </article>
    </main>
    <BusinessFooter topExtra={<Link href="/seo-website/">← 검색 잘되는 홈페이지 제작</Link>} />
  </>;
}

