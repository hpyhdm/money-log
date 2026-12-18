# MONEY.LOG

React와 TypeScript로 만드는 개인 가계부입니다. 01. My Money Now에서 월별 자산과 부채, 수입, 지출 고민을 기록합니다. Supabase 환경 변수가 없으면 현재 브라우저에만 저장되며 사이트 데이터를 삭제하면 사라집니다. 순자산은 계좌 잔액, 현금, 저축의 합에서 카드 결제 예정액과 빌린 돈을 뺀 값입니다.

## 개인용 Supabase 연결

- 전용 프로젝트에서만 사용합니다. 이 설정은 지정된 이메일 외의 Auth 가입을 차단합니다. Google Cloud에서 웹 OAuth 클라이언트를 만들고 승인된 리디렉션 URI에 Supabase의 https://<project-ref>.supabase.co/auth/v1/callback 을 등록합니다. Supabase Auth의 Google 설정에 클라이언트 ID와 비밀 키를 등록합니다. 비밀 키는 앱에 저장하지 않습니다. URL Configuration에 사이트 주소와 로컬 반환 주소 http://localhost:5173/ 를 등록합니다.
- 새 프로젝트에 `supabase/migrations` 파일을 순서대로 적용합니다. 관리자 권한으로 `money_log_private.invitation`에 소유자의 소문자 이메일 한 개를 등록합니다. 이메일 인증이 완료되면 소유자 UUID가 등록됩니다.
- `.env.example`을 `.env.local`로 복사한 뒤 프로젝트 URL과 공개용 `sb_publishable_` 키를 입력하고 개발 서버를 재시작합니다. 서버용 키는 사용하지 않습니다.
- Sign in with Google 버튼을 누르고 허용된 Google 계정을 선택합니다. 기존 기록은 원래 사용한 브라우저와 주소에서 해당 월을 열어 복사합니다. 클라우드에 이미 있는 달은 덮어쓰지 않습니다. 복사 후에도 로컬 원본은 남습니다.
- 다른 기기의 변경은 새로고침하거나 월을 다시 선택할 때 불러옵니다. 저장 완료를 확인하고 페이지를 닫습니다. 충돌 시 입력 내용을 복사한 뒤 새로고침해 비교합니다.

## 폴더 구조

- `src/app`에서 앱 전체의 화면 구성과 라우팅을 관리합니다.
- `src/pages`에 화면별 컴포넌트와 전용 `*.module.scss`를 함께 둡니다. 월간 리뷰 1~3은 `monthly-review`에서 관리합니다.
- `src/shared`에는 여러 화면에서 쓰는 컴포넌트, 훅, 유틸리티, 타입을 둡니다.
- `src/assets`에는 코드에서 불러오는 이미지와 아이콘을 둡니다.
- `src/styles/global.scss`에서 전역 스타일을 설정하고 `src/main.tsx`에서 Pretendard Variable 동적 서브셋을 불러옵니다. 공통 색상과 글꼴은 `_variables.scss`에서 변경합니다.

## SCSS

Vite가 각 SCSS 진입 파일에 `@use '@styles/base' as *;`를 추가합니다. 컴포넌트의 `*.module.scss`에서 공통 변수와 믹스인을 바로 사용할 수 있습니다. Sass 내부에서 별도로 불러오는 부분 파일은 필요한 모듈을 직접 `@use`합니다.

- `src/styles/base/_variables.scss`에 색상, 글꼴, 반응형 기준을 정의합니다.
- `src/styles/base/_mixins.scss`에서 공통 믹스인을 관리합니다.
- `_index.scss`는 변수와 믹스인만 내보냅니다. 폰트와 초기화 스타일은 `global.scss`에서 한 번만 불러옵니다.
- `.amount`는 금액 정렬, `.blind`는 화면에서만 숨김, `.hide`는 완전히 숨김 처리에 사용합니다.

```scss
.memo {
  color: $gray-700;
  @include fontSize(16, 24);
  @include ellipsis(2);

  @include media($until: mobile) {
    @include ellipsis();
  }
}
```

`fontSize`는 단위 없는 px 값을 받아 rem 크기와 상대 줄 높이(기본 1.25)를 생성합니다. 화면 너비에 관계없이 본문과 입력창은 기본 14px로 표시합니다. `media`는 시작 너비를 포함하고 끝 너비를 제외합니다.

## 로컬 개발

Node.js 24와 npm 환경에서 확인했습니다.

- `npm ci`로 의존성을 설치합니다.
- `npm run dev`로 개발 서버를 시작합니다.
- `npm run lint`로 코드를 검사합니다.
- `npm run build`로 타입을 검사하고 dist 폴더에 배포용 파일을 생성합니다.
