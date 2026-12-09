import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { SEARCH_DESCRIPTION_REPAIRS } from '../lib/search-descriptions';
// @ts-ignore shared helper
import { readSitemapLocs } from './read-sitemap.mjs';

const out = process.argv[2] ?? 'out';
const sitemap = new Set(readSitemapLocs(out));
assert.equal(Object.keys(SEARCH_DESCRIPTION_REPAIRS).length, 50);
assert.equal(new Set(Object.values(SEARCH_DESCRIPTION_REPAIRS)).size, 50);
const shortSearchDescriptions = new Set(['/', '/seo-website/', '/blog/gym-membership-app/']);
const rows = [];
for (const [path, expected] of Object.entries(SEARCH_DESCRIPTION_REPAIRS)) {
  const url = `https://reumlab.com${path}`;
  assert.ok(sitemap.has(url), `Do not open a held or noindex page: ${path}`);
  const doc = parse(readFileSync(join(out, path.slice(1), 'index.html'), 'utf8'));
  assert.equal(doc.querySelector('meta[name="description"]')?.getAttribute('content'), expected, path);
  for (const selector of ['meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    const node = doc.querySelector(selector);
    if (node) assert.equal(node.getAttribute('content'), expected, `${selector}: ${path}`);
  }
  assert.equal(doc.querySelectorAll('h1').length, 1);
  assert.equal(doc.querySelector('link[rel="canonical"]')?.getAttribute('href'), url);
  const [min, max] = shortSearchDescriptions.has(path) ? [40, 80] : [150, 229];
  assert.ok(expected.length >= min && expected.length <= max, `Review scope summary: ${path}`);
  rows.push({ path, description_chars: expected.length });
}
const redirects = readFileSync(join(out, '_redirects'), 'utf8');
const aliases: [string, string][] = [
  ['/blog/ai-chatbot-gaebal-sijak-beobeun/', '/guide/chatbot-cost/'],
  ['/blog/flutter-12/', '/flutter/'],
  ['/blog/landing-page-jejak-biyong/', '/guide/web-cost/'],
  ['/portfolio/marbee-marketer-matching/', '/portfolio/life-match/'],
  ['/portfolio/ute-studio-rental/', '/portfolio/space-booking/'],
  ['/portfolio/role-prompt-engine-app/', '/ai-development/'],
  ['/portfolio/ai-handler/', '/ai-development/'],
  ['/솔루션saas/', '/ai-development/'],
];
for (const [from, to] of aliases) {
  const rule = redirects.split(/\r?\n/).find(line => {
    const parts = line.trim().split(/\s+/);
    return parts[0] === from && parts[1] === to && /^301!?$/.test(parts[2]);
  });
  assert.ok(rule, `Missing explicit legacy redirect ${from} -> ${to}`);
  if (/[가-힣]/.test(from)) assert.ok(redirects.includes(encodeURI(from)));
  assert.ok(sitemap.has(`https://reumlab.com${to}`));
  assert.ok(!sitemap.has(`https://reumlab.com${from}`));
  assert.ok(existsSync(join(out, to.slice(1), 'index.html')));
}
assert.ok(!redirects.split(/\r?\n/).some(line => /^\/blog\/-5\/?\s/.test(line)), 'Do not redirect an unidentified removed draft to an unrelated page');
const report = { checked_at: new Date().toISOString(), passed: true, rewritten_descriptions: rows.length,
  description_rows: rows, explicit_legacy_aliases: aliases, expected_public_sitemap_urls: sitemap.size,
  excluded_pages_opened: false, actual_indexing_or_ranking_gain_claimed: false };
mkdirSync('docs/search-audit', { recursive: true });
writeFileSync('docs/search-audit/search-repair-verification.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
