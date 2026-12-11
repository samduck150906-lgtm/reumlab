import assert from 'node:assert/strict';
import test from 'node:test';
import { parse } from 'node-html-parser';
import { publicWebCasesMarkup } from '../lib/public-web-cases.mjs';

const homepage = 'https://jndsystem.kr/';
const screenshot = '/assets/public-web-cases/jnd-system-1440.webp';

test('only J&D has a homepage link, in the last public case card', () => {
  for (const view of ['web', 'seo', 'geo', 'programmatic', 'en-web', 'en-seo']) {
    const section = parse(publicWebCasesMarkup(view));
    const cards = section.querySelectorAll('.rl-case-card');
    const card = cards.at(-1);
    assert.equal(cards.length, 5, view);
    assert.equal(card?.querySelector('h3')?.text, view.startsWith('en-') ? 'J&D System' : '제이앤디시스템', view);
    assert.deepEqual(section.querySelectorAll('.rl-case-domain a').map((link) => link.getAttribute('href')), [homepage], view);
    assert.equal(card?.querySelector('.rl-case-copy > .rl-case-domain:last-child > a')?.text, 'jndsystem.kr', view);
    assert.deepEqual(card?.querySelectorAll('a').map((link) => link.getAttribute('href')), [screenshot, homepage], view);
    assert.equal(card?.querySelector('.rl-case-image > img')?.getAttribute('src'), '/assets/public-web-cases/jnd-system-720.webp', view);
    assert.equal(card?.querySelector('.rl-case-domain a')?.hasAttribute('onclick'), false, view);
  }
});

test('single industry case cards retain their unlinked domain and image link', () => {
  for (const view of ['laundry', 'business']) {
    const card = parse(publicWebCasesMarkup(view)).querySelector('.rl-case-card');
    assert.equal(card?.querySelector('.rl-case-domain')?.text, 'acarert.co.kr', view);
    assert.deepEqual(card?.querySelectorAll('a').map((link) => link.getAttribute('href')), ['/assets/public-web-cases/acarert-1440.webp'], view);
  }
});
