/** Existing public partnership facts and contact destinations, shared by static exports. */
export const CONTACT = { kakao: 'https://pf.kakao.com/_xkxjQxgn', phone: 'tel:0312160905' };
const hyun = 'https://hyunlab.kr/?utm_source=reumlab&amp;utm_medium=referral&amp;utm_campaign=seo_partner';
export function partnerMarkup(en = false) {
  return `<aside class="sx-partners" data-seo-partners-ready data-nosnippet aria-label="${en ? 'Development and marketing partners' : '개발과 마케팅 제휴 안내'}"><div class="sx-wrap">
    <div class="sx-partners-heading"><p class="sx-eyebrow">BUILD. LAUNCH. CONNECT.</p><p class="sx-title">${en ? 'From development to payments and marketing.' : '개발에서 결제, 마케팅까지.<br>필요한 연결을 함께 설계합니다.'}</p><p class="sx-copy">${en ? 'Explore the available partnership support for your project scope.' : '서비스를 만드는 과정과 출시 이후를 함께 생각합니다.'}</p></div>
    <div class="sx-partner-grid">
      <article class="sx-partner sx-toss"><p class="sx-badge">${en ? 'Toss Payments partner' : '토스페이먼츠 협력사'}</p><div class="sx-lockup"><img src="/assets/partners/toss-partner-reumlab-ondark.png?v=20261208" alt="REUMLAB" width="156" height="32" loading="lazy" decoding="async"><span aria-hidden="true">×</span><img src="/assets/partners/toss-partner-tosspayments-ondark.png" alt="${en ? 'Toss Payments' : '토스페이먼츠'}" width="197" height="32" loading="lazy" decoding="async"></div><p class="sx-card-title">${en ? 'Build payments into the service.' : '결제까지 완성하는 개발,<br>토스페이먼츠와 함께합니다.'}</p><p>${en ? 'REUMLAB customers may receive enrollment and transaction-fee benefits. REUMLAB supports payment-gateway integration.' : '름랩은 토스페이먼츠 협력사입니다. 름랩 고객사는 가입비·수수료 혜택을 받을 수 있으며, PG 연동이 필요한 개발은 름랩이 적극 지원합니다.'}</p><ul><li>${en ? 'Enrollment benefits' : '가입비 혜택'}</li><li>${en ? 'Transaction-fee benefits' : '수수료 혜택'}</li><li>${en ? 'From signup through integration and testing' : 'PG 가입부터 연동·테스트까지 함께 진행'}</li></ul><a href="/payment-integration/" class="sx-partner-link" ${en ? 'hreflang="ko"' : ''}>${en ? 'Payment integration details (Korean)' : '결제·PG 연동 자세히 보기'}</a></article>
      <article class="sx-partner sx-hyun"><p class="sx-badge">${en ? 'Marketing collaboration' : '마케팅 제휴'}</p><div class="sx-hyun-lockup"><img src="/assets/partners/hyunlab-mark.png" alt="" width="43" height="40" loading="lazy" decoding="async"><strong>${en ? 'HYUNLAB' : '현랩 HYUNLAB'}</strong></div><p class="sx-card-title">${en ? 'Connect your service with customers.' : '만든 서비스에<br>고객이 찾아오게.'}</p><p>${en ? 'Search, content and data automation for growth marketing. HYUNLAB is the marketing brand operated by the same business, Eternal Six.' : '검색·콘텐츠·데이터 자동화 그로스 마케팅. 현랩은 름랩과 같은 사업자, 이터널식스가 운영하는 마케팅 브랜드입니다.'}</p><ul><li>${en ? 'Search and content' : '검색·콘텐츠'}</li><li>${en ? 'Data automation' : '데이터 자동화'}</li><li>${en ? 'Development and marketing coordination' : '개발과 마케팅의 연결'}</li></ul><a href="${hyun}" target="_blank" rel="noopener noreferrer" class="sx-partner-link" data-analytics="seo_partner_hyun">${en ? 'Visit HYUNLAB (opens a new tab)' : '현랩 살펴보기 (새 창)'}</a></article>
    </div>
  </div></aside>`;
}

export function contactBarMarkup(en = false) {
  return `<nav class="sx-contactbar" aria-label="${en ? 'Contact REUMLAB' : '름랩 바로 상담'}" data-nosnippet><span class="sx-contactbar-label">${en ? 'LET’S TALK' : '프로젝트 상담'}</span><a class="sx-kakao" href="${CONTACT.kakao}" target="_blank" rel="noopener noreferrer" data-analytics="seo_bar_kakao"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 11c0 4-4 7-8 7H8l-4 3 1-5c-2-1-3-3-3-5 0-4 4-7 10-7s8 3 8 7Z"/></svg>${en ? 'KakaoTalk' : '카카오톡'}</a><a class="sx-phone" href="${en ? 'tel:+82312160905' : CONTACT.phone}" data-analytics="seo_bar_call"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-1 3-6 2-10-1C6 15 2 8 5 3Z"/></svg>${en ? 'Call' : '전화 상담'}</a><a class="sx-primary" href="${en ? '/en/contact/#project-inquiry' : '/#quote-form'}" data-seo-open-form data-cta-type="form" data-analytics="seo_bar_form"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/></svg>${en ? 'Inquiry' : '문의폼'}</a></nav>`;
}

/** Runs as a first-party deferred script. React owns its trees; only the existing
 * dangerouslySetInnerHTML partner mount and a body-level control are managed here. */
export function experienceRuntime(config, isInquiryForm) {
  const d = document, w = window;
  const en = d.documentElement.lang === 'en';
  let queued = false, lastPath = '', observedForm = null, formVisible = false, pendingFormFocus = false;
  let formObserver;
  function currentForm() { return [...d.querySelectorAll('form')].find(isInquiryForm); }
  function updateVisibility() {
    const bar = d.querySelector('.sx-contactbar'); if (!bar) return;
    const menuOpen = d.body.classList.contains('menu-open') || d.body.style.overflow === 'hidden';
    const hide = formVisible || menuOpen;
    bar.hidden = hide; bar.inert = hide;
  }
  function mount() {
    queued = false;
    // All non-root marketing routes include the stylesheet/script on full load.
    // Root is a separate static document and is deliberately untouched.
    const path = w.location.pathname;
    if (lastPath !== path) { formVisible = false; pendingFormFocus = false; lastPath = path; }
    d.querySelectorAll('[data-rl-tps]').forEach(host => {
      const old = host.querySelector('.rl-tps');
      if (old && !host.querySelector('[data-seo-partners-ready]')) old.outerHTML = en ? config.partnersEn : config.partnersKo;
    });
    d.querySelectorAll('[data-seo-partner-mount]').forEach(host => {
      if (!host.firstChild) host.innerHTML = en ? config.partnersEn : config.partnersKo;
    });
    // Hand-authored static landings do not have a React-owned tree.
    if (!d.querySelector('[data-seo-partners-ready]') && !d.querySelector('[data-rl-tps]') && ![...d.scripts].some(s => s.textContent.includes('self.__next_f'))) {
      const host = d.createElement('div'); host.setAttribute('data-seo-partner-mount',''); host.innerHTML = en ? config.partnersEn : config.partnersKo;
      const footer = d.querySelector('footer'); if (footer) footer.before(host);
    }
    if (!d.querySelector('.sx-contactbar')) {
      const host = d.createElement('div'); host.setAttribute('data-seo-contactbar-mount',''); host.innerHTML = en ? config.barEn : config.barKo; d.body.append(host);
    }
    const form = currentForm();
    if (form && pendingFormFocus) {
      pendingFormFocus = false;
      form.scrollIntoView({ behavior: 'auto', block: 'start' });
      form.querySelector('input:not([type="hidden"]):not([name="bot-field"]),textarea')?.focus({ preventScroll: true });
    }
    if (form !== observedForm) {
      formObserver?.disconnect(); observedForm = form; formVisible = false;
      if (form && w.IntersectionObserver) {
        formObserver = new IntersectionObserver(entries => { formVisible = !!entries[0]?.isIntersecting; updateVisibility(); }, { rootMargin: '0px 0px 80px 0px', threshold: 0 });
        formObserver.observe(form);
      }
    }
    updateVisibility();
  }
  function schedule() { if (!queued) { queued = true; queueMicrotask(mount); } }
  d.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('[data-seo-open-form]'); if (!link) return;
    const form = currentForm();
    if (!form) {
      const section = d.getElementById('seo-page-contact');
      if (section) { event.preventDefault(); pendingFormFocus = true; section.scrollIntoView({ behavior: 'auto', block: 'start' }); }
      return;
    }
    event.preventDefault();
    form.scrollIntoView({ behavior: w.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    const field = form.querySelector('input:not([type="hidden"]):not([name="bot-field"]),textarea');
    if (field) field.focus({ preventScroll: true });
  });
  mount();
  new MutationObserver(schedule).observe(d.body, { childList: true, subtree: true });
  new MutationObserver(updateVisibility).observe(d.body, { attributes: true, attributeFilter: ['class','style'] });
  w.addEventListener('resize', updateVisibility, { passive: true });
}
