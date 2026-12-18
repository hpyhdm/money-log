# MONEY.LOG

React와 TypeScript로 만드는 개인 가계부입니다. 현재는 시작 화면만 구현되어 있습니다.

## 폴더 구조

- `src/app`에서 앱 전체의 화면 구성과 라우팅을 관리합니다.
- `src/pages`에 화면별 컴포넌트와 전용 `*.module.scss`를 함께 둡니다. 월간 리뷰 1~3은 `monthly-review`에서 관리합니다.
- `src/shared`에는 여러 화면에서 쓰는 컴포넌트, 훅, 유틸리티, 타입을 둡니다.
- `src/assets`에는 코드에서 불러오는 이미지와 아이콘을 둡니다.
- `src/styles/global.scss`에서 전역 스타일과 SUIT 가변 폰트를 설정합니다. 공통 색상과 글꼴은 `_variables.scss`에서 변경합니다.

## 로컬 개발

Node.js 24와 npm 환경에서 확인했습니다.

- `npm ci`로 의존성을 설치합니다.
- `npm run dev`로 개발 서버를 시작합니다.
- `npm run lint`로 코드를 검사합니다.
- `npm run build`로 타입을 검사하고 dist 폴더에 배포용 파일을 생성합니다.
