import { SITE } from '@/lib/seo';

const briefs: Record<string, [string, string]> = {
  mvp: ['첫 출시 범위를 정하려면', '처음 쓸 사람과 그 사람이 꼭 끝내야 하는 작업 한 가지를 적어주세요. 관리자 기능, 결제, 후속 버전을 나누면 같은 범위의 견적을 비교할 수 있습니다.'],
  erp: ['업무 시스템 견적을 비교하려면', '지금 쓰는 장부나 화면에서 누가 입력하고 누가 승인하는지 정리해 주세요. 기존 자료 이전, 권한, 외부 연동을 따로 표시하면 빠뜨리기 쉬운 비용까지 비교할 수 있습니다.'],
  'ai-development': ['AI 기능의 개발 범위를 정하려면', '개인정보를 지운 입력 예시 한 건과 원하는 출력 예시를 준비해 주세요. 사람이 검수할 단계와 월 처리량을 적으면 개발비와 운영비를 구분할 수 있습니다.'],
  'ai-search-optimization': ['검색 개선을 의뢰하려면', '대상 사이트, 고객이 실제로 묻는 질문 세 가지, 문의가 접수되는 경로를 적어주세요. 기술 수정과 콘텐츠 작업의 범위를 나눠 검토할 수 있습니다.'],
  'suwon-app': ['수원 앱 개발 미팅을 준비한다면', '앱을 사용할 사람, 첫 화면에서 끝낼 작업, 희망 출시일을 적어주세요. 대면 미팅이 필요하면 가능한 지역과 일정도 함께 남겨주세요.'],
};

export function ScopeGuide({ service }: { service: string }) {
  const brief = briefs[service];
  if (!brief) return null;
  return <aside style={{ marginTop: 28, maxWidth: 720 }}>
    <h2 style={{ fontSize: '1.15rem', marginBottom: 8 }}>{brief[0]}</h2>
    <p style={{ lineHeight: 1.7 }}>{brief[1]}</p>
    <a href="/guide/quote/#project-brief" data-analytics="scope_to_project_brief" style={{ textDecoration: 'underline' }}>견적요청서 양식과 제출 방법 보기</a>
  </aside>;
}

export function ProjectBrief() {
  const subject = encodeURIComponent('[름랩 견적요청서] 프로젝트명');
  const body = encodeURIComponent('프로젝트명과 목적\r\n필수 기능\r\n견적 회신 희망일\r\n희망 출시일\r\n첨부 문서 또는 공유 링크\r\n');
  return <section id="project-brief" className="guide-answer" style={{ scrollMarginTop: 90 }}>
    <h2>기획서·제안요청서로 견적 받기</h2>
    <p>기존 기획서나 공고문이 있으면 그대로 첨부해 주세요. 견적 회신 마감일과 실제 납품일을 구분해 적으면 일정을 검토하기 쉽습니다.</p>
    <div className="cta-buttons" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 16 }}>
      <a href="/project-brief.txt" download="름랩_개발_견적요청서.txt" className="btn-outline" data-analytics="rfp_template_download">견적요청서 양식 내려받기 (.txt)</a>
      <a href={`mailto:${SITE.email}?subject=${subject}&body=${body}`} className="btn-primary" data-analytics="rfp_email_open">기획서 첨부할 메일 열기</a>
    </div>
    <p style={{ marginTop: 14 }}>메일 앱이 열리지 않으면 {SITE.email}로 보내주세요. 문서 없이 상담하려면 <a href="/#quote-form" style={{ textDecoration: 'underline' }}>간단 견적 문의</a>를 이용하세요.</p>
  </section>;
}
