# 름랩 개발 가이드 발행

기존 개발 가이드와 색인 정책을 기반으로 새 원고를 순차 공개한다. `website`, `app`, `management`, `ai`, `booking`, `ecommerce`, `platform`, `portal`, `field`, `membership` 허브에서 각 업종과 업무 범위를 찾을 수 있다. 새 페이지의 URL은 기존 이름 공간인 `/development-agency/<hub>/<slug>/`를 사용한다.

| 구현 위치 | 공개 동작 |
| -- | -- |
| `types/pseo.ts`, `lib/development-agency/types.ts` | 검색 의도, 대표 키워드, 상위 허브, 검수·발행일, 승인, 실제 공개 근거와 체크리스트를 기록 |
| `content/development-agency/publishing-releases.ts` | 실제 검수 가이드 한 건과 후속 발행 원고 목록 |
| `lib/seo-quality-gate.ts` | 신규 원고의 URL·제목·H1·검색 의도 중복 차단, 페이지별 검수 데이터·FAQ·공개 근거 확인, 승인된 발행 일정 판정 |
| `app/development-agency/[...segments]/page.tsx`, `lib/development-agency/metadata.ts` | 정적 허브와 상세 HTML. 원고에 따라 공개, 예약 또는 검수 상태를 제공 |
| `components/development-agency/AgencyArticle.tsx`, `components/development-agency/ReleaseChecklist.tsx` | 본문과 동일한 FAQ·이동 경로 스키마, 근거 링크, SSR 초기 체크리스트와 확인 상태 |
| `app/sitemap-development-agency.xml/route.ts`, `scripts/split-sitemap.mjs`, `scripts/generate-feed.mts` | 활성 문서의 카테고리 사이트맵과 실제 내용 수정일, 최신 100건 이내의 본문 RSS |
| `app/robots.ts`, `scripts/publish-naver-head.mts` | Googlebot·Yeti 리소스 접근, 검색 미리보기 정책과 사이트 소유 확인 태그 |

`approved: true`인 원고가 예약 시각을 넘기고 검수를 통과하면 다음 Netlify 빌드부터 발행된다. 승인 전이거나 예약일 전이면 공개 HTML을 생성하지 않는다. 발행 시각이 지난 승인 원고에서 품질 오류가 발생하면 해당 주소는 `noindex, follow` 검수 화면으로 내려가며 허브·사이트맵·RSS에서 빠진다. 구조적 중복 오류나 배치 한도 초과는 새 배포를 중단한다.

소스 검수 중복률은 름랩 내부 운영 지표다. 기존 데이터와 동일한 문장 단위의 반복을 확인하는 보조 검사이며, 세부 업무의 독립적인 가치와 근거 출처는 편집자가 별도로 확인한다. 고객 성과, 담당자 실명과 경력은 공개 범위가 확인된 자료만 사용한다.

## 순차 발행

1. 검수 원고에서 대표 키워드, 검색 의도, 실제 비교·시험 데이터, 출처와 사용자 질문을 작성한다. 같은 의도에 기존 주소가 있으면 그 주소를 우선 검토한다.
2. `npm run pseo:plan -- 2026-12-09T15:00:00+09:00`으로 지정 시점의 공개·예약·검수 상태를 확인한다. 인자를 생략하면 명령 실행 시점을 사용한다. `npm run pseo:build`는 보고서를 확인한 뒤 정적 파일과 피드를 생성하는 배치 명령이다.
3. 시드 30건, 확장 170건까지 운영한다. 확장은 한국 시간 기준 한 주 최대 80건, 이후 확장은 하루 최대 25건을 허용한다. 승인 전에 이전 배치의 Search Console과 서치어드바이저 상태를 확인한다.
4. 기존 Netlify Git 배포를 사용한다. 예약 시각에 새 원고를 반영하려면 그 시각 이후 운영 재빌드가 필요하다. 빌드는 공통 기준 시각으로 페이지·사이트맵·RSS를 생성하며, 배포 전에 초기 HTML 링크 기준으로 전체 개발 가이드의 홈 접근 깊이가 3단계 이내인지 검사한다.
5. 배포된 URL과 피드를 대조한 뒤 검색 도구에서 사이트맵과 RSS 상태, 대표 URL의 실제 수집과 색인을 확인한다. 수집 접수, 색인, 검색 노출과 AI 출처 인용은 각각 기록한다.

Google 메타태그는 필요한 경우 `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`을 설정한다. 기존 네이버 소유 확인 설정과 정적 인증 파일을 그대로 사용할 수 있다.
