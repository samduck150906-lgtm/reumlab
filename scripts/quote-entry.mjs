import { readFileSync } from 'node:fs';
import { parse } from 'node-html-parser';

const descriptions = JSON.parse(readFileSync(new URL('../content/search-description-repairs.json', import.meta.url), 'utf8'));

export function renderQuoteEntry(html) {
  const page = parse(html, { comment: true });
  const quote = page.querySelector('.final__form');
  const form = quote.querySelector('form[name="main-apply"]');
  const hero = page.querySelector('.hero__cta');

  const description = descriptions['/'];
  const head = html.slice(0, hero.range[0]).replace(
    /(<meta (?:name="(?:description|twitter:description)"|property="og:description") content=")[^"]*(")/g,
    (_, prefix, suffix) => prefix + description + suffix
  );

  const purpose = hero.querySelector('a[href="#purpose"]');
  const inquiry = hero.querySelector('a[href="#contact"]');
  purpose.setAttribute('class', 'btn btn--ghost btn--lg');
  purpose.removeAttribute('data-hero-cta');
  inquiry.setAttribute('class', 'btn btn--primary btn--lg');
  inquiry.setAttribute('data-hero-cta', 'primary');
  inquiry.setAttribute('data-cta-loc', 'hero-quote');
  inquiry.setAttribute('href', '#quote-form');
  inquiry.textContent = '기획서 없이 견적 문의';
  inquiry.remove();
  hero.insertAdjacentHTML('afterbegin', inquiry.toString());

  quote.setAttribute('id', 'quote-form');
  quote.querySelector('.af-title').textContent = '프로젝트 견적 문의';
  quote.querySelector('.af-desc').textContent = '이름과 연락처를 남겨주세요. 필요한 기능을 적어주시면 견적 검토에 도움이 됩니다.';
  form.insertAdjacentHTML('afterbegin', '<input type="hidden" name="industry"><input type="hidden" name="cta_location" value="home-quote">');
  form.querySelector('.af-submit').textContent = '견적 문의 보내기';

  const optionalGroups = ['#af-email', '#af-budget', '#af-ref'].map(selector =>
    form.querySelector(selector).closest(selector === '#af-ref' ? '.af-field' : '.af-row')
  );
  const optionalFields = optionalGroups.map(group => group.toString()).join('\n');
  optionalGroups.forEach(group => group.remove());
  form.querySelector('.af-check').insertAdjacentHTML('beforebegin',
    '<details class="af-options"><summary>이메일·예산·일정 등 추가 정보 (선택)</summary>' +
    '<div class="af-options__fields">' + optionalFields + '</div></details>');
  hero.insertAdjacentHTML('beforeend', '<a class="btn btn--ghost btn--lg" href="/guide/quote/#project-brief" data-cta="project-brief" data-cta-loc="hero">기획서로 견적 요청</a>');
  return head + hero.toString() +
    html.slice(hero.range[1], quote.range[0]) + quote.toString() + html.slice(quote.range[1]);
}
