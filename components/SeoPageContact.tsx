'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { SITE } from '@/lib/seo';
import { isInquiryForm } from '@/lib/inquiry-target.mjs';

// Reuse the proven transport and fields; load only on pages missing their own form.
const Inquiry = dynamic(() => import('./LandingInquiryForm'), {
  loading: () => <p role="status">문의폼을 준비하고 있습니다. 전화·카카오톡으로도 바로 문의할 수 있습니다.</p>,
});

export default function SeoPageContact() {
  const pathname = usePathname() || '/';
  const [formPath, setFormPath] = useState<string | null>(null);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const existing = Array.from(document.querySelectorAll('form')).find(form => isInquiryForm(form) && !form.closest('[data-seo-added-form]'));
    setFormPath(null);
    if (existing) return;
    if (!section.current || typeof IntersectionObserver === 'undefined') { setFormPath(pathname); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) { setFormPath(pathname); observer.disconnect(); }
    }, { rootMargin: '600px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, [pathname]);
  return <section ref={section} className="sx-contact" id="seo-page-contact" data-seo-contact data-nosnippet aria-labelledby="seo-contact-heading">
    <div className="sx-wrap sx-contact-grid">
      <div>
        <p className="sx-eyebrow">LET’S BUILD YOUR NEXT</p>
        <h2 id="seo-contact-heading">만들고 싶은 서비스,<br/>지금 이야기해 주세요.</h2>
        <p className="sx-copy">필요한 기능과 예산, 일정을 알려주시면 가능한 제작 범위부터 함께 정리합니다.</p>
        <div className="sx-actions">
          <a className="sx-button sx-kakao" href={SITE.kakaoChannel} target="_blank" rel="noopener noreferrer" data-analytics="seo_contact_kakao">카카오톡 상담</a>
          <a className="sx-button sx-phone" href={SITE.phoneHref} data-analytics="seo_contact_call">전화 {SITE.phone}</a>
        </div>
        <ul className="sx-checks"><li>계약 범위의 소스코드·운영 권한 이관</li><li>포함 기능과 외부 서비스 실비를 구분해 안내</li><li>전국 비대면 상담·프로젝트 진행</li></ul>
        <p className="sx-note">문의만으로 계약이 진행되지 않습니다.</p>
      </div>
      <div className="sx-form" data-seo-added-form>
        {formPath === pathname ? <Inquiry key={pathname} landingSlug={pathname.replace(/^\/+|\/+$/g, '')} landingPath={typeof window === 'undefined' ? pathname : window.location.pathname} /> : <div className="sx-contact-summary"><p className="sx-eyebrow">YOUR PROJECT BRIEF</p><strong>편한 방식으로 시작하세요.</strong><p>현재 페이지의 문의폼에 목적과 필수 기능을 남기거나, 카카오톡·전화로 문의할 수 있습니다.</p><a className="sx-button sx-primary" href="/#contact" data-seo-open-form>문의폼 작성하기</a></div>}
        <noscript><p>문의폼은 <a href="/#contact">메인 홈페이지의 프로젝트 상담</a>에서 작성할 수 있습니다.</p></noscript>
      </div>
    </div>
  </section>;
}
