import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import nextEnv from '@next/env';
import { naverVerification, RSS_URL } from '../lib/naver-publishing';
import { SITE } from '../lib/seo';

// Legacy static pages and English exports do not inherit the Next layout.
// Reconcile the two common publishing tags in the generated head only.
const out = 'out';
nextEnv.loadEnvConfig(process.cwd());
const verification = `<meta name="naver-site-verification" content="${naverVerification()}"/>`;
const feed = `<link rel="alternate" type="application/rss+xml" title="${SITE.name} ${SITE.nameEn} RSS" href="${RSS_URL}"/>`;
const files = (await readdir(out, { withFileTypes: true, recursive: true }))
  .filter((entry) => entry.isFile() && /\.html$/i.test(entry.name))
  .filter((entry) => !/^(?:404|__forms|google[\w-]*|naver[\w-]*)\.html$/i.test(entry.name));

function setTag(head: string, pattern: RegExp, tag: string) {
  let found = false;
  const updated = head.replace(pattern, () => {
    if (found) return '';
    found = true;
    return tag;
  });
  return found ? updated : `${updated}\n${tag}\n`;
}

for (let index = 0; index < files.length; index += 24) {
  await Promise.all(files.slice(index, index + 24).map(async (entry) => {
    const file = join(entry.parentPath, entry.name);
    const html = await readFile(file, 'utf8');
    const next = html.replace(/(<head\b[^>]*>)([\s\S]*?)(<\/head>)/i, (_match, open, head, close) => {
      const owned = setTag(head, /<meta\b(?=[^>]*\bname=["']naver-site-verification["'])[^>]*>/gi, verification);
      const linked = setTag(owned, /<link\b(?=[^>]*\btype=["']application\/rss\+xml["'])[^>]*>/gi, feed);
      return `${open}${linked}${close}`;
    });
    if (next !== html) await writeFile(file, next, 'utf8');
  }));
}

console.log(`Naver ownership and RSS discovery checked on ${files.length} generated HTML files`);
