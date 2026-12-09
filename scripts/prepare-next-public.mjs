/**
 * Next.js 빌드 전에 public/에서 Next가 생성할 경로 제거 (덮어쓰기 방지)
 * 유지: assets/, og-default.png, *verification*.html, google*.html, naver*.html
 * consultation/ 제거 → app/consultation/ (Next+Netlify 폼) 사용
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, '..', 'public');
const buildOutput = path.join(__dirname, '..', '.output');
fs.mkdirSync(buildOutput, { recursive: true });
fs.writeFileSync(path.join(buildOutput, 'pseo-build-at.txt'), new Date().toISOString() + '\n');

const removeIfExists = (p) => {
  if (fs.existsSync(p)) {
    fs.rmSync(p, { recursive: true });
    console.log('Removed:', p);
  }
};

removeIfExists(path.join(publicDir, 'index.html'));
removeIfExists(path.join(publicDir, 'consultation'));
removeIfExists(path.join(publicDir, 'vvip'));
removeIfExists(path.join(publicDir, 'h'));
removeIfExists(path.join(publicDir, 'l'));
// 사이트맵·robots 단일화: 정적 파일 제거 → app/sitemap.ts(색인 게이트 반영)·app/robots.ts 가 단일 출처
removeIfExists(path.join(publicDir, 'sitemap.xml'));
removeIfExists(path.join(publicDir, 'robots.txt'));
console.log('prepare-next-public: done');
