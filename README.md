# 감정 일기 — React + Supabase

## 소개

감정을 고르고 하루의 생각을 기록하는 반응형 웹 일기장입니다. 일기 작성·조회·삭제, 감정별 필터, 로딩·오류·빈 상태 안내를 제공합니다. Tailwind CSS로 화면을 구성했습니다.

## 어떻게 만들었나요

먼저 Supabase의 `diaries` 데이터 구조와 RLS 접근 규칙을 정리한 뒤, Supabase 클라이언트(`src/lib/supabase.js`)와 CRUD 모듈(`src/api/diaries.js`), 화면 순서로 구현했습니다. 저장 직후 목록을 다시 조회하며 중복 저장을 방지합니다.

## 데이터는 어디에 저장되나요

`supabase/schema.sql`에 정의한 `public.diaries` 테이블에 `id`, `content`, `emotion`, `created_at`을 저장합니다. 브라우저 `localStorage`가 아니라 중앙 Supabase DB를 사용합니다. 서울 리전의 무료 Supabase 프로젝트를 설정했고, Netlify와 GitHub Pages에서 각각 작성한 일기를 다른 사이트에서 새로고침 후 조회하고 삭제하는 양방향 CRUD를 검증했습니다. 가이드에 따라 Realtime 웹소켓은 사용하지 않으며 재조회 방식으로 동기화합니다. 실제 스마트폰 기기 검증은 아직 하지 않았습니다.

## 보안에서 확인한 것 (사이버보안과 체크포인트)

- 개발 설정은 `.env.local`에서 읽도록 했고, 해당 파일은 `.gitignore` 대상입니다. 프론트엔드에는 Publishable Key만 사용하며 관리자 `secret`/`service_role` 키와 DB 비밀번호를 두지 않습니다.
- SQL은 테이블에 RLS를 활성화하고 `anon` 역할의 조회·추가·삭제를 허용합니다. `using (true)` 정책은 공개 실습용이며 모든 사용자가 모든 일기를 읽거나 삭제할 수 있습니다. 이 DB에는 민감한 개인정보를 입력하면 안 됩니다. 실제 서비스라면 로그인과 사용자별 RLS가 필요합니다.
- 브라우저에서 환경변수로 포함된 Publishable Key는 네트워크 요청에서 보일 수 있습니다. 데이터 보호의 경계는 키를 숨기는 것이 아니라 DB 권한과 RLS 정책입니다.
- Publishable Key는 로컬의 Git 제외 파일 `.env.local`과 Netlify 빌드 환경변수에 설정했습니다. 소스에 값을 직접 넣지 않았고 관리자 키와 DB 비밀번호는 사용하지 않습니다.
- SQL 조회로 RLS 활성화(`true`)와 조회·추가·삭제 정책 3개를 확인했습니다. 공개 실습용 정책의 한계는 실제 서비스의 사용자별 접근 제어와 구분해야 합니다.

## 실행 및 배포 링크

- Netlify 배포 URL: https://26-w09-diary-sj.netlify.app/
- GitHub Pages 배포 URL: https://oska0706.github.io/26-w09-diary/
- 로컬 실행: `.env.example`을 `.env.local`로 복사해 Project URL과 Publishable Key를 입력한 뒤 `npm install && npm run dev`
- 빌드/정적 검사: `npm run build`, `npm run lint` 통과

## 커스터마이징한 부분

초기 Supabase 설정이 없는 경우 저장 버튼을 비활성화하고, 설정·네트워크 오류를 빈 일기 상태와 구별해 안내합니다. 일기 본문은 5,000자까지 입력할 수 있습니다.

## 배포 검증 기록 (2026-11-30)

- 두 사이트의 작성·조회·삭제, 새로고침 후 유지, 감정 필터를 실제 브라우저에서 확인했습니다.
- Pages 작성 → Netlify 조회·삭제, Netlify 작성 → Pages 조회·삭제를 확인했습니다. 검증용 임시 기록은 모두 정리했습니다.
- Netlify는 `dev` 브랜치 / `npm run build` / `dist`로 자동 배포합니다. 환경변수를 변경하면 재빌드가 필요합니다.
- `npm run build`, `npm run lint` 통과. 실제 스마트폰 교차 검증은 미완료로 남깁니다.
