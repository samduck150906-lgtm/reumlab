import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { DELIVERY_EVIDENCE, deliveryEvidenceSchema, deliveryEvidenceText } from '../lib/delivery-evidence';
import { SITE } from '../lib/seo';
import pairs from '../content/language-pairs.json';
// @ts-ignore shared build helper
import { readSitemapLocs } from './read-sitemap.mjs';

const out = process.argv[2] ?? 'out';
const sitemap = new Set(readSitemapLocs(out));
const text = (value: string) => value.replace(/\s+/g, '').normalize('NFC');
const full = readFileSync(join(out, 'llms-full.txt'), 'utf8');
assert.equal(DELIVERY_EVIDENCE.length, 14);
assert.equal(new Set(DELIVERY_EVIDENCE.map(r => r.path)).size, 14);
let rowCount = 0, links = 0;
for (const record of DELIVERY_EVIDENCE) {
  const url = `${SITE.domain}${record.path}`;
  assert.ok(sitemap.has(url), `Worksheet accidentally on a held or noindex URL: ${url}`);
  const doc = parse(readFileSync(join(out, record.path.slice(1), 'index.html'), 'utf8'));
  assert.equal(doc.querySelectorAll('section.delivery-evidence').length, 1, record.path);
  assert.equal(doc.querySelector('html')?.getAttribute('lang'), record.language);
  assert.ok(doc.querySelector('link[href="/assets/delivery-evidence.css"]'));
  const section = doc.querySelector('section.delivery-evidence')!;
  assert.equal(section.querySelector('h2')?.textContent, record.title);
  assert.equal(section.querySelector('.delivery-evidence-answer')?.textContent, record.answer);
  const schema = JSON.parse(section.querySelector('script[type="application/ld+json"]')!.textContent);
  assert.deepEqual(schema, deliveryEvidenceSchema(record));
  assert.equal(section.querySelectorAll('tbody tr').length, record.rows.length);
  for (const row of record.rows) {
    const id = `${record.id}-${row.id}`;
    assert.equal(doc.querySelectorAll(`[id="${id}"]`).length, 1, `Duplicate citation anchor ${url}#${id}`);
    const element = section.querySelector(`[id="${id}"]`)!;
    assert.ok(text(element.textContent).includes(text(row.check)));
    assert.ok(text(element.textContent).includes(text(row.output)));
    assert.ok(full.includes(row.check) && full.includes(row.output));
    rowCount++;
  }
  for (const anchor of section.querySelectorAll('a[href]')) {
    const target = new URL(anchor.getAttribute('href')!, url);
    if (target.origin !== SITE.domain) { assert.equal(target.protocol, 'https:'); continue; }
    const file = join(out, decodeURIComponent(target.pathname).slice(1), 'index.html');
    assert.ok(existsSync(file), `Broken worksheet link: ${url} -> ${target.href}`);
    if (target.hash) {
      const targetDoc = target.pathname === record.path ? doc : parse(readFileSync(file, 'utf8'));
      assert.ok(targetDoc.querySelectorAll('[id]').some(n => n.id === decodeURIComponent(target.hash.slice(1))), `Broken citation fragment ${target.href}`);
    }
    links++;
  }
  if (record.language === 'ko') {
    const alternate = pairs[record.path as keyof typeof pairs];
    const en = DELIVERY_EVIDENCE.find(r => r.path === alternate);
    assert.ok(en && en.language === 'en');
    assert.equal(en.id, record.id);
    assert.deepEqual(en.rows.map(r => r.id), record.rows.map(r => r.id));
  }
}
assert.ok(full.includes(deliveryEvidenceText('ko')));
assert.ok(readFileSync(join(out, 'en/llms.txt'), 'utf8').includes(deliveryEvidenceText('en')));
assert.ok(readFileSync(join(out, 'assets/delivery-evidence.css'), 'utf8').includes(':focus-visible'));
const report = { checked_at: new Date().toISOString(), passed: true, localized_pages: DELIVERY_EVIDENCE.length,
  bilingual_scope_pairs: 7, acceptance_rows: rowCount, validated_internal_links_and_fragments: links,
  paths: DELIVERY_EVIDENCE.map(r => r.path), sources: [...new Set(DELIVERY_EVIDENCE.flatMap(r => r.rows.map(row => new URL(row.source.href, SITE.domain).href)))],
  schema_matches_visible_content: true, english_and_full_text_exports_match: true,
  fabricated_customer_results_added: false, actual_indexing_or_citation_gain_claimed: false };
mkdirSync('docs/search-audit', { recursive: true });
writeFileSync('docs/search-audit/delivery-evidence-verification.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
