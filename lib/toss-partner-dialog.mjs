import { CONTACT } from './seo-experience.mjs';
import { lockup } from './toss-banner.mjs';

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
  };
  const phone = en ? 'tel:+82312160905' : CONTACT.phone;
  const closeButton = `<button type="button" data-toss-close aria-label="${text.close}">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  </button>`;
  return {
    open: text.open,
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
  const mounts = '#rl-tb, .rl-tb-msg, .sx-toss, .rl-tps-in';
  new MutationObserver((changes) => {
    if (changes.some(({ addedNodes, removedNodes }) => [...addedNodes, ...removedNodes].some(
      (node) => node.nodeType === Node.ELEMENT_NODE && (node.matches(mounts) || node.querySelector(mounts)),
    ))) mount();
  }).observe(doc.body, { childList: true, subtree: true });
}

export const TOSS_DIALOG_SCRIPT =
  `(${dialogRuntime.toString()})(${JSON.stringify({ ko: content(false), en: content(true) })});`;
