# 감정 일기 — React + Supabase

## 소개

감정을 고르고 하루의 생각을 기록하는 반응형 웹 일기장입니다. 일기 작성·조회·삭제, 감정별 필터, 로딩·오류·빈 상태 안내를 제공합니다. Tailwind CSS로 화면을 구성했습니다.

## 어떻게 만들었나요

먼저 Supabase의 `diaries` 데이터 구조와 RLS 접근 규칙을 정리한 뒤, Supabase 클라이언트(`src/lib/supabase.js`)와 CRUD 모듈(`src/api/diaries.js`), 화면 순서로 구현했습니다. 저장 직후 목록을 다시 조회하며 중복 저장을 방지합니다.

## 데이터는 어디에 저장되나요

`supabase/schema.sql`에 정의한 `public.diaries` 테이블에 `id`, `content`, `emotion`, `created_at`을 저장합니다. 브라우저 `localStorage`가 아니라 중앙 Supabase DB를 사용하므로, 동일한 프로젝트에 연결된 기기와 브라우저에서 같은 데이터를 조회할 수 있습니다. Supabase 프로젝트와 스키마가 아직 설정되지 않아 실제 CRUD 및 기기 간 데이터 공유는 검증하지 않았습니다.

## 보안에서 확인한 것 (사이버보안과 체크포인트)

- 개발 설정은 `.env.local`에서 읽도록 했고, 해당 파일은 `.gitignore` 대상입니다. 프론트엔드에는 Publishable Key만 사용하며 관리자 `secret`/`service_role` 키와 DB 비밀번호를 두지 않습니다.
- SQL은 테이블에 RLS를 활성화하고 `anon` 역할의 조회·추가·삭제를 허용합니다. `using (true)` 정책은 공개 실습용이며 모든 사용자가 모든 일기를 읽거나 삭제할 수 있습니다. 이 DB에는 민감한 개인정보를 입력하면 안 됩니다. 실제 서비스라면 로그인과 사용자별 RLS가 필요합니다.
- 브라우저에서 환경변수로 포함된 Publishable Key는 네트워크 요청에서 보일 수 있습니다. 데이터 보호의 경계는 키를 숨기는 것이 아니라 DB 권한과 RLS 정책입니다.
- `.env.local`의 키 값은 설정하지 않았고, 저장소에 실제 키를 포함하지 않았습니다.

## 실행 및 배포 링크

- Netlify 배포 URL: 미배포 — Netlify/GitHub 인증 및 Supabase 환경변수 설정 필요
- GitHub Pages 배포 URL: 미배포 — Fork/push 및 Pages 설정 필요
- 로컬 실행: `.env.example`을 `.env.local`로 복사해 Project URL과 Publishable Key를 입력한 뒤 `npm install && npm run dev`
- 빌드/정적 검사: `npm run build`, `npm run lint` 통과

## 커스터마이징한 부분

초기 Supabase 설정이 없는 경우 저장 버튼을 비활성화하고, 설정·네트워크 오류를 빈 일기 상태와 구별해 안내합니다. 일기 본문은 5,000자까지 입력할 수 있습니다.
