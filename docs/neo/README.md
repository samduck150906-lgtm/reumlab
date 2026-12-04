# NEO 운영 문서

NEO는 이 저장소에서 **Naver Engine Optimization(네이버 검색 최적화)**을 뜻합니다. 기존 SEO·AEO·GEO의 canonical, 엔터티, 근거 원장을 그대로 사용하며 네이버 전용 유사 페이지를 만들지 않습니다.

## 2026-12-04 채널 편집 산출물

- [공통 사업 사실·8개 패키지·SOHO 예외](CHANNEL_FACTS.md)
- [플레이스 소개·서비스·소식·응대 완성 문구](PLACE.md)
- [12주 블로그 계획과 첫 4편 완성 원고](BLOG_PLAN.md)
- [실제 반영·검증 체크리스트와 기타 채널 문구](CHANNEL_CHECKLIST.md)
- [미확인 사실과 자료 요청 범위](TODO_OWNER.md)
- [요구사항 대응과 검증 범위](EDITORIAL_REPORT.md) · [기계 대조 결과](EDITORIAL_VERIFICATION.json)

위 산출물은 현재 공개 자료에 근거한 편집 문서다. 외부 저장·게시·색인·노출 완료를 뜻하지 않는다. `EXTERNAL_CHECKLIST.md`의 기본 상태는 작성 당시의 표이며 최신 계정 접근 상태를 이 문서만으로 판단하지 않는다.

## 실행

```powershell
npm run build
npm test
npm run typecheck
npm run neo:audit
npm run neo:report
npm run neo:indexnow:dry-run
npm run neo:http -- --origin https://reumlab.com --json docs/neo/private/http-latest.json
```

- `neo:audit`: robots/Yeti, canonical, sitemap, 색인성, 엔터티·NAP, 스키마, 콘텐츠를 묶어 검사합니다.
- `neo:report`: 공개 가능한 정적 URL 인벤토리와 외부 작업 상태표를 갱신합니다.
- `neo:http`: 일반 브라우저와 Yeti 응답의 상태·본문 해시를 비교하고 성남 구형 비용·견적 URL의 단일 301을 검사합니다.
- `neo:indexnow:dry-run`: 변경 URL만 계산하고 외부로 전송하지 않습니다.
- `neo:indexnow:submit`: 명시적 실전송 명령입니다. production 배포 이후에만 사용합니다.

Search Advisor/GSC/분석 원본은 `docs/neo/private/` 또는 기존 `docs/seo-aeo/private/`에 두며 Git과 정적 배포에서 제외합니다. 콘솔에서 직접 확인하지 않은 처리는 `VERIFIED`로 표시하지 않습니다.
