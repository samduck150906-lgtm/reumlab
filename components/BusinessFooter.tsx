import type { ReactNode } from 'react';
import Link from '@/components/SiteLink';
import { SITE } from '@/lib/seo';
import TossPartnerSection from '@/components/TossPartnerSection';

type Props = {
  /** 사업자 정보 위에 보조 링크 한 줄 (예: 목록으로) */
  topExtra?: ReactNode;
};

export default function BusinessFooter({ topExtra }: Props) {
  return (
    <>
      <TossPartnerSection />
        <footer className="footer">
        <div className="container">
          {topExtra ? <p className="footer-info" style={{ marginBottom: 12 }}>{topExtra}</p> : null}
          <nav className="footer-info" aria-label="주요 서비스" style={{ marginBottom: 14, display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
            <Link href="/mvp/">앱 MVP 개발</Link>
            <Link href="/flutter/">Flutter 앱개발</Link>
            <Link href="/ai-development/">AI 외주개발</Link>
            <Link href="/ai-worker/">AI Worker 구축</Link>
            <Link href="/enterprise-ai/">사내 AI 구축</Link>
            <Link href="/ai-voice-development/">AI 음성상담·전화 자동화</Link>
            <Link href="/source-handover/">소스코드 이관</Link>
            <Link href="/payment-integration/">결제·PG 연동 (토스페이먼츠 협력사)</Link>
            <Link href="/windows-app-development/">윈도우 앱 개발</Link>
            <Link href="/web-development/">웹사이트 제작</Link>
            <Link href="/website/">업종별 홈페이지 제작</Link>
            <Link href="/seo-website/">검색 잘되는 홈페이지</Link>
            <Link href="/geo-website/">GEO 홈페이지 제작</Link>
            <Link href="/blog/">블로그</Link>
          </nav>
          {/*
            정보성·신뢰 콘텐츠 허브.
            가이드 40건과 개발 사례 15건이 있는데도 /guide/ 허브 인바운드가 12개뿐이었다
            (블로그 허브는 여기에 있어 1,400여 개). 발견 경로를 같은 수준으로 맞춘다.
          */}
          <nav className="footer-info" aria-label="자료" style={{ marginBottom: 14, display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
            <Link href="/answers/">질문별 답변</Link>
            <Link href="/guide/">개발 가이드</Link>
            <Link href="/development-agency/">개발 외주 상세 가이드</Link>
            <Link href="/portfolio/">개발 사례</Link>
            <Link href="/cost/">업종별 개발 비용</Link>
            <Link href="/system/">기능·시스템별 개발</Link>
          </nav>
          <p className="footer-info" style={{ lineHeight: 1.85 }}>
            상호: {SITE.legalName} | 대표자: {SITE.representative} | 사업자등록번호: {SITE.bizNo}
            <br />
            주소: {SITE.address}
            <br />
            상담시간: {SITE.hours}
            <br />
            전화:{' '}
            <a href={SITE.phoneHref} style={{ color: 'var(--text-dim)' }}>
              {SITE.phone}
            </a>{' '}
            | 휴대전화: <a href={SITE.mobileHref} style={{ color: 'var(--text-dim)' }}>{SITE.mobile}</a>{' '}
            | 이메일:{' '}
            <a href={`mailto:${SITE.email}`} style={{ color: 'var(--text-dim)' }}>
              {SITE.email}
            </a>
            <br />© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.
          </p>
          <nav aria-label="공식 채널" style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: 13 }}>
            {SITE.socialProfiles.map((profile) => (
              <a key={profile.url} href={profile.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-dim)' }}>
                {profile.label}
              </a>
            ))}
          </nav>
          <nav aria-label="법적 고지" style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: '6px 16px', fontSize: 13 }}>
            {/* These are separately generated static HTML pages, so Next RSC prefetch must not run. */}
            <a href="/privacy/">개인정보처리방침</a>
            <a href="/terms/">이용약관</a>
            <a href="/refund/">환불정책</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
