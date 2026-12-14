# 운호월드 프론트엔드 인수인계

Next.js 16 (App Router) + Tailwind CSS 4로 만든 운호월드 화면입니다. 기본 디자인은 저장소의 `DESIGN.md`(모던 테마)를 따릅니다.
지금은 `lib/mock-data.ts`의 예시 데이터로 움직이며, 실제 Node.js API에는 `lib/api.ts`만 바꿔서 연결합니다.

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

외부 스크립트와 CDN은 쓰지 않습니다. 글꼴은 기기 글꼴(Pretendard·Apple SD Gothic Neo·Malgun Gothic 순)이고, 아이콘(`lucide-react`)은 함께 빌드됩니다.
예외는 프로필 음악의 스포티파이·유튜브 플레이어(iframe)와, 공유 창의 페이스북·X 링크입니다.

## 폴더

| 경로 | 내용 |
|---|---|
| `app/globals.css` | 디자인 토큰과 테마(`data-theme`, `data-bg`) 정의 |
| `app/layout.tsx` | `<html data-theme data-bg>`와, 저장된 테마를 그리기 전에 적용하는 인라인 스크립트 |
| `app/**/page.tsx` | 화면별 경로. 각 화면 컴포넌트를 불러오기만 합니다 |
| `components/screens/*` | 화면 16종 |
| `components/shell.tsx` | 공통 틀: 헤더, 전체 메뉴(서랍), 실시간 대화방, 인기 검색어, 로그인 안내 |
| `components/modals.tsx` | 공통 창: 설정 패널(테마 포함), 공유 창, 음악 추가·편집 창 |
| `components/common.tsx` | 글 목록 줄, 갤러리 카드, 미니홈피 머리, 프로필 음악, 방명록 |
| `components/ui.tsx` | 버튼, 입력칸, 탭, 스위치, 창, 불러오는 중·빈 목록·오류 상태 |
| `lib/api.ts` | 데이터 함수. **실제 API 연결은 여기만 바꿉니다** |
| `lib/mock-data.ts` | 예시 데이터 상수(화면 컴포넌트에는 예시 값을 쓰지 않습니다) |
| `lib/app-state.tsx` | 로그인, 테마, 창 열림 상태 |
| `lib/types.ts` | 데이터 모양. 실명·학번 필드는 없습니다 |

## API 연결

`lib/api.ts`의 각 함수는 Promise를 돌려줍니다. 안쪽의 `respond(...)`를 `fetch` 호출로 바꾸고, 응답을 `lib/types.ts`의 모양에 맞추면 됩니다.
글쓰기, 하트 같은 동작은 지금 화면 안의 상태만 바꿉니다. 각 처리 함수에 서버 호출을 추가해 주세요(아래 표 참고).

로그인 상태는 예시로 localStorage의 `unho.session`에 저장합니다. 실제 인증을 붙이면 `lib/app-state.tsx`의 `login`/`logout`을 바꿔 주세요.

### 상태 확인용 주소

주소 뒤에 `?demo=loading`, `?demo=error`, `?demo=empty`를 붙이면 모든 화면이 불러오는 중 / 오류(다시 시도) / 빈 목록 상태로 그려집니다.

## 테마

- `<html data-theme="modern|colorful|dark" data-bg="solid|stripe">`. 기본값은 `modern` + `solid`입니다.
- `app/globals.css`의 `:root[data-theme=…]` 블록에서 CSS 변수만 다시 정의합니다. 화면 곳곳에는 색을 바꾸는 조건문이 없습니다.
- 색은 토큰으로만 씁니다. Tailwind 기본 팔레트는 꺼 두었습니다(`--color-*: initial`).
  - 의미 토큰: `--color-canvas, canvas-soft, card, strong, line, line-soft, line-strong, ink, body, muted, disabled, brand, primary, primary-active, primary-text, on-primary, inverse, on-inverse, success, error, focus, scrim`
  - 분류 팔레트: `--c-sky·orange·yellow·pink·mint·violet` 의 `-1`(옅은 바탕) / `-3`(파스텔) / `-8`(글자용 진한 색). Tailwind에서는 `bg-sky-1`, `text-pink-8`처럼 씁니다.
  - 모던 테마는 강조색이 하나여야 해서, 분류 팔레트를 따뜻한 무채색으로 눌러 둡니다(주황만 남김).
- 대비: 세 테마 모두에서, 렌더링된 화면의 글자 대비를 측정해 본문 4.5:1 이상을 확인했습니다. 스트라이프 배경도 포함합니다.
- 다크 모드에서는 사진·영상 미리보기를 `--photo-filter`로 살짝 어둡게 하고, 사진 배경 위에는 `--photo-scrim` 그늘을 깝니다.
- 저장 위치는 localStorage의 `unho.theme`, `unho.bg`입니다.

## 새로 생긴 화면 값과 처리 함수

이번 작업은 Next.js로 새로 만든 것이라, 아래 값과 함수는 모두 새로 생겼습니다.
기존 .dc.html 파일은 이 저장소에 없어서, 이전 이름과 1:1로 맞추지는 못했습니다.
명세에서 이름을 정해 준 테마 값·함수는 그 이름 그대로 썼습니다.

### 공통 (`useApp()`, `lib/app-state.tsx`)

| 이름 | 종류 | 설명 |
|---|---|---|
| `me` | 값 | 로그인한 사용자(닉네임·소속·통계·배경·음악·BGM 슬롯·공개 범위·포인트) |
| `loggedIn` / `loggedOut` | 값 | 로그인 여부 (참·거짓을 따로 둠) |
| `isTeacher` | 값 | 선생님 계정 여부(청원 답변 창 표시) |
| `login(role)` / `logout()` / `updateMe(fn)` | 함수 | 로그인, 로그아웃, 내 정보 고치기 |
| **`theme`** | 값 | `modern` · `colorful` · `dark` |
| **`themeOptions`** | 값 | `{ key, name, desc, selected }[]` |
| **`pickTheme`** | 함수 | 버튼의 `data-key`로 테마 적용 |
| **`background`** | 값 | `solid` · `stripe` |
| **`backgroundOptions`** | 값 | `{ key, name, desc, selected }[]` |
| **`pickBackground`** | 함수 | 버튼의 `data-key`로 화면 배경 적용 |
| `drawerOpen`, `setDrawerOpen` | 값·함수 | 전체 메뉴(서랍) |
| `chatOpen`, `setChatOpen` | 값·함수 | 좁은 화면의 실시간 대화방 |
| `settings`, `openSettings(section)`, `closeSettings` | 값·함수 | 설정 패널. section: `theme` · `background` · `emoji` · `close` · `visibility` |
| `sharePost`, `openShare(post)`, `closeShare` | 값·함수 | 공유 창 |
| `musicEdit`, `openMusic(music?)`, `closeMusic` | 값·함수 | 음악 추가·편집 창 |
| `toast`, `showToast(text)` | 값·함수 | 짧은 안내 |

### 화면별 처리 함수

목록 항목은 `data-id`, `data-uid`, `data-key`로 구분합니다. 같은 처리 함수를 쓰는 입력칸은 `data-f="필드명"`으로 구분합니다.

| 화면 (`data-screen-label`) | 처리 함수 | 서버에 붙일 곳 |
|---|---|---|
| 게시판 | `pickTab`, `onSearch`, `toggleFav`(즐겨찾기), `setViewPick`(목록·갤러리), 더 보기(`page`) | `api.posts`, `api.boardCounts` |
| 글 상세 | `toggleHeart`, `toggleDislike`, `toggleRecommend`, `toggleSave`, `onComment`, `confirm`(삭제·신고·차단) | `api.post` + 각 동작 API |
| 글쓰기 / 글 수정 | `onField`(`data-f`: board·title), `onAudience`, `addText`, `onPhotos`, `onVideo`, `onBlockText`, `moveBlock`, `removeBlock`, `onDragStart`·`onDrop`, `submit` | 글 저장 API |
| 알림 | `openItem`(`data-id`, `data-href`), `readAll` | `api.notifications` |
| 마이페이지 | `respond`(`data-accept`), `toggleClose`(`data-uid`), `writeGuestbook`, `replyGuestbook` | `api.myPage` |
| 친구 프로필 | `sendRequest`, `writeGuestbook` | `api.friendProfile` |
| 메시지 | `openConv`, `send`, `confirm`(신고·차단) | `api.conversations`, `api.messages` |
| 시간표 | `onField`(`data-f`: grade·classNo), 내 반 보기, 새로고침(`reload`) | `api.timetable` |
| 운호 포인트 | `checkIn`, `buy`(`data-id`) | `api.points`, `api.gacha` |
| 선배들의 비밀 노트 | `pickCat`, `pickSort`, `toggleHelpful`, `onField`, `submit`(노트·질문·멘토 신청) | `api.notes` |
| 학생 청원·건의함 | `pickStatus`, `agree`, `onAnswer`, `submitAnswer`(선생님), `submit` | `api.petitions` |
| 아지트 | `pickTab`, `requestJoin`, `create`, `joinByCode` | `api.azits` |
| 아지트 홈 | `toggle`(펼치기), `onComment`·`sendComment`, `handleRequest`(가입 신청), `post`, `copyCode` | `api.azitHome` |
| 운호 타임캡슐 | `onField`(`data-f`: to·year·text), `seal` | `api.capsules` |
| 로그인 / 회원가입 | `pickMode`, `pickMethod`, `onField`(`data-f`: id·password·name·studentNo·kind·code·nickname), `onLogin`, `onSignup`, `finish` | 인증 API |
| 설정 패널 | `pickTheme`, `pickBackground`, 배경 `onFile`·`onPos`(`data-f`: posX·posY), 이모티콘 `onFile`·`onRemove`, `onToggle`(친한 친구), 공개 범위 `onPick` | |
| 공유 창 | `copy`, `viaApp`(카카오톡·인스타그램), `onPickFriend`, `sendToFriends` | |
| 음악 추가·편집 창 | `onField`(`data-f`: provider·url·title·artist), `save`, `remove` | |

## 화면 목록

모두 새로 만든 화면입니다.

| 경로 | 화면 |
|---|---|
| `/` | 홈 (로그인 전에는 소개 화면) |
| `/board`, `/board?tab=…&q=…` | 게시판 |
| `/board/[id]` | 글 상세 |
| `/write`, `/write?edit=[id]` | 글쓰기 / 글 수정 |
| `/notifications` | 알림 |
| `/me` | 마이페이지 |
| `/u/[uid]` | 친구 프로필 |
| `/messages`, `/messages?c=[id]` | 메시지 |
| `/timetable` | 시간표 |
| `/points` | 운호 포인트 |
| `/notes` | 선배들의 비밀 노트 |
| `/petitions?status=…` | 학생 청원·건의함 |
| `/azit`, `/azit/[id]` | 아지트, 아지트 홈 |
| `/timecapsule` | 운호 타임캡슐 |
| `/login`, `/login?tab=signup` | 로그인·회원가입 |
| 창 | 설정 패널(테마), 공유 창, 음악 추가·편집 창, 전체 메뉴, 로그인 안내 |

## 명세와 다르게 한 부분

- **형식**: 단일 .dc.html(support.js) 대신 Next.js + Tailwind로 만들었습니다(요청에 따름). 그래서 `{{ }}`·`sc-if`·`sc-for` 대신 React 컴포넌트를 씁니다. 다만 data- 속성, `data-f`, 처리 함수 이름 규칙은 그대로 지켰습니다.
- **기본 테마**: 명세의 '컬러풀(기본)' 대신 DESIGN.md를 따르는 '모던'을 기본으로 했습니다(요청에 따름). 컬러풀·다크는 설정에서 고를 수 있습니다.
- **버튼 주황**: DESIGN.md의 `#f54e00`은 흰 글자 대비가 3.5:1이라, 버튼 바탕은 `#d04200`(4.7:1)을 씁니다. `#f54e00`은 로고에만 씁니다.
- **카카오톡·인스타그램 공유**: SDK(외부 스크립트)를 쓸 수 없어서, 기기 공유 창(`navigator.share`)을 띄우고, 없으면 링크를 복사합니다.
- **접속자 수**: 서버가 준 숫자만 보여 줍니다(`online`이 `null`이면 숨김). 지금 보이는 숫자는 `lib/mock-data.ts`의 예시 값입니다.
