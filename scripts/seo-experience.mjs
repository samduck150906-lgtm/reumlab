import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { parse } from 'node-html-parser';
import { partnerMarkup, contactBarMarkup, experienceRuntime } from '../lib/seo-experience.mjs';
import { isInquiryForm } from '../lib/inquiry-target.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sha = s => createHash('sha256').update(s).digest('hex').slice(0,12);
export function isExperiencePage(path, html) {
  return path !== '/' && !/^\/(?:404|privacy|terms|refund|thanks|thank-you|__forms|naver[^/]*\.html)(?:\/|$)/.test(path)
    && !/^\/en\/(?:inquiry-received|privacy)\//.test(path)
    && !path.startsWith('/assets/') && /<main\b/.test(html) && /<h1\b/.test(html);
}
export function applySeoExperience(dir) {
  const css = readFileSync(join(ROOT,'public/assets/seo-experience.css'),'utf8');
  const casesCss = readFileSync(join(ROOT, 'public/assets/public-web-cases.css'), 'utf8');
  const casesCssName = `public-web-cases-${sha(casesCss)}.css`;
  const config = { partnersKo:partnerMarkup(),partnersEn:partnerMarkup(true),barKo:contactBarMarkup(),barEn:contactBarMarkup(true) };
  const js = `(${experienceRuntime.toString()})(${JSON.stringify(config).replace(/</g,'\\u003c')},${isInquiryForm.toString()});`;
  const cssName=`seo-experience-${sha(css)}.css`,jsName=`seo-experience-${sha(js)}.js`;
  mkdirSync(join(dir,'assets'),{recursive:true});writeFileSync(join(dir,'assets',cssName),css);writeFileSync(join(dir,'assets',jsName),js);
  writeFileSync(join(dir, 'assets', casesCssName), casesCss);
  const walk = p => readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(p,e.name)):[join(p,e.name)]);
  const pages=[];
  for(const file of walk(dir).filter(p=>p.endsWith('.html'))){
    let html=readFileSync(file,'utf8');const path='/'+relative(dir,file).replace(/\\/g,'/').replace(/index\.html$/,'');
    if(!isExperiencePage(path,html))continue;
    if(html.includes('data-seo-experience'))throw new Error('Experience must run once on pristine output');
    const body=html.match(/<body\b[\s\S]*/)?.[0];
    const doc=parse(html);if(html.includes('self.__next_f')&&!doc.querySelector('[data-rl-tps]'))throw new Error('Next marketing page lacks safe partner mount: '+path);
    const family=/^\/(app|website|cost|solution|system)(\/|$)/.test(path)?'industry':path.startsWith('/en/')?'english':'editorial';
    html=html.replace(/<html\b/i,`<html data-seo-family="${family}"`);
    const casesStyle = doc.querySelector('main section[data-public-web-cases]')
      ? `<link rel="stylesheet" href="/assets/${casesCssName}" data-public-web-cases-style>` : '';
    html=html.replace('</head>',`<link rel="stylesheet" href="/assets/${cssName}" data-seo-experience>${casesStyle}<script defer src="/assets/${jsName}" data-seo-experience></script></head>`);
    if(html.match(/<body\b[\s\S]*/)?.[0]!==body)throw new Error('Existing body altered: '+path);
    writeFileSync(file,html);pages.push(path);
  }
  const report={pages:pages.length,paths:pages,existing_html_body_preserved:true,main_home_untouched:true,assets:[cssName,jsName]};
  writeFileSync(join(dir,'assets/seo-experience-coverage.json'),JSON.stringify(report));
  return report;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const result=applySeoExperience(resolve(process.argv[2]||join(ROOT,'out')));console.log('SEO page experience:',JSON.stringify({...result,paths:undefined}));
}
