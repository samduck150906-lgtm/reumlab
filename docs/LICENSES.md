# 공개 자산과 라이선스 기록

기준일: 2026-12-04. 이 문서는 F16 자료 출처·이용 조건 점검 기록이다. 저장소에 있는 파일, 패키지 잠금 파일의 선언, 실제 저작권·상표 사용 허가를 구분한다. 파일이 공개되었다거나 Git에 들어 있다는 이유로 권리 확인을 완료하지 않는다.

## 재현 가능한 목록

- [미디어 목록](operations/resource-inventory.json): 추적 중인 이미지·SVG·영상·폰트의 경로, 크기, SHA-256, 역할, 근거 위치, 다음 확인 사항. `public/`에 있는 자산은 배포 후보이며 현재 페이지가 모두 참조한다는 뜻은 아니다.
- [패키지 라이선스 메타데이터](operations/dependency-license-inventory.json): `package-lock.json`의 직접·전이·개발·선택 의존성을 설치 경로별로 기록한다. 잠금 파일의 `license` 선언만 확인한 것이며 실제 배포 번들의 LICENSE/NOTICE나 법적 적합성을 인증하지 않는다. `null`과 `UNKNOWN`은 미확인으로 유지한다.
- 갱신: 저장소 루트에서 `python docs/operations/refresh_resource_inventory.py`. 패키지 설치·네트워크 접속·빌드 산출물 탐색 없이 추적 미디어와 잠금 파일만 읽는다. 의존성 변경 완료 후 다시 실행하고 JSON의 `basis` 해시를 검토한다.

## 확인된 폰트 근거

Pretendard 1.3.9의 원본·서브셋 WOFF2와 [OFL 파일](../public/fonts/Pretendard-1.3.9-LICENSE.txt), [출처 README](../public/fonts/README.md), [서브셋 메타데이터](../public/fonts/subset.json)가 저장되어 있다. 원본 `PretendardVariable-1.3.9.woff2`의 SHA-256은 `9599f12fd42fc0bce1cd50b47a0c022e108d7aa64dd0d1bb0ed44f3282d900b4`로 README와 일치한다. [버전 고정 업스트림](https://github.com/orioncactus/pretendard/tree/5c41199ea0024a9e0b2cb31735265056e5472d76), [공식 라이선스](https://github.com/orioncactus/pretendard/blob/main/LICENSE)를 근거로 SIL Open Font License 1.1을 기록한다.

OFL의 저작권·허가 고지와 Reserved Font Name 조건을 보존한다. 원본 해시 일치는 서브셋 제작 이력이나 이름 조건까지 검토했다는 뜻이 아니다. 폰트 수정·재배포 시 해당 조건을 별도로 확인한다. 폰트는 자체 호스팅하며 `/fonts/*`의 장기 immutable 캐시 때문에 버전을 바꿀 때 파일명과 CSS 참조를 함께 갱신한다. 기존 파일을 같은 이름으로 덮어쓰지 않는다.

## 코드와 라이브러리

Next.js·React·React DOM·React Router 및 빌드 도구의 **현재 정확한 버전과 잠금 파일 선언**은 위 JSON을 기준으로 한다. 현재 업스트림의 [Next.js 라이선스](https://github.com/vercel/next.js/blob/canary/license.md), [React 라이선스](https://github.com/react/react/blob/main/LICENSE), [Tailwind CSS 라이선스](https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE)는 MIT 계열 고지 근거이다. 최신 브랜치의 라이선스 페이지를 과거·미래 모든 설치 버전의 독립 검증으로 해석하지 않는다. 배포용 재배포 패키지나 소스 묶음을 전달할 때 실제 사용 버전의 LICENSE/NOTICE를 함께 확인·보존한다. 패키지 취약점 점검과 라이선스 점검은 각각 기록한다.

홈의 로고 모션·포트폴리오 예시에는 인라인 SVG/CSS/JavaScript가 사용된다. 별도 GSAP/Lottie/Three.js 등을 썼다고 가정해 라이선스를 추가하지 않는다. 원본 홈은 `index.html`, `styles.css`, `script.js`이고 `scripts/copy-home-assets.mjs`가 배포본만 압축한다. 이 문서는 새 프레임워크나 유료 디자인 키트를 추가하지 않는다.

Google GTM/선택적 gtag와 Meta Pixel은 `components/Analytics.tsx` 및 정적 홈에서 제어하는 외부 서비스 스크립트이다. 이들은 로컬 미디어 재배포 목록과 다르며 서비스 약관·쿠키/개인정보 설정·실제 태그 목록을 소유자 계정에서 별도로 확인한다. 외부 링크인 카카오 채널 등을 다운로드 자산으로 세지 않는다. 외부 스크립트의 모든 하위 동작을 감사했다는 의미는 없다.

### 잠금 파일에서 발견한 추가 검토 항목

2026-12-04 갱신 시점의 Next 15.5.29/React 19.3.1 잠금 파일에는 1,099개 설치 경로가 있다. 아래 값은 그 파일의 선언을 그대로 분류한 것이며, 메타데이터 공백을 임의로 MIT로 채우지 않았다. 이후 버전 변경 시 JSON을 재생성하고 표도 대조한다.

| 선언·누락 | 대상 | 다음 검토 |
| --- | --- | --- |
| 라이선스 선언 누락 3개 | `callsite@1.0.0`, `fuzzy@0.1.3`, `precond@0.2.3` (dev) | 해당 버전 공식 배포물의 LICENSE/NOTICE·업스트림 원문을 확인해 별도 근거를 추가. 잠금 파일 공백을 자유 이용 허가로 해석하지 않음 |
| `UNLICENSED` 2개 경로 | `@netlify/redirect-matcher@0.7.0`, 중첩 `@0.8.0` (dev) | Netlify CLI 하위 도구의 실제 허가·배포 범위 확인. 이를 오픈소스 MIT라고 표시하거나 소스 배포 묶음에 무심코 포함하지 않음 |
| LGPL 포함 복합 선언 | 선택적 `@img/sharp-libvips-*`, `@img/sharp-win32-*`, `@img/sharp-wasm32` | 이미지 빌드 도구의 플랫폼별 설치와 실제 전달물을 구분하고, 바이너리를 재배포한다면 그 버전의 고지·조건 검토 |
| `MPL-2.0` | `postcss-values-parser` (dev) | 원본/수정 코드 재배포 범위와 해당 고지 확인 |
| `CC-BY-4.0`, `CC-BY-3.0` | `caniuse-lite`, `spdx-exceptions` | 브라우저 호환성/라이선스 데이터의 실제 재배포·출처 표기 조건 검토 |

정적 `out/`에 모든 개발·선택 의존성이 복사되는 것은 아니다. 반대로 `dev` 플래그나 `images.unoptimized`만으로 실제 산출물에 관련 코드가 전혀 없다고 인증하지 않는다. 공개 웹 산출물 검사와 소스/도구 묶음 재배포 검사는 나눠서 수행한다. 이 목록은 의존성 삭제나 기능 저하의 자동 근거가 아니다.

## 권리 원본이 더 필요한 항목

| 항목 | 저장소에서 확인한 사실 | 완료에 필요한 근거 |
| --- | --- | --- |
| REUMLAB·Enternal AI 로고, 아이콘, 공유 이미지 | 로컬 이미지와 공개 페이지 참조가 존재 | 편집 가능한 원본, 제작자/외주 계약 또는 이용 허가, 포함 요소의 출처 |
| 현랩·토스페이먼츠 제휴 이미지 | `index.html`, `lib/toss-banner.mjs` 등에 표장과 제휴 문구가 존재 | 표장 원본 출처와 현재 제휴·상표 표시 허용 범위. 소프트웨어 MIT 허가로 대체할 수 없음 |
| CMS 영상·포스터·관리 화면 3장 | 공개 페이지가 자체 CMS 데모로 소개 | 제작자·촬영/화면 원본, 음악·스톡 요소 이용 조건, 실데이터/고객 화면 포함 시 공개 동의·비식별 근거 |
| `/soho/naver-place.png` | 로컬 이미지가 존재 | 이미지 원본과 플랫폼 화면/상표/개인정보 표시 허용 여부 |
| 기존 SVG 및 CSS 화면 예시 | 코드나 이미지가 저장됨 | 제작 이력 및 외부 디자인 복제·구매 요소가 있다면 이용 조건 |
| 지역 사례·고객 성과·후기 | 기존 자료 대기 325개는 별도 관리 대상 | 사례별 공개 동의·실제 수행·성과 증빙. 데모 화면이나 디자인 예시로 대신 인증하지 않음 |

위 항목은 권리 침해 판정이 아니라 증빙 미확인 기록이다. 확인 전 새 고객명·고객 로고·실적 수치·보장 문구를 생성하지 않는다. 기존 공개 자산을 임의 삭제하거나 다른 브랜드로 교체하지 않는다. 소유자가 근거를 제공하면 파일/근거 ID·허가 범위·확인일을 목록에 추가하고, 계약서 원문·고객 개인정보는 공개 저장소에 올리지 않는다.
