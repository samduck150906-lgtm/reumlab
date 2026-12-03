import PublicPageReview from '@/components/PublicPageReview';
import type { Metadata } from 'next';
import Link from '@/components/SiteLink';
import { SITE } from '@/lib/seo';
import { SYSTEMS } from '@/lib/systems';
import { BreadcrumbJsonLdTrail } from '@/components/JsonLd';
import BusinessFooter from '@/components/BusinessFooter';

const CANONICAL = `${SITE.domain}/system/`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.domain),
  title: { absolute: '기능·시스템별 개발 | QR 주문·웨이팅·정기배송·업무관리 | 름랩' },
  description:
    '업종이 아니라 기능 이름으로 찾는 분들을 위한 인덱스입니다. QR 주문, 웨이팅·대기번호, 공간대여 예약, 정기배송 구독, 인력·근태 관리, 무역·통관 업무, 차량 랩핑 시뮬레이션까지 필요한 기능과 예상 비용·기간을 정리했습니다.',
  keywords: [
    'QR 주문 시스템 개발',
    '웨이팅 시스템 개발',
    '공간대여 앱 개발',
    '정기배송 시스템 개발',
    '업무관리 앱 개발',
    '무역 업무 시스템 개발',
    '자동차 랩핑 시뮬레이션 개발',
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    url: CANONICAL,
    siteName: SITE.name,
    title: '기능·시스템별 개발 | 름랩',
    description: 'QR 주문·웨이팅·공간대여·정기배송·업무관리·무역 업무 시스템의 기능 구성과 예상 비용·기간.',
    images: [{ url: SITE.defaultOgImage, width: 1200, height: 630, alt: '기능·시스템별 개발 — 름랩' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '기능·시스템별 개발 | 름랩',
    description: 'QR 주문·웨이팅·공간대여·정기배송·업무관리 시스템의 기능 구성과 예상 비용·기간.',
    images: [SITE.defaultOgImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

export default function SystemHubPage() {
  const crumbs = [
    { name: '홈', url: `${SITE.domain}/` },
    { name: '시스템·기능별 개발', url: CANONICAL },
  ];
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${CANONICAL}#collection`,
    name: '기능·시스템별 개발',
    url: CANONICAL,
    inLanguage: 'ko-KR',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: SYSTEMS.length,
      itemListElement: SYSTEMS.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.primary,
        url: `${SITE.domain}/system/${s.slug}/`,
      })),
    },
  };

  return (
    <>
      <BreadcrumbJsonLdTrail items={crumbs} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
      <main>
        <article className="dynamic-page">
          <nav className="breadcrumb" aria-label="breadcrumb">
            <Link href="/">홈</Link>
            {' / '}
            <span>시스템·기능별 개발</span>
          </nav>

          <div className="section-inner">
            <p className="section-tag">기능·시스템 × 개발</p>
            <h1 className="section-title" style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.1rem)' }}>
              기능 이름으로 찾는 개발
            </h1>
            <p className="hub-intro">
              필요한 기능을 기준으로 찾아보세요 — &ldquo;QR로 주문받기&rdquo;,
              &ldquo;대기 손님을 앉히지 않고 부르고 싶어요&rdquo;, &ldquo;세탁물 정기배송을 자동으로 돌리고 싶어요&rdquo;.
              업종 페이지는 &ldquo;우리 업종에 무엇이 필요한가&rdquo;를, 이 페이지들은 &ldquo;그 기능을 어떻게 만드나&rdquo;를 다룹니다.
              각 페이지에 필요한 기능, 사용자별 화면, 관리자 범위, 기술 구조, 비용이 올라가는 조건, MVP 범위를 정리했습니다.
            </p>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>필요한 시스템을 고르는 기준</h2>
            <p className="hub-intro">매장 주문 전달은 QR 주문, 순번 호출은 웨이팅, 시간 단위 공간 재고는 공간대여, 반복 회차 생성은 정기배송을 확인하세요. 현장 기록·집계는 업무관리, 서류·진행 상태의 거래처 공유는 무역 업무, 색상·부위 선택 후 견적은 차량 시뮬레이션으로 구분했습니다. 장비나 외부 시스템을 쓰고 있다면 제품명·연동 권한·자료 내보내기 가능 여부를 함께 알려 주세요.</p>
          </div>

          <section className="section-inner" style={{ paddingTop: 8 }} aria-labelledby="subscription-decision-notes">
            <h2 id="subscription-decision-notes" className="section-title" style={{ fontSize: '1.3rem' }}>정기배송은 회차 규칙부터 확인하세요</h2>
            <p className="hub-intro">상품을 반복해서 결제하는 기능과 배송을 운영하는 기능은 함께 대조해야 합니다. 견적을 요청할 때는 다음 세 가지를 먼저 적어 주세요.</p>
            <ol className="hub-intro" style={{ paddingLeft: 24 }}>
              <li>첫 배송일과 반복 주기, 마감 시간, 고객이 다음 배송을 건너뛸 수 있는 조건</li>
              <li>할인의 기준이 주문 생성 횟수인지 성공한 결제 횟수인지, 결제 실패 후 재시도할 때 적용할 규칙</li>
              <li>배송 생성·취소·환불을 누가 처리하는지와 같은 결제 알림이 다시 와도 중복 주문을 만들지 않을 확인 방법</li>
            </ol>
            <p className="hub-intro">규칙이 정해지면 정상 회차, 건너뛰기, 실패 후 재시도, 중복 알림을 입력과 예상 결과로 나란히 적어 검수합니다. 실제 고객사 실적이나 확정 견적을 뜻하지 않는 <Link href="/system/subscription-delivery/#subscription-discount-example">정기배송 회차·할인 계산 예시</Link>에서 비교할 항목을 확인할 수 있습니다.</p>
            <p className="hub-intro">시스템 전체를 한 번에 만들기 어렵다면 첫 출시의 고객 화면·관리자 기능·예외 처리부터 나누세요. <Link href="/guide/outsourcing-checklist/#mvp-deliverable-comparison">MVP 산출물 비교표</Link>를 활용해 포함 범위와 별도 개발 항목을 견적 전에 합의할 수 있습니다.</p>
          </section>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.3rem' }}>시스템 목록</h2>
            <div className="link-grid" style={{ gridTemplateColumns: '1fr', gap: 12 }}>
              {SYSTEMS.map((s) => (
                <div key={s.slug} className="faq-item">
                  <p className="faq-q">
                    <Link href={`/system/${s.slug}/`}>{s.primary}</Link>
                  </p>
                  <p className="faq-a">{s.lead}</p>
                  <p className="faq-a" style={{ marginTop: 6, fontSize: '0.9rem', opacity: 0.85 }}>
                    함께 찾는 말: {s.secondary.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="section-inner" style={{ paddingTop: 8 }}>
            <h2 className="section-title" style={{ fontSize: '1.15rem' }}>업종으로 찾으신다면</h2>
            <div className="link-grid">
              <Link href="/app/">업종별 앱 개발 — 무엇을 만드나</Link>
              <Link href="/cost/">업종별 앱 개발 비용 — 얼마가 드나</Link>
              <Link href="/solution/">업종별 솔루션 구축 — 어떻게 구축하나</Link>
              <Link href="/website/">업종별 홈페이지 제작</Link>
              <Link href="/기업용erp/">맞춤형 ERP·업무 시스템</Link>
              <Link href="/admin-page-development/">관리자 페이지 개발</Link>
            </div>
          </div>

          <div className="cta" style={{ marginTop: 24 }}>
            <h2 className="section-title" style={{ fontSize: '1.15rem' }}>찾는 기능이 목록에 없다면</h2>
            <p className="hub-intro">
              목록에 없는 기능은 현재 처리 방식과 제약부터 확인합니다. 지금 어떤 방식으로 처리하고 계신지와 가장 불편한 지점을 알려 주시면
              만들 수 있는지, 지금 만드는 게 맞는지부터 말씀드립니다.
            </p>
            <div className="cta-buttons">
              <a href={SITE.phoneHref} className="btn-primary" data-analytics="cta_system_hub_call">
                📞 {SITE.phone} · 개발 가능 여부 확인
              </a>
              <a href={`mailto:${SITE.email}`} className="btn-outline" data-analytics="cta_system_hub_email">
                ✉️ 이메일로 문의
              </a>
            </div>
          </div>
        </article>
        <PublicPageReview path={'/system/'} />
      </main>
      <BusinessFooter topExtra={<Link href="/app/">← 업종별 앱개발로</Link>} />
    </>
  );
}
