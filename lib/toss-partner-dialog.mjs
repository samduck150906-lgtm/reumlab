import { CONTACT } from './seo-experience.mjs';
import { lockup, TOSS_HIDE_UNTIL } from './toss-banner.mjs';

function content(en) {
  const text = en ? {
    partner: 'Toss Payments partner',
    title: 'Payments built into your service',
    summary: 'As a Toss Payments partner, REUMLAB helps with payment gateway signup, integration and testing for your app or website.',
    benefits: 'Benefits for REUMLAB customers',
    items: ['Enrollment fee benefits', 'Transaction fee benefits', 'Payment gateway integration and testing'],
    terms: 'Eligibility is subject to Toss Payments approval and policy.',
    details: 'Payment integration details (Korean)',
    talk: 'KakaoTalk',
    call: 'Call REUMLAB',
    close: 'Close partner details',
    open: 'View Toss Payments partner benefits',
    notice: 'Enrollment and transaction fee benefits, plus payment integration support.',
    expand: 'View benefits',
    hide: 'Hide for today',
  } : {
    partner: '토스페이먼츠 협력사',
    title: '앱·웹에 결제를 연결합니다',
    summary: '토스페이먼츠 협력사 름랩이 결제 서비스 가입부터 PG 연동과 테스트까지 함께 진행합니다.',
    benefits: '름랩 고객사 혜택',
    items: ['가입비 혜택', '결제 수수료 혜택', 'PG 연동·테스트 지원'],
    terms: '혜택 적용은 토스페이먼츠 가입 심사와 정책에 따릅니다.',
    details: '결제·PG 연동 자세히 보기',
    talk: '카카오톡 상담',
    call: '전화 상담',
    close: '협력사 안내 닫기',
    open: '토스페이먼츠 협력사 혜택 보기',
    notice: '가입비·수수료 혜택과 결제(PG) 연동 지원',
    expand: '혜택 보기',
    hide: '오늘 하루 보지 않기',
  };
  const phone = en ? 'tel:+82312160905' : CONTACT.phone;
  const closeButton = `<button type="button" data-toss-close aria-label="${text.close}">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  </button>`;
  return {
    open: text.open,
    partner: text.partner,
    notice: `
      <div class="rl-toss-head">
        ${lockup(16, 'rl-toss-logos')}
        ${closeButton}
      </div>
      <div class="rl-toss-notice-body">
        <p><strong>${text.partner}</strong><span>${text.notice}</span></p>
        <div class="rl-toss-notice-actions">
          <button type="button" data-toss-expand aria-haspopup="dialog">${text.expand}</button>
          <button type="button" data-toss-hide>${text.hide}</button>
        </div>
      </div>`,
    markup: `
      <div class="rl-toss-head" data-nosnippet>
        ${lockup(24, 'rl-toss-logos')}
        ${closeButton}
      </div>
      <div class="rl-toss-main" data-nosnippet>
        <div>
          <p class="rl-toss-label">${text.partner}</p>
          <p id="rl-toss-title">${text.title}</p>
          <p id="rl-toss-summary">${text.summary}</p>
        </div>
        <div class="rl-toss-benefits">
          <p>${text.benefits}</p>
          <ul>${text.items.map(item => `<li>${item}</li>`).join('')}</ul>
          <small>${text.terms}</small>
        </div>
      </div>
      <div class="rl-toss-actions" data-nosnippet>
        <a class="rl-toss-primary" href="/payment-integration/"${en ? ' hreflang="ko"' : ''}>${text.details}</a>
        <a href="${CONTACT.kakao}" target="_blank" rel="noopener noreferrer">${text.talk}</a>
        <a href="${phone}">${text.call}</a>
      </div>`,
  };
}

function dialogRuntime(config) {
  const doc = document;
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const copy = doc.documentElement.lang.startsWith('en') ? config.en : config.ko;
  const fallback = doc.createElement('div');
  fallback.className = 'rl-toss-entry';
  fallback.setAttribute('data-nosnippet', '');
  let dialog;
  let opener;
  let notice;
  let timer;
  let route;
  let hiddenUntil = 0;

  function isSnoozed() {
    try { hiddenUntil = Math.max(hiddenUntil, Number(localStorage.getItem(config.hideKey)) || 0); }
    catch { /* Storage can be disabled. */ }
    return hiddenUntil > Date.now();
  }

  function updateNotice() {
    const nextRoute = location.pathname;
    if (isSnoozed() && notice) notice.hidden = true;
    if (nextRoute === route) return;
    route = nextRoute;
    clearTimeout(timer);
    if (notice) notice.hidden = true;
    timer = setTimeout(() => {
      if (isSnoozed() || dialog?.open || location.pathname !== nextRoute) return;
      if (!notice) {
        notice = doc.createElement('div');
        notice.className = 'rl-toss-notice';
        notice.setAttribute('data-nosnippet', '');
        notice.setAttribute('role', 'region');
        notice.setAttribute('aria-label', copy.partner);
        notice.innerHTML = copy.notice;
        notice.querySelector('[data-toss-expand]').addEventListener('click', open);
        notice.querySelector('[data-toss-close]').addEventListener('click', () => { notice.hidden = true; });
        notice.querySelector('[data-toss-hide]').addEventListener('click', () => {
          hiddenUntil = Date.now() + 86_400_000;
          try { localStorage.setItem(config.hideKey, String(hiddenUntil)); }
          catch { /* Suppress locally when storage is disabled. */ }
          notice.hidden = true;
        });
        doc.body.append(notice);
      }
      notice.hidden = false;
    }, 700);
  }

  function open(event) {
    opener = event.currentTarget;
    if (!dialog) {
      dialog = doc.createElement('dialog');
      dialog.id = 'rl-toss-dialog';
      dialog.className = 'rl-toss-dialog';
      dialog.setAttribute('aria-labelledby', 'rl-toss-title');
      dialog.setAttribute('aria-describedby', 'rl-toss-summary');
      dialog.innerHTML = copy.markup;
      dialog.addEventListener('click', event => {
        if (event.target === dialog || event.target.closest('[data-toss-close]')) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (opener?.isConnected) opener.focus({ preventScroll: true });
      });
      doc.body.append(dialog);
    }
    if (!dialog.open) dialog.showModal();
  }

  function button(label) {
    const control = doc.createElement('button');
    control.type = 'button';
    control.className = 'rl-toss-open';
    control.textContent = label;
    control.setAttribute('aria-label', copy.open);
    control.setAttribute('aria-haspopup', 'dialog');
    control.addEventListener('click', open);
    return control;
  }

  fallback.append(button(copy.open));
  function mount() {
    updateNotice();
    const banner = doc.querySelector('#rl-tb .rl-tb-msg');
    if (banner) {
      const label = banner.querySelector('strong');
      if (label) label.replaceWith(button(label.textContent));
      fallback.remove();
      return;
    }
    // The original dismissal controls still hide the top banner. The lower
    // partnership area remains an intentional way to find the same details.
    const partner = doc.querySelector('.sx-toss, .rl-tps-in') || doc.body;
    if (fallback.parentNode !== partner) partner.append(fallback);
  }
  mount();
  new MutationObserver(mount).observe(doc.body, { childList: true, subtree: true });
  window.addEventListener('popstate', updateNotice);
  window.addEventListener('storage', event => {
    if (event.key === config.hideKey) updateNotice();
  });
}

export const TOSS_DIALOG_SCRIPT =
  `(${dialogRuntime.toString()})(${JSON.stringify({ ko: content(false), en: content(true), hideKey: TOSS_HIDE_UNTIL })});`;
