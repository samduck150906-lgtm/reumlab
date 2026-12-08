/** Add an opt-in theme shell and document-specific script policy to final static HTML.
 * Existing hashed assets, editorial HTML, metadata and URLs are never rewritten.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';
import { parse } from 'node-html-parser';
import { analyticsLoaderBodies } from '../lib/flight-script-bodies.mjs';
import { TOSS_DIALOG_SCRIPT } from '../lib/toss-partner-dialog.mjs';
import { readSitemapLocs } from './read-sitemap.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const digest = (s) => createHash('sha256').update(s).digest('hex');
const cspHash = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
const scriptHosts = new Set([
  'https://www.googletagmanager.com', 'https://connect.facebook.net',
  'https://wcs.naver.net', 'https://wcs.pstatic.net',
]);
// Existing Naver WCS loads this reviewed module dynamically. Limit the extra
// permission to the exact URL, rather than opening the entire CDN origin.
const scriptUrls = new Set(['https://ssl.pstatic.net/melona/libs/gfp-nac-module/synchronizer.js']);
const preferenceScript = `(function(){try{var m=localStorage.getItem('reumlab-theme');if(m==='light'||m==='dark')document.documentElement.setAttribute('data-theme',m)}catch(e){}})();`;
const mediaScript = `(function(){var q=matchMedia('(prefers-color-scheme: dark)');function sync(){var m=document.documentElement.getAttribute('data-theme');var dark=m==='dark'||(!m&&q.matches);document.querySelectorAll('link[data-reumlab-theme]').forEach(function(l){l.media=dark?'all':'not all'})}sync();window.addEventListener('reumlab-theme-change',sync);if(q.addEventListener)q.addEventListener('change',sync)})();`;

export function scriptPolicy(html) {
  const doc = parse(html, { comment: true });
  const hashes = new Set();
  // next/script inserts this exact existing body after hydration. It lives in
  // Flight, so hashing only the visible wrapper would block it under CSP.
  for (const body of analyticsLoaderBodies(html)) hashes.add(cspHash(body));
  for (const s of doc.querySelectorAll('script')) {
    const src = s.getAttribute('src');
    if (!src) { if (s.innerHTML.trim()) hashes.add(cspHash(s.innerHTML)); continue; }
    const u = new URL(src, 'https://reumlab.com');
    if (u.origin !== 'https://reumlab.com' && !scriptHosts.has(u.origin) && !scriptUrls.has(u.href)) {
      throw new Error(`Unreviewed script origin: ${u.origin}`);
    }
  }
  const handlers = new Set();
  for (const node of doc.querySelectorAll('*')) {
    for (const [name, value] of Object.entries(node.attributes)) {
      if (/^on[a-z]+$/i.test(name)) handlers.add(cspHash(value));
      if (['href', 'src', 'action'].includes(name) && /^\s*javascript:/i.test(value)) {
        throw new Error('javascript: URL must be removed before policy generation');
      }
    }
  }
  // Hashes belong to this document only, including Next's route-specific payload.
  // Style policy remains permissive for existing React styles; no unsafe-eval or
  // unsafe-inline is allowed for scripts. Legacy demo handlers are individually hashed.
  return `base-uri 'self'; object-src 'none'; script-src 'self' ${[...scriptHosts, ...scriptUrls].join(' ')} ${[...hashes].join(' ')}; script-src-attr ${handlers.size ? `'unsafe-hashes' ${[...handlers].join(' ')}` : "'none'"}; form-action 'self'`;
}

function color(token) {
  const s = token.toLowerCase().trim();
  if (s === 'white') return { rgb: [255, 255, 255], alpha: '1' };
  if (s === 'black') return { rgb: [0, 0, 0], alpha: '1' };
  if (/^#[\da-f]{3,8}$/.test(s)) {
    let h = s.slice(1);
    if ([3, 4].includes(h.length)) h = [...h].map(c => c + c).join('');
    if (![6, 8].includes(h.length)) return null;
    return { rgb: [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), alpha: h.length === 8 ? String(parseInt(h.slice(6), 16) / 255) : '1' };
  }
  if (/^hsla?\(/.test(s)) {
    const hsl = token.slice(token.indexOf('(') + 1, -1).match(/^\s*(-?[\d.]+)(?:deg)?\s*(?:,\s*|\s+)([\d.]+)%\s*(?:,\s*|\s+)([\d.]+)%(?:\s*(?:,|\/)\s*([\s\S]+))?\s*$/);
    if (!hsl) return null;
    const h = ((Number(hsl[1]) % 360) + 360) % 360 / 360;
    const sat = Number(hsl[2]) / 100, lum = Number(hsl[3]) / 100;
    if (sat > 1 || lum > 1) return null;
    const f = n => { const k = (n + h * 12) % 12; const a = sat * Math.min(lum, 1 - lum); return 255 * (lum - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
    return { rgb: [f(0), f(8), f(4)].map(c => Number(c.toFixed(5))), alpha: hsl[4]?.trim() || '1' };
  }
  if (!/^rgba?\(/.test(s)) return null;
  const inner = token.slice(token.indexOf('(') + 1, -1);
  const match = inner.match(/^\s*(\d+(?:\.\d+)?)\s*(?:,\s*|\s+)(\d+(?:\.\d+)?)\s*(?:,\s*|\s+)(\d+(?:\.\d+)?)(?:\s*(?:,|\/)\s*([\s\S]+))?\s*$/);
  if (!match) return null;
  const rgb = match.slice(1, 4).map(Number);
  if (rgb.some(c => c > 255)) return null;
  return { rgb, alpha: match[4]?.trim() || '1' };
}

function role(prop) {
  if (prop === 'all') return 'reset';
  if (prop.startsWith('--')) {
    if (/bg|surface|navy|grad/.test(prop)) return 'surface';
    if (/line|border/.test(prop)) return 'border';
    if (/ink|text/.test(prop)) return 'text';
    return null;
  }
  if (/^(background|background-color|background-image)$/.test(prop)) return 'surface';
  if (/^(color|text-decoration-color|caret-color)$/.test(prop)) return 'text';
  if (/^(border(?:-.+)?|outline(?:-color)?|column-rule(?:-color)?)$/.test(prop)) return 'border';
  return null;
}

function darkColor(rgb, type) {
  const max = Math.max(...rgb), min = Math.min(...rgb);
  const light = (max + min) / 510, chroma = max - min;
  if (type === 'surface') {
    // Keep inverse/brand panels; convert pale surfaces, never invert media/SVG.
    if (light > .78 && min > 165) return light > .96 ? [15, 25, 43] : [23, 36, 57];
    return rgb;
  }
  if (type === 'border') return light > .57 ? [77, 98, 129] : rgb;
  if (light > .83) return rgb; // white text on an existing inverse/brand surface
  if (chroma > 45) return rgb.map(c => Math.round(c * .43 + 255 * .57));
  return light < .33 ? [232, 239, 250] : [180, 196, 218];
}

export function themeCompanion(css) {
  const ast = postcss.parse(css);
  const colorVariables = new Set();
  ast.walkDecls(d => { if (d.prop.startsWith('--') && color(d.value)) colorVariables.add(d.prop); });
  const primitives = new Map();
  const coverage = { declarations: 0 };
  function transform(value, type, decl) {
    const parsed = valueParser(value);
    parsed.walk(node => {
      if (node.type === 'function' && node.value.toLowerCase() === 'url') return false;
      if (node.type === 'function' && node.value === 'var') {
        const name = node.nodes[0]?.value;
        if (colorVariables.has(name)) {
          // Keep variable scopes and fallbacks. Never substitute a root literal
          // for a variable that an individual section may redefine.
          const originalReference = valueParser.stringify(node);
          node.type = 'word'; node.value = `var(--reumlab-${type}-${name.slice(2)},${originalReference})`; delete node.nodes;
        }
        return false;
      }
      const literal = node.type === 'function' ? valueParser.stringify(node) : node.value;
      const c = color(literal);
      if (!c) return;
      const dark = darkColor(c.rgb, type);
      const key = digest(c.rgb.join(',') + ':' + dark.join(',')).slice(0, 10);
      primitives.set(key, { light: c.rgb.join(' '), dark: dark.join(' ') });
      const id = digest(`${decl.parent.selector}:${decl.prop}:${literal}`).slice(0, 10);
      const semantic = `--semantic-${type}-${id}`, component = `--component-${id}`;
      const alpha = c.alpha === '1' ? '' : ` / ${c.alpha}`;
      decl.cloneBefore({ prop: semantic, value: `light-dark(rgb(var(--primitive-${key}-light)${alpha}),rgb(var(--primitive-${key}-dark)${alpha}))`, important: false });
      decl.cloneBefore({ prop: component, value: `var(${semantic})`, important: false });
      node.type = 'word'; node.value = `var(${component})`; delete node.nodes;
      return false;
    });
    return parsed.toString();
  }
  function copy(container) {
    const result = container.clone({ nodes: [] });
    for (const node of container.nodes || []) {
      if (node.type === 'atrule') {
        if (!['media', 'supports', 'layer', 'container'].includes(node.name)) continue;
        const nested = copy(node); if (nested.nodes?.length) result.append(nested);
      } else if (node.type === 'rule') {
        const rule = node.clone({ nodes: [] });
        for (const d of node.nodes || []) {
          if (d.type !== 'decl') continue;
          if (colorVariables.has(d.prop) && color(d.value)) {
            for (const variableRole of ['surface', 'text', 'border']) {
              const alias = d.clone({ prop: `--reumlab-${variableRole}-${d.prop.slice(2)}` }); rule.append(alias);
              alias.value = transform(alias.value, variableRole, alias);
            }
          }
          const type = role(d.prop); if (!type) continue;
          const decl = d.clone(); rule.append(decl);
          const value = transform(decl.value, type, decl);
          // Colorless resets (none/currentColor/inherit/border:0) must remain in
          // order, or an earlier themed declaration would win the cascade.
          if (value !== decl.value) coverage.declarations++;
          decl.value = value;
        }
        if (rule.nodes.length) result.append(rule);
      }
    }
    return result;
  }
  const transformed = copy(ast);
  if (!coverage.declarations) return { css: '', coverage };
  const tokens = [...primitives].map(([key, c]) => `--primitive-${key}-light:${c.light};--primitive-${key}-dark:${c.dark}`).join(';');
  // Older browsers keep the original stylesheet, with no invalid variable fallback.
  return { css: `@supports(color:light-dark(white,black)){:root{${tokens}}${transformed.toString()}}`, coverage };
}

export function applyShell(dir) {
  const assetDir = join(dir, 'assets/design'); mkdirSync(assetDir, { recursive: true });
  const globalCss = readFileSync(join(ROOT, 'public/assets/theme-shell.css'), 'utf8');
  const globalJs = readFileSync(join(ROOT, 'public/assets/theme-shell.js'), 'utf8');
  const baseName = `shell-${digest(globalCss).slice(0, 12)}.css`, scriptName = `shell-${digest(globalJs).slice(0, 12)}.js`;
  writeFileSync(join(assetDir, baseName), globalCss); writeFileSync(join(assetDir, scriptName), globalJs);
  const tossCss = readFileSync(join(ROOT, 'public/assets/toss-partner-dialog.css'), 'utf8');
  const tossStyleName = `toss-partner-${digest(tossCss).slice(0, 12)}.css`;
  const tossScriptName = `toss-partner-${digest(TOSS_DIALOG_SCRIPT).slice(0, 12)}.js`;
  writeFileSync(join(assetDir, tossStyleName), tossCss);
  writeFileSync(join(assetDir, tossScriptName), TOSS_DIALOG_SCRIPT);
  const publicRoutes = new Set(readSitemapLocs(dir).map(url => decodeURIComponent(new URL(url).pathname)));
  const remainingPublicRoutes = new Set(publicRoutes);
  const tossAssets = `<link rel="stylesheet" href="/assets/design/${tossStyleName}"><script src="/assets/design/${tossScriptName}" defer data-reumlab-toss-dialog></script>`;
  let tossPages = 0;
  const cache = new Map(); let pages = 0, companions = 0, declarations = 0;
  const walk = path => readdirSync(path, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(path, e.name)) : [join(path, e.name)]);
  for (const file of walk(dir).filter(p => p.endsWith('.html'))) {
    let html = readFileSync(file, 'utf8');
    if (!/<head\b/i.test(html) || !/<body\b/i.test(html)) continue; // verification files remain identical
    if (html.includes('data-reumlab-shell')) throw new Error('Shell must run once on pristine export');
    const bodyBefore = html.match(/<body\b[\s\S]*/i)?.[0];
    // Next15 dropped Next14's manifest crossorigin attribute. Retain the
    // established same-origin manifest request behavior without a duplicate link.
    if (html.includes('self.__next_f')) html = html.replace(/<link\b(?=[^>]*\brel="manifest")(?=[^>]*\bhref="\/site\.webmanifest")[^>]*>/gi,
      tag => /\bcrossorigin\s*=/i.test(tag) ? tag : tag.replace(/(\/?>)$/, ' crossorigin="use-credentials"$1'));
    const doc = parse(html);
    const sheets = [];
    for (const link of doc.querySelectorAll('link[rel="stylesheet"]')) {
      const href = link.getAttribute('href'); if (!href) continue;
      const pageUrl = new URL(relative(dir, file).replace(/\\/g, '/'), 'https://reumlab.com/');
      const sheetUrl = new URL(href, pageUrl);
      if (sheetUrl.origin !== 'https://reumlab.com') continue;
      const path = resolve(dir, '.' + decodeURIComponent(sheetUrl.pathname));
      if (!path.startsWith(resolve(dir) + '/') && !path.startsWith(resolve(dir) + '\\')) throw new Error('Stylesheet path outside output');
      if (existsSync(path)) sheets.push(readFileSync(path, 'utf8'));
    }
    for (const style of doc.querySelectorAll('style')) sheets.push(style.innerHTML);
    const links = [];
    for (const css of sheets) {
      const key = digest(css);
      if (!cache.has(key)) {
        const result = themeCompanion(css);
        if (result.css) {
          const name = `colors-${digest(result.css).slice(0, 12)}.css`;
          writeFileSync(join(assetDir, name), result.css); cache.set(key, name);
          declarations += result.coverage.declarations; companions++;
        } else cache.set(key, null);
      }
      if (cache.get(key)) links.push(`<link rel="stylesheet" href="/assets/design/${cache.get(key)}" media="(prefers-color-scheme: dark)" data-reumlab-theme>`);
    }
    // Append theme rules after original styles, but place the early preference
    // script at the head start, before the first paint. No body/React tree mutation.
    html = html.replace(/<head([^>]*)>/i, `$&<script data-reumlab-preference>${preferenceScript}</script><script src="/assets/design/${scriptName}" defer data-reumlab-shell></script>`);
    html = html.replace(/<\/head>/i, `<link rel="stylesheet" href="/assets/design/${baseName}">${links.join('')}<script data-reumlab-theme-media>${mediaScript}</script></head>`);
    const pagePath = '/' + relative(dir, file).replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '$1');
    if (pagePath === '/' || publicRoutes.has(pagePath) || html.includes('data-seo-experience')) {
      html = html.replace(/<\/head>/i, tossAssets + '</head>');
      remainingPublicRoutes.delete(pagePath);
      tossPages++;
    }
    const policy = scriptPolicy(html);
    html = html.replace(/<head([^>]*)>/i, `$&<meta http-equiv="Content-Security-Policy" content="${policy}" data-reumlab-policy>`);
    if (html.match(/<body\b[\s\S]*/i)?.[0] !== bodyBefore) throw new Error('Editorial/body preservation check failed');
    writeFileSync(file, html); pages++;
  }
  if (remainingPublicRoutes.size) {
    throw new Error(`Toss partner dialog missing on sitemap routes: ${[...remainingPublicRoutes].slice(0, 10).join(', ')}`);
  }
  return { pages, companions, color_declarations: declarations, original_assets_rewritten: 0, tossPages, tossSitemapPages: publicRoutes.size, script_policy: 'per-document hashes; self, four reviewed analytics origins and one exact existing Naver module URL; no inline/eval blanket allowance', theme_limitations: ['SVG/media and React inline style attributes are preserved', 'CSS color functions outside supported hex/rgb/hsl/white/black are not migrated'] };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] || join(ROOT, 'out'));
  const report = applyShell(dir);
  console.log('Design shell and script policy:', JSON.stringify(report));
}
