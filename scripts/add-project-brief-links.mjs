import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'node-html-parser';

const preparation = {
  mvp: '첫 사용자와 그 사람이 꼭 끝내야 하는 작업을 적어주세요. 첫 출시 기능과 다음 버전을 나누면 같은 범위의 견적을 비교하기 쉽습니다.',
  erp: '누가 입력하고 누가 승인하는지 적어주세요. 기존 자료 이전, 권한 관리, 외부 연동을 구분하면 초기 개발비와 운영비를 비교할 수 있습니다.',
  'ai-automation': '개인정보를 지운 입력·출력 예시 한 건, 사람이 검수할 단계, 예상 월 처리량을 적어주세요.',
  'service-renewal': '직전 배포일, 현재 작동하지 않는 화면, 소스코드·서버 인계 여부를 적어주세요. 진단과 후속 개발을 나눠 요청할 수 있습니다.',
};

for (const [slug, text] of Object.entries(preparation)) {
  const file = new URL(`../out/${slug}/index.html`, import.meta.url);
  const html = readFileSync(file, 'utf8');
  const page = parse(html, { comment: true });
  const list = page.querySelector('.lx-fit__list');
  if (!list) throw new Error('Missing project scope list on ' + slug);
  const end = list.range[1];
  const brief = `<p class="sec-sub">${text} <a href="/guide/quote/#project-brief" data-cta="project-brief" data-cta-loc="${slug}-scope" style="text-decoration:underline">견적요청서 양식 보기</a></p>`;
  writeFileSync(file, html.slice(0, end) + brief + html.slice(end));
}
