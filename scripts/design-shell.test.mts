import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { applyShell, scriptPolicy, themeCompanion } from './design-shell.mjs';

test('script policy hashes exact inline bytes and forbids blanket inline/eval and unknown script origins', () => {
  const body = 'window.example = "검증";\n';
  const hash = createHash('sha256').update(body).digest('base64');
  const policy = scriptPolicy(`<html><head><script>${body}</script><script src="/_next/a.js"></script></head><body></body></html>`);
  assert.ok(policy.includes(`'sha256-${hash}'`));
  assert.ok(!policy.includes("'unsafe-inline'") && !policy.includes("'unsafe-eval'"));
  assert.ok(policy.includes("script-src-attr 'none'"));
  assert.throws(() => scriptPolicy('<script src="https://unreviewed.example/a.js"></script>'), /Unreviewed/);
  assert.ok(scriptPolicy('<script src="https://ssl.pstatic.net/melona/libs/gfp-nac-module/synchronizer.js"></script>').includes('synchronizer.js'));
  assert.throws(() => scriptPolicy('<script src="https://ssl.pstatic.net/unreviewed.js"></script>'), /Unreviewed/);
  assert.throws(() => scriptPolicy('<a href="javascript:alert(1)">x</a>'), /javascript/);
});

test('legacy demo event handlers require exact decoded-value hashes', () => {
  const hash = createHash('sha256').update('open("a")').digest('base64');
  const policy = scriptPolicy('<button onclick="open(&quot;a&quot;)">x</button>');
  assert.ok(policy.includes(`'unsafe-hashes' 'sha256-${hash}'`));
});

test('theme companions retain light colors and opacity variables, preserve SVG and font faces', () => {
  const result = themeCompanion(':root{--bg:#fff}.card{background:var(--bg);color:#172c48;border:1px solid #ced9e8}.alpha{background:rgb(255 255 255 / var(--tw-bg-opacity,1))}.logo{fill:#fff;stroke:#000}@font-face{font-family:x;src:url(/x.woff2)}');
  assert.equal(result.coverage.declarations, 5);
  assert.ok(result.css.includes('255 255 255'));
  assert.ok(result.css.includes('15 25 43'));
  assert.ok(result.css.includes('light-dark(') && result.css.includes('--semantic-surface') && result.css.includes('--component-'));
  assert.ok(result.css.includes('var(--tw-bg-opacity,1)'));
  assert.ok(!result.css.includes('.logo') && !result.css.includes('@font-face'));
});

test('minified translucent HSL surfaces receive dark colors without losing opacity', () => {
  const result = themeCompanion('.header{background:hsla(0,0%,100%,.97);color:hsl(210 50% 20%)}');
  assert.equal(result.coverage.declarations, 2);
  assert.ok(result.css.includes('15 25 43'));
  assert.ok(result.css.includes('/ .97'));
  assert.ok(result.css.includes('25.5 51 76.5'));
});

test('theme CSS preserves later resets and section-scoped variables rather than freezing root literals', () => {
  const result = themeCompanion(':root{--ink:#0b1b33}.home{--ink:#14243b}.card{color:var(--ink);background:#fff}.card{background:none;color:inherit}.reset{all:unset}');
  assert.ok(result.css.includes('var(--reumlab-text-ink,var(--ink))'));
  assert.ok(result.css.includes('.home'));
  assert.ok(result.css.includes('20 36 59'));
  assert.ok(result.css.includes('background:none;color:inherit'));
  assert.ok(result.css.includes('all:unset'));
  assert.ok(result.css.lastIndexOf('background:none') > result.css.indexOf('background:var('));
});

test('final shell preserves all body bytes, canonical, schema, forms and existing hashed stylesheets', () => {
  const dir = mkdtempSync(join(tmpdir(), 'reumlab-shell-')); mkdirSync(join(dir, '_next'));
  const css = '.page{background:#fff;color:#0b1b33}'; writeFileSync(join(dir, '_next', 'original-hash.css'), css);
  writeFileSync(join(dir, 'styles.css'), 'body{background:#f9fafb;color:#14243b}');
  const body = '<body><main><h1>공개 본문</h1><form method="post"><input name="form-name" value="main-apply"></form></main><script>self.__next_f=[];</script><script type="application/ld+json">{"@type":"Service"}</script></body></html>';
  const head = '<html lang="ko"><head><link rel="canonical" href="https://reumlab.com/example/"><link rel="manifest" href="/site.webmanifest"><link rel="stylesheet" href="/_next/original-hash.css"><link rel="stylesheet" href="styles.css"></head>';
  writeFileSync(join(dir, 'index.html'), head + body); writeFileSync(join(dir, 'verification.html'), 'verification-only');
  writeFileSync(join(dir, 'static.html'), '<html><head><link rel="manifest" href="/site.webmanifest"></head><body>Static page</body></html>');
  const report = applyShell(dir); const html = readFileSync(join(dir, 'index.html'), 'utf8');
  assert.equal(report.pages, 2); assert.equal(report.original_assets_rewritten, 0);
  assert.equal(report.companions, 2);
  assert.ok(html.includes('media="(prefers-color-scheme: dark)"'));
  assert.ok(html.includes('defer data-reumlab-shell'));
  assert.ok(html.indexOf('data-reumlab-preference') < html.indexOf('href="/_next/original-hash.css"'));
  assert.ok(html.includes('data-reumlab-theme-media'));
  assert.ok(html.includes('href="/site.webmanifest" crossorigin="use-credentials"'));
  assert.ok(!readFileSync(join(dir, 'static.html'), 'utf8').includes('crossorigin='));
  assert.equal(html.slice(html.indexOf('<body>')), body);
  assert.ok(html.includes('href="https://reumlab.com/example/"'));
  assert.equal(readFileSync(join(dir, '_next', 'original-hash.css'), 'utf8'), css);
  assert.equal(readFileSync(join(dir, 'verification.html'), 'utf8'), 'verification-only');
  assert.throws(() => applyShell(dir), /once/);
});
