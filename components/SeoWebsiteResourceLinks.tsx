import Link from '@/components/SiteLink';

const resources = {
  service: { href: '/seo-website/', label: '검색 잘되는 홈페이지 제작' },
  cost: { href: '/seo-website/cost/', label: '비용 결정 요소와 견적 범위' },
  checklist: { href: '/seo-website/guides/seo-checklist/', label: 'SEO 홈페이지 견적 전에 확인할 10가지' },
  registration: { href: '/seo-website/guides/search-registration/', label: '구글·네이버 검색 등록 절차' },
  caseStudy: { href: '/portfolio/pseo-engine/', label: '검색 콘텐츠 발행 자동화 구축 사례' },
  improvement: { href: '/ai-search-optimization/', label: '기존 홈페이지 검색 구조 개선' },
} as const;

export default function SeoWebsiteResourceLinks({ items, className }: {
  items: (keyof typeof resources)[];
  className?: string;
}) {
  return (
    <nav className={className ?? 'seo-resource-links'} aria-label="SEO 홈페이지 제작 관련 자료">
      {items.map((key) => (
        <Link key={key} href={resources[key].href}>{resources[key].label}</Link>
      ))}
    </nav>
  );
}
