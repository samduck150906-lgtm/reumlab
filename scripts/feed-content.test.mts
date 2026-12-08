import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'node-html-parser';
import { articleForFeed, cdata, validContentDate, compareFeedRecency } from './lib/feed-content.mjs';
import { publicWebCasesMarkup } from '../lib/public-web-cases.mjs';
test('feed preserves complete headings, tables, FAQs and source text while resolving links', () => {
  const page = parse('<main><article><h1>검증 가이드</h1><p>'+ '검증할 실제 본문입니다. '.repeat(15) +'</p><table><tr><td>380만 원</td></tr></table><h2>질문</h2><p>전체 답변</p><a href="../other/?a=1&amp;b=2">근거</a><a href="#scope">범위</a><script>doNotPublish()</script></article></main>');
  const html = articleForFeed(page, 'https://reumlab.com/guide/test/');
  assert.ok(html.includes('전체 답변')); assert.ok(html.includes('380만 원'));
  assert.ok(html.includes('https://reumlab.com/guide/other/?a=1&amp;b=2'));
  assert.ok(html.includes('https://reumlab.com/guide/test/#scope'));
  assert.ok(!html.includes('doNotPublish'));
});
test('feed keeps the public case thumbnail and enlargement link with absolute URLs', () => {
  const page = parse('<main><article><h1>기업용 서비스 가이드</h1>' + publicWebCasesMarkup('business') + '</article></main>');
  const article = parse(articleForFeed(page, 'https://reumlab.com/guide/b2b-saas-guide/'));
  assert.equal(article.querySelector('img')?.getAttribute('src'), 'https://reumlab.com/assets/public-web-cases/acarert-720.webp');
  assert.equal(article.querySelector('.rl-case-image')?.getAttribute('href'), 'https://reumlab.com/assets/public-web-cases/acarert-1440.webp');
  assert.equal(article.querySelector('img')?.hasAttribute('srcset'), false);
  assert.equal(article.querySelector('img')?.hasAttribute('sizes'), false);
  assert.equal(page.querySelector('img')?.hasAttribute('srcset'), true);
});

test('CDATA terminators cannot truncate or inject XML', () => {
  assert.equal(cdata('a]]>b'), '<![CDATA[a]]]]><![CDATA[>b]]>');
});
test('missing body and unsupported URLs fail closed', () => {
  assert.throws(() => articleForFeed(parse('<main/>'), 'https://reumlab.com/guide/test/'), /Missing/);
  assert.throws(() => articleForFeed(parse('<main><article><h1>x</h1><a href="javascript:alert(1)">bad</a></article></main>'), 'https://reumlab.com/guide/test/'), /Unsupported/);
});
test('content dates are real calendar dates and never arbitrary build times', () => {
  assert.equal(validContentDate('2026-10-20').toISOString(), '2026-10-20T00:00:00.000Z');
  assert.throws(() => validContentDate('2026-02-30')); assert.throws(() => validContentDate('not-a-date'));
});

test('RSS prioritizes an actually revised article without changing its publication date', () => {
  const revised = { link: '/guide/updated/', publishedAt: '2026-08-20', updatedAt: '2026-12-03' };
  const newer = { link: '/guide/newer/', publishedAt: '2026-11-25' };
  const sameDate = { link: '/guide/z/', publishedAt: '2026-08-20', updatedAt: '2026-12-03' };
  assert.deepEqual([newer, sameDate, revised].sort(compareFeedRecency), [revised, sameDate, newer]);
  assert.equal(revised.publishedAt, '2026-08-20');
  assert.throws(() => compareFeedRecency({ ...newer, updatedAt: '2026-01-01' }, revised), /predates/);
});
