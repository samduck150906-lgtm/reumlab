# 름랩 네이버 검색·AI 브리핑 운영

## 구현 위치

| 파일 | 역할 |
| --- | --- |
| `app/layout.tsx`, `lib/naver-publishing.ts`, `scripts/publish-naver-head.mts` | Next 레이아웃과 최종 정적 HTML에서 네이버 소유 확인 태그와 RSS 링크를 같은 설정으로 출력 |
| `lib/article-metadata.ts`, `components/JsonLd.tsx` | 정보성 문서의 제목·설명·대표 URL·공유 태그, 작성 조직·발행일·수정일·출처·FAQ·이동 경로 |
| `app/robots.ts`, `app/sitemap.ts`, `public/_redirects` | Yeti 렌더링 자원 접근, 색인 대상 URL 목록, 운영용 기본 호스트의 리다이렉트 |
| `scripts/generate-feed.mts` | 렌더링된 글 전체를 RSS 2.0으로 생성. `/rss.xml`과 이전 `/feed.xml`에 동일한 피드 제공 |
| `components/EditorialContent.tsx`, `app/seo-website/page.tsx`, `app/seo-website/guides/[slug]/page.tsx` | 작성 정보, 핵심 답변, 근거 링크, 비교표와 FAQ를 포함한 서비스·아티클 예시 |
| `app/blog/[slug]/page.tsx`, `app/guide/[topic]/page.tsx` | 기존 블로그와 가이드에서 공통 메타데이터와 작성 정보 재사용 |

`npm run build`는 정적 HTML, 사이트맵, RSS를 생성한 뒤 네이버와 기존 색인 보호 검사를 실행한다. `NEXT_PUBLIC_NAVER_SITE_VERIFICATION`은 기존 소유 확인 태그를 교체할 때만 설정한다. 실제 수정일은 본문과 근거를 변경한 날짜로 문서 데이터에 기록한다.

## 배포 직후 검증

1. 서치어드바이저에서 `https://reumlab.com` 소유 확인 상태를 확인한다. 기존 상태가 정상이라면 기존 인증 파일과 메타를 유지한다.
2. 요청 화면에서 `sitemap.xml`과 `rss.xml`의 등록 상태를 확인한다. `/feed.xml`은 기존 등록과 구독을 위한 동일 피드 주소다. 대표 URL과 `lastmod`, 각 RSS 항목의 원문·본문·최초 발행일을 대조한다.
3. 검증의 URL 검사에서 홈페이지, 서비스, 가이드의 HTTP 200과 Yeti 접근·색인 허용·메타를 확인한다. 이후 문서 상태 확인에서 수집·색인 결과를 확인한다. AI 답변에 표시된 실제 출처 URL은 검색 질의와 검증 날짜를 함께 기록한다.

네이버의 콘텐츠 작성 가이드는 주제 일관성, 운영 경험, 원문 출처, 가독성과 최신성을 점검 기준으로 제시한다. FAQ는 답변이 화면에도 있는 경우에만 구조화한다. 네이버 웹 검색의 FAQ 전용 표시 종료는 서치어드바이저 공식 공지를 참고한다.

- [콘텐츠 작성 권장 사항](https://searchadvisor.naver.com/guide/content-basic)
- [RSS 및 사이트맵 제출](https://searchadvisor.naver.com/guide/request-feed)
- [FAQ 노출 종료 공지](https://blog.naver.com/naver_webmaster/224340385532)
