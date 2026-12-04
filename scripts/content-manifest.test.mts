import test from 'node:test';
import assert from 'node:assert/strict';
import { contentFingerprint, syncSitemapIndexLastmod } from './content-manifest.mjs';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';

const page = (body: string, build = 'a') => `<html><head><title>설계 안내</title><meta name="description" content="검수 기준"><link rel="canonical" href="https://reumlab.com/guide/"><script src="/_next/${build}.js"></script></head><body><nav>메뉴 ${build}</nav><main>${body}<script>window.build="${build}"</script></main><footer>${build}</footer></body></html>`;
test('build assets and shared chrome do not refresh editorial lastmod', () => {
  assert.equal(contentFingerprint(page('<h1>검수</h1><p>권한을 확인합니다.</p>', 'a')), contentFingerprint(page('<h1>검수</h1><p>권한을 확인합니다.</p>', 'b')));
});
test('content and destination changes refresh editorial lastmod', () => {
  const original=contentFingerprint(page('<p>권한을 확인합니다.</p><a href="/cost/">비용</a>'));
  assert.notEqual(original,contentFingerprint(page('<p>환불 권한을 확인합니다.</p><a href="/cost/">비용</a>')));
  assert.notEqual(original,contentFingerprint(page('<p>권한을 확인합니다.</p><a href="/app/">비용</a>')));
});

test('shared inquiry presentation is UI while original editorial wording remains fingerprinted',()=>{
  const original=page('<h1>검수 기준</h1><p>권한을 확인합니다.</p>');
  const enhanced=page('<h1>검수 기준</h1><p>권한을 확인합니다.</p><section data-seo-contact><h2>상담하기</h2><a href="/#contact">문의폼</a></section>');
  assert.equal(contentFingerprint(original),contentFingerprint(enhanced));
  assert.notEqual(contentFingerprint(original),contentFingerprint(enhanced.replace('권한을 확인합니다.','운영 권한과 복원을 확인합니다.')));
});

test('new reciprocal language mappings are meaningful changes; absence preserves old hashes', () => {
  const original=page('<p>Unchanged content</p>');
  const alternate=(href:string)=>original.replace('</head>',`<link rel="alternate" hreflang="en" href="${href}"></head>`);
  assert.notEqual(contentFingerprint(original),contentFingerprint(alternate('https://reumlab.com/en/')));
  assert.notEqual(contentFingerprint(alternate('https://reumlab.com/en/')),contentFingerprint(alternate('https://reumlab.com/en/app-development/')));
});

test('final child dates replace stale sitemap-index dates and remain stable on repeat', () => {
  const dir = mkdtempSync(join(tmpdir(), 'reumlab-sitemap-dates-'));
  try {
    const index = '<sitemapindex><sitemap><loc>https://reumlab.com/sitemap-cost.xml</loc><lastmod>2026-08-17T14:11:20.000Z</lastmod></sitemap><sitemap><loc>https://reumlab.com/sitemap-pages.xml</loc></sitemap></sitemapindex>';
    writeFileSync(join(dir, 'sitemap.xml'), index);
    writeFileSync(join(dir, 'sitemap-cost.xml'), '<urlset><url><loc>https://reumlab.com/cost/academy/</loc><lastmod>2026-10-20T05:43:05.510Z</lastmod></url><url><loc>https://reumlab.com/cost/hospital/</loc><lastmod>2026-09-01T00:00:00.000Z</lastmod></url></urlset>');
    writeFileSync(join(dir, 'sitemap-pages.xml'), '<urlset><url><loc>https://reumlab.com/</loc><lastmod>2026-10-19T10:00:00.000Z</lastmod></url></urlset>');
    syncSitemapIndexLastmod(dir);
    const first = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
    assert.ok(!first.includes('2026-08-17'));
    assert.match(first, /sitemap-cost\.xml<\/loc><lastmod>2026-10-20T05:43:05\.510Z<\/lastmod>/);
    assert.match(first, /sitemap-pages\.xml<\/loc><lastmod>2026-10-19T10:00:00\.000Z<\/lastmod>/);
    syncSitemapIndexLastmod(dir);
    assert.equal(readFileSync(join(dir, 'sitemap.xml'), 'utf8'), first);
  } finally {
    assert.ok(resolve(dir).startsWith(resolve(tmpdir())+sep));
    assert.ok(dir.includes('reumlab-sitemap-dates-'));
    rmSync(dir, { recursive: true, force: true });
  }
});
