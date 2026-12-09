import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import nextEnv from '@next/env';
import { parse } from 'node-html-parser';
import { naverVerification, RSS_URL } from '../lib/naver-publishing';
import { SITE } from '../lib/seo';
import { readSitemapLocs } from './read-sitemap.mjs';

// Legacy static pages and English exports do not inherit the Next layout.
// Reconcile shared publishing tags in the generated head only.
const out = 'out';
nextEnv.loadEnvConfig(process.cwd());
const verification = `<meta name="naver-site-verification" content="${naverVerification()}"/>`;
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
if (googleVerification && !/^[A-Za-z0-9_-]+$/.test(googleVerification)) throw new Error('Invalid Google verification tag');
const feed = `<link rel="alternate" type="application/rss+xml" title="${SITE.name} ${SITE.nameEn} RSS" href="${RSS_URL}"/>`;
const files = (await readdir(out, { withFileTypes: true, recursive: true }))
  .filter((entry) => entry.isFile() && /\.html$/i.test(entry.name))
  .filter((entry) => !/^(?:404|__forms|google[\w-]*|naver[\w-]*)\.html$/i.test(entry.name));
const sitemap = new Map<string, string>(readSitemapLocs(out).map((url: string) => {
  const path = decodeURIComponent(new URL(url).pathname).slice(1);
  return [path.endsWith('/') || !path ? `${path}index.html` : path, url];
}));
const preview = ['max-snippet:-1', 'max-image-preview:large', 'max-video-preview:-1'];
const explicitPreview = /^(?:max-snippet|max-image-preview|max-video-preview)\s*:/i;
let published = 0;

function setTag(head: string, pattern: RegExp, tag: string) {
  let found = false;
  const updated = head.replace(pattern, () => {
    if (found) return '';
    found = true;
    return tag;
  });
  return found ? updated : `${updated}\n${tag}\n`;
}

function publishSearchPreview(head: string, canonical: string) {
  const document = parse(head);
  if (document.querySelector('link[rel="canonical"]')?.getAttribute('href') !== canonical) {
    throw new Error(`Sitemap URL does not match its page canonical: ${canonical}`);
  }
  for (const name of ['robots', 'googlebot']) {
    const tags = document.querySelectorAll(`meta[name="${name}"]`);
    if (name === 'googlebot' && !tags.length) continue;
    const directives = tags.flatMap((tag) => (tag.getAttribute('content') ?? '').split(','))
      .map((item) => item.trim().toLowerCase()).filter(Boolean);
    if (directives.some((item) => /^(?:none|noindex|nofollow|nosnippet)$/.test(item))) {
      throw new Error(`Review conflicting ${name} directives on sitemap URL: ${canonical}`);
    }
    const additional = directives.filter((item) => item !== 'index' && item !== 'follow' && !explicitPreview.test(item));
    if (additional.some((item) => /[<>"&]/.test(item))) throw new Error(`Invalid ${name} directive on ${canonical}`);
    const content = [...new Set(['index', 'follow', ...preview, ...additional])].join(', ');
    head = setTag(head, new RegExp(`<meta\\b(?=[^>]*\\bname=["']${name}["'])[^>]*>`, 'gi'), `<meta name="${name}" content="${content}"/>`);
  }
  return head;
}

for (let index = 0; index < files.length; index += 24) {
  await Promise.all(files.slice(index, index + 24).map(async (entry) => {
    const file = join(entry.parentPath, entry.name);
    const canonical = sitemap.get(relative(out, file).split(sep).join('/'));
    const html = await readFile(file, 'utf8');
    const next = html.replace(/(<head\b[^>]*>)([\s\S]*?)(<\/head>)/i, (_match, open, head, close) => {
      const owned = setTag(head, /<meta\b(?=[^>]*\bname=["']naver-site-verification["'])[^>]*>/gi, verification);
      const verified = googleVerification ? setTag(owned, /<meta\b(?=[^>]*\bname=["']google-site-verification["'])[^>]*>/gi,
        `<meta name="google-site-verification" content="${googleVerification}"/>`) : owned;
      const linked = setTag(verified, /<link\b(?=[^>]*\btype=["']application\/rss\+xml["'])[^>]*>/gi, feed);
      if (!canonical) return `${open}${linked}${close}`;
      const updated = publishSearchPreview(linked, canonical);
      published++;
      return `${open}${updated}${close}`;
    });
    if (next !== html) await writeFile(file, next, 'utf8');
  }));
}

if (!sitemap.size || published !== sitemap.size) throw new Error(`Search preview coverage: ${published}/${sitemap.size} sitemap URLs`);
console.log(`Naver ownership and RSS discovery checked on ${files.length} generated HTML files`);
console.log(`Search preview directives checked on ${published} canonical sitemap URLs`);
