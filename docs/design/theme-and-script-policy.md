# 화면 테마와 정적 문서 보안 정책

2026-12-04 구현. 배포·실브라우저 검증 결과는 별도 릴리스 기록을 따른다. 이 문서는 전체 Notion 요구사항 완료 선언이 아니다.

`scripts/design-shell.mjs`는 최종 static export의 head만 보완한다. `body` 시작부터 파일 끝까지 원래 바이트와 같음을 매 문서마다 검사하고 기존 Next hashed CSS/JS는 변경하지 않는다. 소유확인용 head/body 없는 파일도 유지한다. 본문·요금·문의 폼·schema·canonical·hreflang·사이트맵 날짜를 변경하는 과정이 아니다.

테마 스타일은 기존 각 CSS와 인라인 style 블록에서 별도 companion CSS로 생성한다. 원시 RGB 값(primitive), 표면·문자·경계 역할(semantic), 선택자별 적용값(component) 세 층을 둔다. hex/RGB/HSL와 white/black을 다루며 라이트 값은 원래 색, 다크 값은 역할에 맞는 표면·문자 색이다. 영역별 변수 재정의는 같은 영역의 역할별 별칭으로 유지하고 뒤쪽의 none/currentColor/inherit 등 재정의도 원래 순서대로 보존한다. 원본 이미지·SVG fill/stroke·애니메이션 keyframes·React 인라인 style 속성은 보존한다. `light-dark()` 미지원 브라우저는 기존 라이트 CSS를 사용한다. 문서별 검증 없는 모든 상태의 대비 적합성은 주장하지 않는다. 그 외 특수 색 함수·런타임에 생성하는 인라인 CSS는 별도 검토 대상이다.

기기 설정을 기본으로 따르며 화면 테마 버튼에서 라이트·다크·기기 설정을 선택할 수 있다. 선택값 세 가지 외 정보는 localStorage에 쓰지 않는다. 컨트롤은 JS로 main 밖에 생성하며 data-nosnippet, 44px 버튼, aria-pressed/expanded, 키보드·Escape·포커스 복귀·동작 줄이기를 지원한다. 메뉴는 모달이 아니므로 Tab을 가두지 않는다. 저장 불가 상태에서도 선택은 작동한다. 원래 라이트 CSS가 기본 렌더를 담당하며 다크 companion은 media 조건으로 켠다. 작은 head 선호 설정·media 동기화 스크립트는 문서 hash 정책에 포함하고, 큰 컨트롤 스크립트는 defer로 읽어 라이트 화면의 렌더 차단을 줄인다. OS 설정 변경과 수동 선택에서 media도 함께 갱신한다.

각 HTML의 실제 인라인 script 바이트로 SHA-256 목록을 만든다. self 및 현재 Google Tag Manager·Meta·Naver WCS 스크립트 호스트 4개를 명시한다. 실제 성능 검사에서 기존 WCS가 불러오는 것으로 관측한 `https://ssl.pstatic.net/melona/libs/gfp-nac-module/synchronizer.js`도 정확한 파일 경로만 허용하며 CDN 전체를 열지 않는다. 그 밖의 미검토 외부 script src는 빌드를 실패시킨다. script에 unsafe-inline/unsafe-eval 전체 허용은 없다. 기존 관리자 안내 데모의 onclick은 개별 디코딩 값 hash와 unsafe-hashes로만 허용한다. body의 동작을 임의 제거하지 않는다. 이것은 호스트 허용 목록을 포함한 script 정책이며 strict-dynamic 정책 또는 XSS 전면 인증이 아니다.

응답 헤더의 frame-ancestors/base-uri/object-src 기본 보호는 Netlify 설정에서 계속 제공한다. HTML meta 정책은 script보다 앞에 배치한다. style-src/connect-src/img-src는 이번 변경에서 무리하게 제한하지 않는다. Netlify 문의 POST는 self form-action을 유지한다. GTM에서 추후 custom HTML/새 외부 스크립트를 추가한다면 공개 전에 정책과 실제 이벤트를 함께 검증해야 한다.

검증에는 script 변조·외부 호스트·javascript URL 거부, 예전 핸들러의 정확한 hash, opacity 변수와 미디어 보존, 본문 전체 바이트 보존과 원본 hashed stylesheet 보존을 포함한다. 실제 계정 MFA, 수신함 도착, 현장 기기 QA 및 검색 엔진의 선택은 이 코드 검사와 구분한다.

근거: [MDN light-dark](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark), [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP), [script-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src).
