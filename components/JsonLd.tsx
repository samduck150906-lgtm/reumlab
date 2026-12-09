import React from 'react';
import type { BlogPost } from '@/lib/blog-posts';
import { SITE } from '@/lib/seo';
import {
  SCHEMA_ID,
  AREA_KOREA,
  breadcrumbNode,
  serviceNode,
  siteGraph,
  type Crumb,
} from '@/lib/schema';

/**
 * JSON-LD 안전 직렬화.
 *
 * JSON.stringify 결과를 dangerouslySetInnerHTML로 그대로 넣으면, 값 안에 `</script>` 나
 * `<!--` 가 섞이는 순간 script 블록이 조기 종료돼 (1) 구조화 데이터가 통째로 깨지고
 * (2) 뒤따르는 문자열이 마크업으로 해석된다. 지금 콘텐츠에는 해당 문자열이 없지만,
 * FAQ·포트폴리오 본문이 계속 늘어나는 구조라 한 번만 섞여도 조용히 깨진다.
 * → HTML 파서가 반응하는 문자만 유니코드 이스케이프한다(JSON 의미는 그대로).
 */
function ldJson(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** 단일 노드 스크립트 */
function LdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: ldJson({ '@context': 'https://schema.org', ...data }) }}
    />
  );
}

/** @graph 스크립트 — 여러 노드를 하나의 블록으로 묶어 @id 참조가 같은 문서 안에서 풀리게 한다 */
function LdGraph({ graph }: { graph: Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: ldJson({ '@context': 'https://schema.org', '@graph': graph }),
      }}
    />
  );
}

/**
 * 페이지 전용 JSON-LD 노드 1개를 안전하게 출력한다.
 *
 * 왜 공개하나 — 인덱스 페이지들(app/guide·app/cost·app/system 등)이
 * `dangerouslySetInnerHTML={{ __html: JSON.stringify(x) }}` 로 직접 직렬화하고 있었다.
 * 값에 `</script>` 나 `<!--` 가 한 번만 섞여도 script 블록이 조기 종료돼 구조화 데이터가
 * 통째로 깨지고 뒤 문자열이 마크업으로 해석된다. 위 ldJson 이스케이프를 타도록
 * 최소한의 공개 창구를 둔다(기존 export 는 그대로 — 깨지는 API 없음).
 */
export function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return <LdScript data={data} />;
}

/**
 * 사이트 전역 엔티티 — WebSite + Organization + LocalBusiness(#business).
 *
 * 루트 레이아웃(app/layout.tsx)에서만 호출한다. 개별 페이지에서 또 부르면
 * 같은 @id 노드가 한 문서에 두 번 나온다. 서비스·랜딩·지역 페이지는 이 노드를 다시
 * 선언하지 말고 `provider: {"@id": SCHEMA_ID.business}` 로 참조만 하면 된다.
 */
export function SiteEntityJsonLd({ description }: { description?: string } = {}) {
  return <LdGraph graph={siteGraph(description)} />;
}

/** 서비스 페이지: Service + BreadcrumbList */
export function ServiceJsonLd({
  url,
  name,
  description,
  serviceType,
  areaServed,
  crumbs,
}: {
  url: string;
  name: string;
  description: string;
  serviceType?: string;
  areaServed?: Record<string, unknown>;
  crumbs: Crumb[];
}) {
  return (
    <LdGraph
      graph={[
        serviceNode({ url, name, description, serviceType, areaServed }),
        breadcrumbNode(crumbs, url),
      ]}
    />
  );
}

type FaqItem = { q: string; a: string };

/** BreadcrumbList 단독 (임의 깊이) */
export function BreadcrumbJsonLdTrail({ items, pageUrl }: { items: Crumb[]; pageUrl?: string }) {
  return <LdScript data={breadcrumbNode(items, pageUrl)} />;
}

/**
 * 독립 서비스 상세페이지: WebPage가 화면의 주제인 Service를 mainEntity로 연결한다.
 * 전역 WebSite/Organization/LocalBusiness는 루트 레이아웃의 고정 @id를 참조만 한다.
 */
export function ServiceWebPageJsonLd({
  url,
  name,
  description,
  serviceType,
  crumbs,
  faqs,
  offers,
  editorial,
}: {
  url: string;
  name: string;
  description: string;
  serviceType: string;
  crumbs: Crumb[];
  /** 화면 가격표와 같은 값일 때만. 자세한 규칙은 lib/schema.ts 의 ServiceNodeInput.offers 주석. */
  offers?: Record<string, unknown>[];
  editorial?: { publishedAt: string; updatedAt?: string; sources?: { url: string }[] };
  /**
   * 화면에 실제로 렌더되는 FAQ 와 "완전히 같은 배열"일 때만 넘긴다.
   * 스키마에만 있고 화면에 없는 FAQ 는 정책 위반이며 scripts/verify-faq.mjs 가 잡는다.
   * 넘기지 않으면 FAQPage 노드를 만들지 않는다(기존 호출부는 그대로 동작).
   */
  faqs?: FaqItem[];
}) {
  const service = serviceNode({ url, name, description, serviceType, offers });
  const serviceId = String(service['@id']);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name,
      description,
      inLanguage: 'ko-KR',
      isPartOf: { '@id': SCHEMA_ID.website },
      about: { '@id': SCHEMA_ID.business },
      mainEntity: { '@id': serviceId },
      ...(editorial && {
        author: { '@id': SCHEMA_ID.organization },
        datePublished: editorial.publishedAt,
        dateModified: editorial.updatedAt || editorial.publishedAt,
        ...(editorial.sources?.length ? { citation: editorial.sources.map((source) => source.url) } : {}),
      }),
    },
    service,
    breadcrumbNode(crumbs, url),
  ];
  if (faqs && faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  return <LdGraph graph={graph} />;
}

/** 개발 사례 — 공개된 프로젝트 필드만 쓰는 CreativeWork + BreadcrumbList. */
export function PortfolioCreativeWorkJsonLd({
  name,
  description,
  url,
  categories,
  technologies,
  deliverables,
  crumbs,
}: {
  name: string;
  description: string;
  url: string;
  categories: string[];
  technologies: string[];
  deliverables: string[];
  crumbs: Crumb[];
}) {
  return (
    <LdGraph
      graph={[
        {
          '@type': 'CreativeWork',
          '@id': `${url}#case-study`,
          name,
          description,
          url,
          creator: { '@id': SCHEMA_ID.organization },
          about: categories,
          keywords: technologies.join(', '),
          hasPart: deliverables.map((item) => ({ '@type': 'CreativeWork', name: item })),
          inLanguage: 'ko-KR',
        },
        breadcrumbNode(crumbs, url),
      ]}
    />
  );
}

export function ArticleJsonLd({ post, url }: { post: BlogPost; url: string }) {
  return (
    <LdScript
      data={{
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: post.title,
        description: post.description,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt || post.publishedAt,
        // 사이트 전역 그래프(루트 레이아웃)의 Organization 을 참조 — 별도 조직 노드를 만들지 않는다
        author: { '@id': SCHEMA_ID.organization },
        publisher: { '@id': SCHEMA_ID.organization },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        keywords: post.keywords.join(', '),
        inLanguage: 'ko-KR',
      }}
    />
  );
}

/**
 * 랜딩·허브 페이지(/l/*, /h/*, /soho) — Service + BreadcrumbList.
 *
 * 이전에는 페이지마다 사업체 노드를 주소·전화까지 붙여 선언했다. 그러면 지역
 * 랜딩 수백 개가 각각 별도 사업장으로 읽힌다(실제 사업장은 동탄 한 곳뿐).
 * → 사업체 노드는 루트의 #business 하나만 두고, 여기서는 provider 로 참조만 한다.
 */
export function LandingServiceJsonLd({
  name,
  description,
  url,
  serviceType,
  areaServed,
  crumbs,
}: {
  name: string;
  description: string;
  url: string;
  serviceType?: string;
  areaServed?: Record<string, unknown>;
  crumbs: Crumb[];
}) {
  return (
    <ServiceJsonLd
      url={url}
      name={name}
      description={description}
      serviceType={serviceType}
      areaServed={areaServed}
      crumbs={crumbs}
    />
  );
}

export function FAQPageJsonLd({ items }: { items: FaqItem[] }) {
  return (
    <LdScript
      data={{
        '@type': 'FAQPage',
        mainEntity: items.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      }}
    />
  );
}

/**
 * 지역×서비스 페이지 — Service + BreadcrumbList (+ 기존 FAQPage 유지).
 *
 * 지역 페이지는 지점이 아니다. 예전에는 페이지마다 LocalBusiness 를 같은 동탄 주소로
 * 복제해 350개 지점이 있는 것처럼 보였다 → 제거하고, 지역은 Service.areaServed(Place)로만
 * 표현한다. 사업장 정보는 루트의 #business 하나가 담당한다.
 */
export function RegionServiceJsonLd({
  serviceName,
  serviceType,
  regionName,
  description,
  url,
  faqs,
  crumbs,
}: {
  serviceName: string;
  serviceType?: string;
  regionName: string;
  description: string;
  url: string;
  faqs: FaqItem[];
  crumbs: Crumb[];
}) {
  const graph: Record<string, unknown>[] = [
    serviceNode({
      url,
      name: `${regionName} ${serviceName}`,
      description,
      serviceType: serviceType ?? serviceName,
      areaServed: { '@type': 'Place', name: regionName },
    }),
    breadcrumbNode(crumbs, url),
  ];
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  return <LdGraph graph={graph} />;
}

/** 업종×서비스 페이지 — Service + BreadcrumbList (+ 기존 FAQPage 유지) */
export function IndustryServiceJsonLd({
  name,
  serviceType,
  description,
  url,
  faqs,
  crumbs,
}: {
  name: string;
  serviceType?: string;
  description: string;
  url: string;
  faqs: FaqItem[];
  crumbs: Crumb[];
}) {
  const graph: Record<string, unknown>[] = [
    serviceNode({ url, name, description, serviceType: serviceType ?? name, areaServed: AREA_KOREA }),
    breadcrumbNode(crumbs, url),
  ];
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  return <LdGraph graph={graph} />;
}

/** 가이드·비교 페이지 — Article + BreadcrumbList (+ 기존 FAQPage 유지) */
export function GuideArticleJsonLd({
  title,
  description,
  url,
  publishedAt,
  updatedAt,
  keywords,
  faqs,
  crumbs,
  citations,
  sections,
}: {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  /** 실제로 내용을 고친 날짜만. 없으면 발행일을 그대로 쓴다(빌드 시각을 넣지 않는다). */
  updatedAt?: string;
  keywords: string[];
  faqs?: FaqItem[];
  crumbs: Crumb[];
  citations?: { title: string; url: string }[];
  /** Existing visible sections only; IDs must match their HTML anchors. */
  sections?: { id: string; name: string; text: string }[];
}) {
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: title,
      description,
      datePublished: publishedAt,
      dateModified: updatedAt || publishedAt,
      // 인용·공유 시 미리보기에 쓰이는 대표 이미지. 글마다 고유 이미지가 없어
      // 사이트 공통 OG 이미지를 쓴다(없는 이미지를 만들어 넣지 않는다).
      image: SITE.defaultOgImage,
      author: { '@id': SCHEMA_ID.organization },
      publisher: { '@id': SCHEMA_ID.organization },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      keywords: keywords.join(', '),
      inLanguage: 'ko-KR',
      ...(citations && citations.length > 0
        ? { citation: citations.map((source) => source.url) }
        : {}),
      ...(sections?.length ? { hasPart: sections.map(section => ({
        '@type': 'WebPageElement',
        '@id': `${url}#${section.id}`,
        url: `${url}#${section.id}`,
        name: section.name,
        text: section.text,
        isPartOf: { '@id': `${url}#article` },
      })) } : {}),
    },
    breadcrumbNode(crumbs, url),
  ];
  if (faqs && faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  return <LdGraph graph={graph} />;
}

/** 홈 URL — 브레드크럼 1단계 공용 */
export const HOME_CRUMB: Crumb = { name: '홈', url: SITE.domain + '/' };
