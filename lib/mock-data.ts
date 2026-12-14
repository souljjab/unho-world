// 예시 데이터. 화면(컴포넌트)에는 예시 값을 직접 쓰지 않고 모두 여기 상수에만 둡니다.
// 실제 API를 붙이면 lib/api.ts가 이 파일 대신 서버 응답을 돌려주게 바꾸면 됩니다.
import type {
  AzitHome,
  Capsule,
  ChatMessage,
  ChatRoom,
  Comment,
  Conversation,
  Friend,
  FriendProfile,
  FriendRequest,
  GuestbookEntry,
  Me,
  Mentor,
  Note,
  Notification,
  Petition,
  PointsInfo,
  Post,
  PostSummary,
  Timetable,
  Tint,
  UserRef,
  Azit,
} from "./types";

const now = Date.now();
const ago = (min: number) => new Date(now - min * 60_000).toISOString();
const later = (days: number) => new Date(now + days * 86_400_000).toISOString();

export const U = {
  me: { uid: "u-me", nickname: "별빛고양이", role: "student", grade: 1, classNo: 8, tint: "pink" },
  dalbit: { uid: "u-dalbit", nickname: "달빛라떼", role: "student", grade: 1, classNo: 8, tint: "sky" },
  bada: { uid: "u-bada", nickname: "바다소년", role: "student", grade: 2, classNo: 3, tint: "mint" },
  podo: { uid: "u-podo", nickname: "포도알", role: "student", grade: 3, classNo: 1, tint: "violet" },
  haru: { uid: "u-haru", nickname: "하루살이", role: "student", grade: 1, classNo: 2, tint: "yellow" },
  sunbae: { uid: "u-sunbae", nickname: "십년후선배", role: "alumni", gradYear: 2024, tint: "orange" },
  ssam: { uid: "u-ssam", nickname: "수학쌤", role: "teacher", tint: "sky" },
  gyul: { uid: "u-gyul", nickname: "귤껍질", role: "student", grade: 2, classNo: 5, tint: "orange" },
  secret: { uid: "u-secret", nickname: "구름위산책", role: "student", grade: 3, classNo: 6, tint: "mint" },
} satisfies Record<string, UserRef>;

export const ME: Me = {
  ...U.me,
  stats: { posts: 24, friends: 37, hearts: 512, visitors: 1290 },
  background: { kind: "default" },
  music: [
    { id: "m1", provider: "spotify", title: "봄의 소리", artist: "운호 밴드부", url: "https://open.spotify.com/", embedId: "" },
    { id: "m2", provider: "melon", title: "졸업식 노래", artist: "합창부", url: "https://www.melon.com/" },
  ],
  bgmSlots: 3,
  visibility: "friends",
  points: 1240,
};

export const BOARD_COUNTS: Record<string, number> = {
  all: 1284, photo: 312, video: 48, notice: 21, free: 402, info: 133, qna: 158, club: 87, lost: 39, humor: 211, festival: 64,
};

export const POSTS: PostSummary[] = [
  { id: "p1", board: "notice", title: "2학기 축제 부스 신청 안내", excerpt: "동아리별 부스 신청은 다음 주 금요일까지 학생회실로 내 주세요.", author: U.ssam, createdAt: ago(20), hearts: 41, comments: 12, views: 860, hasPhoto: false, hasVideo: false },
  { id: "p2", board: "festival", title: "작년 축제 밴드부 무대 사진 모음", excerpt: "다시 봐도 소름… 올해도 기대해요", author: U.bada, createdAt: ago(55), hearts: 128, comments: 33, views: 2140, hasPhoto: true, hasVideo: false, thumbTint: "pink" },
  { id: "p3", board: "qna", title: "수행평가 보고서 분량 몇 장인가요?", excerpt: "국어 수행평가 보고서 양식 아시는 분…", author: null, createdAt: ago(90), hearts: 6, comments: 9, views: 210, hasPhoto: false, hasVideo: false },
  { id: "p4", board: "humor", title: "급식실 앞 고양이 오늘도 출근함", excerpt: "점심시간마다 같은 자리에 앉아 있어요", author: U.haru, createdAt: ago(130), hearts: 302, comments: 58, views: 4100, hasPhoto: true, hasVideo: false, thumbTint: "yellow" },
  { id: "p5", board: "club", title: "방송부 신입 부원 모집 영상", excerpt: "카메라 다뤄 보고 싶은 사람 모여라", author: U.podo, createdAt: ago(200), hearts: 77, comments: 14, views: 990, hasPhoto: false, hasVideo: true, thumbTint: "violet" },
  { id: "p6", board: "lost", title: "체육관에서 남색 텀블러 잃어버렸어요", excerpt: "스티커 붙어 있는 남색 텀블러입니다", author: U.dalbit, createdAt: ago(260), hearts: 3, comments: 4, views: 120, hasPhoto: true, hasVideo: false, thumbTint: "sky" },
  { id: "p7", board: "info", title: "도서관 시험기간 연장 운영 시간", excerpt: "시험 2주 전부터 밤 9시까지 열어요", author: U.sunbae, createdAt: ago(400), hearts: 55, comments: 7, views: 1500, hasPhoto: false, hasVideo: false },
  { id: "p8", board: "free", title: "오늘 하늘 진짜 예쁘다", excerpt: "운동장에서 찍은 노을", author: U.gyul, createdAt: ago(520), hearts: 89, comments: 11, views: 760, hasPhoto: true, hasVideo: false, thumbTint: "orange" },
  { id: "p9", board: "festival", title: "축제 댄스부 연습 영상", excerpt: "아직 연습 중이라 부끄러워요", author: U.secret, createdAt: ago(700), hearts: 140, comments: 21, views: 1800, hasPhoto: false, hasVideo: true, thumbTint: "mint" },
  { id: "p10", board: "free", title: "기말 끝나고 뭐 할 거예요?", excerpt: "다들 계획 공유해 주세요", author: null, createdAt: ago(900), hearts: 18, comments: 40, views: 640, hasPhoto: false, hasVideo: false },
  { id: "p11", board: "humor", title: "선생님 몰래 찍은 칠판 낙서", excerpt: "누가 그렸는지 아는 사람", author: U.bada, createdAt: ago(1300), hearts: 210, comments: 26, views: 2400, hasPhoto: true, hasVideo: false, thumbTint: "violet" },
  { id: "p12", board: "info", title: "버스 노선 바뀐 거 정리", excerpt: "다음 달부터 정류장 위치가 바뀝니다", author: U.podo, createdAt: ago(1600), hearts: 64, comments: 5, views: 1300, hasPhoto: false, hasVideo: false },
];

export const BEST_IDS = ["p4", "p11", "p9", "p2", "p8"];

const COMMENTS: Comment[] = [
  { id: "c1", author: U.dalbit, text: "와 이거 저도 봤어요!", createdAt: ago(40), mine: false },
  { id: "c2", author: null, text: "올해도 꼭 갈게요", createdAt: ago(30), mine: false },
  { id: "c3", author: U.me, text: "사진 너무 잘 나왔다", createdAt: ago(10), mine: true },
];

export const POST_DETAIL: Record<string, Partial<Post>> = {
  p2: {
    audience: "all",
    blocks: [
      { id: "b1", type: "text", text: "작년 축제 때 밴드부 무대 사진이에요. 올해도 무대 준비 중이라고 하네요." },
      { id: "b2", type: "photo", alt: "밴드부 무대 사진 1", tint: "pink" },
      { id: "b3", type: "photo", alt: "밴드부 무대 사진 2", tint: "violet" },
      { id: "b4", type: "text", text: "마지막 곡 때 다 같이 불렀던 거 기억나는 사람?" },
      { id: "b5", type: "video", title: "앵콜 무대 영상", tint: "sky" },
    ],
    dislikes: 2,
    recommends: 19,
    commentList: COMMENTS,
  },
  p8: {
    audience: "students",
    blocks: [
      { id: "b1", type: "text", text: "청소하다가 창밖 봤는데 하늘이 이랬어요." },
      { id: "b2", type: "photo", alt: "운동장 위 노을", tint: "orange" },
    ],
    mine: true,
    author: U.me,
  },
};

export const NOTIFICATIONS: Notification[] = [
  { id: "n1", kind: "heart", text: "달빛라떼님이 내 글에 하트를 눌렀어요.", createdAt: ago(3), href: "/board/p8", read: false },
  { id: "n2", kind: "comment", text: "바다소년님이 댓글을 남겼어요: 사진 어디서 찍었어?", createdAt: ago(12), href: "/board/p8", read: false },
  { id: "n3", kind: "friend", text: "하루살이님이 친구 신청을 보냈어요.", createdAt: ago(45), href: "/me#requests", read: false },
  { id: "n4", kind: "guestbook", text: "포도알님이 방명록을 남겼어요.", createdAt: ago(120), href: "/me#guestbook", read: true },
  { id: "n5", kind: "message", text: "귤껍질님에게서 새 메시지가 왔어요.", createdAt: ago(200), href: "/messages?c=c2", read: true },
  { id: "n6", kind: "petition", text: "공감한 청원 '매점 운영 시간 연장'에 답변이 달렸어요.", createdAt: ago(600), href: "/petitions?status=answered", read: true },
  { id: "n7", kind: "point", text: "출석체크로 10포인트를 받았어요.", createdAt: ago(1500), href: "/points", read: true },
  { id: "n8", kind: "notice", text: "새 공지: 2학기 축제 부스 신청 안내", createdAt: ago(1600), href: "/board/p1", read: true },
];

export const FRIENDS: Friend[] = [
  { ...U.dalbit, intimacy: 5, close: true },
  { ...U.bada, intimacy: 4, close: true },
  { ...U.podo, intimacy: 3, close: false },
  { ...U.gyul, intimacy: 2, close: false },
  { ...U.sunbae, intimacy: 1, close: false },
];

export const FRIEND_REQUESTS: FriendRequest[] = [
  { id: "r1", from: U.haru, createdAt: ago(45) },
  { id: "r2", from: U.secret, createdAt: ago(300) },
];

export const MY_GUESTBOOK: GuestbookEntry[] = [
  { id: "g1", author: U.podo, text: "일촌평 남기고 갑니다~ 다음에 같이 도서관 가자!", secret: false, createdAt: ago(120), canRead: true, reply: { text: "좋아! 시험 끝나고 가자", createdAt: ago(100) } },
  { id: "g2", author: U.dalbit, text: "생일 축하해 🎂 (비밀글)", secret: true, createdAt: ago(800), canRead: true },
  { id: "g3", author: U.bada, text: "배경 바꿨네? 예쁘다", secret: false, createdAt: ago(2000), canRead: true },
];

export const FRIEND_PROFILES: Record<string, Omit<FriendProfile, keyof UserRef>> = {
  "u-dalbit": {
    isFriend: true, requested: false, isPrivate: false, intimacy: 5,
    background: { kind: "default" },
    stats: { posts: 41, friends: 52, hearts: 980, visitors: 3021 },
    music: [{ id: "fm1", provider: "youtube", title: "여름 밤", artist: "운호 합창부", url: "https://www.youtube.com/", embedId: "" }],
    recentPosts: [POSTS[5], POSTS[0]],
    guestbook: [
      { id: "fg1", author: U.bada, text: "텀블러 찾았어?", secret: false, createdAt: ago(100), canRead: true },
      { id: "fg2", author: U.podo, text: "비밀글입니다.", secret: true, createdAt: ago(400), canRead: false },
    ],
  },
  "u-haru": {
    isFriend: false, requested: false, isPrivate: false,
    background: { kind: "default" },
    stats: { posts: 8, friends: 12, hearts: 330, visitors: 410 },
    music: [],
    recentPosts: [POSTS[3]],
    guestbook: [],
  },
  "u-secret": {
    isFriend: false, requested: true, isPrivate: true,
    background: { kind: "default" },
    stats: { posts: 0, friends: 0, hearts: 0, visitors: 0 },
    music: [],
    recentPosts: [],
    guestbook: [],
  },
};

export const CONVERSATIONS: Conversation[] = [
  { id: "c1", with: U.dalbit, isFriend: true, lastText: "내일 도서관 갈래?", updatedAt: ago(5), unread: 2, blocked: false },
  { id: "c2", with: U.gyul, isFriend: true, lastText: "게시물을 공유했어요", updatedAt: ago(200), unread: 1, blocked: false },
  { id: "c3", with: U.haru, isFriend: false, lastText: "안녕하세요! 친구 신청 보냈어요", updatedAt: ago(800), unread: 0, blocked: false },
];

export const CHAT_MESSAGES: Record<string, ChatMessage[]> = {
  c1: [
    { id: "m1", mine: false, kind: "text", text: "숙제 다 했어?", createdAt: ago(30) },
    { id: "m2", mine: true, kind: "text", text: "아직 반 정도…", createdAt: ago(25) },
    { id: "m3", mine: false, kind: "text", text: "내일 도서관 갈래?", createdAt: ago(5) },
  ],
  c2: [
    { id: "m1", mine: false, kind: "text", text: "이거 봤어? ㅋㅋ", createdAt: ago(205) },
    { id: "m2", mine: false, kind: "post", post: POSTS[3], createdAt: ago(200) },
  ],
  c3: [{ id: "m1", mine: false, kind: "text", text: "안녕하세요! 친구 신청 보냈어요", createdAt: ago(800) }],
};

export const TIMETABLE: Timetable = {
  grade: 1,
  classNo: 8,
  isSample: true,
  days: ["월", "화", "수", "목", "금"],
  periods: [
    { no: 1, start: "08:50", end: "09:40" },
    { no: 2, start: "09:50", end: "10:40" },
    { no: 3, start: "10:50", end: "11:40" },
    { no: 4, start: "11:50", end: "12:40" },
    { no: 5, start: "13:40", end: "14:30" },
    { no: 6, start: "14:40", end: "15:30" },
    { no: 7, start: "15:40", end: "16:30" },
  ],
  cells: [
    ["국어", "수학", "영어", "통합과학", "체육", "음악", "창체"],
    ["수학", "영어", "한국사", "국어", "정보", "통합사회", ""],
    ["영어", "통합과학", "국어", "수학", "미술", "미술", "동아리"],
    ["한국사", "국어", "수학", "영어", "통합사회", "과학탐구실험", ""],
    ["통합사회", "체육", "영어", "국어", "수학", "진로", "자율"],
  ],
};

export const POINTS: PointsInfo = {
  balance: 1240,
  checkedToday: false,
  streak: 4,
  shop: [
    { id: "s1", kind: "skin", name: "홈 스킨: 벚꽃 교정", desc: "미니홈피에 분홍 꽃잎 테두리를 씌워요.", price: 800 },
    { id: "s2", kind: "gacha", name: "이모티콘 뽑기권", desc: "운호 이모티콘 중 하나가 랜덤으로 나와요.", price: 300 },
    { id: "s3", kind: "bgm", name: "BGM 슬롯 +1", desc: "프로필 음악을 하나 더 걸 수 있어요.", price: 1500 },
  ],
  ways: [
    { id: "w1", text: "매일 출석체크", amount: "+10" },
    { id: "w2", text: "7일 연속 출석", amount: "+50" },
    { id: "w3", text: "내 글이 실시간 BEST에 오르면", amount: "+100" },
    { id: "w4", text: "비밀 노트가 '도움돼요' 10개를 받으면", amount: "+30" },
  ],
  history: [
    { id: "h1", text: "출석체크", amount: 10, createdAt: ago(1500) },
    { id: "h2", text: "이모티콘 뽑기권 구매", amount: -300, createdAt: ago(3000) },
    { id: "h3", text: "실시간 BEST 선정", amount: 100, createdAt: ago(5000) },
  ],
  weekly: [
    { ...U.haru, points: 420 },
    { ...U.bada, points: 380 },
    { ...U.podo, points: 350 },
  ],
};

export const GACHA_POOL = ["웃는 교복 곰", "졸린 급식 고양이", "운호 마스코트 하트", "시험기간 좀비", "축제 불꽃"];

export const NOTES: Note[] = [
  { id: "nt1", category: "math", kind: "note", title: "수학Ⅰ 지수·로그 실수 모음", excerpt: "시험에서 자주 틀리는 부분만 정리했어요.", author: U.sunbae, createdAt: ago(300), helpful: 88, helpedByMe: false, answers: 0 },
  { id: "nt2", category: "career", kind: "question", title: "1학년 때 동아리 바꿔도 괜찮나요?", excerpt: "생기부에 영향이 있을까요?", author: null, createdAt: ago(500), helpful: 12, helpedByMe: false, answers: 4 },
  { id: "nt3", category: "english", kind: "note", title: "영어 듣기평가 전날 루틴", excerpt: "3년 동안 써 본 방법", author: U.podo, createdAt: ago(1500), helpful: 64, helpedByMe: true, answers: 0 },
  { id: "nt4", category: "life", kind: "note", title: "급식 맛있게 먹는 순서(진지)", excerpt: "선배의 비밀 노하우", author: U.sunbae, createdAt: ago(4000), helpful: 140, helpedByMe: false, answers: 0 },
];

export const MENTORS: Mentor[] = [
  { ...U.sunbae, subjects: ["수학", "진로·입시"], intro: "운호고 졸업생이에요. 수학 질문 환영!" },
  { ...U.podo, subjects: ["영어"], intro: "3학년 영어 부장입니다." },
];

export const PETITIONS: Petition[] = [
  { id: "pt1", status: "open", title: "매점 운영 시간을 점심시간 끝까지 늘려 주세요", body: "점심 먹고 나면 매점이 이미 닫혀 있어요.", author: U.gyul, createdAt: ago(900), agrees: 128, goal: 200, agreedByMe: false },
  { id: "pt2", status: "open", title: "3층 정수기 수리 요청", body: "한 달째 고장이에요.", author: null, createdAt: ago(2000), agrees: 61, goal: 100, agreedByMe: true },
  { id: "pt3", status: "waiting", title: "도서관 자습실 콘센트 추가", body: "노트북 쓸 자리가 부족해요.", author: U.bada, createdAt: ago(6000), agrees: 210, goal: 200, agreedByMe: true },
  { id: "pt4", status: "answered", title: "체육복 등교 허용", body: "체육 있는 날만이라도 체육복 등교를 허용해 주세요.", author: null, createdAt: ago(12000), agrees: 340, goal: 200, agreedByMe: false, answer: { by: "학생부", text: "체육 수업이 있는 날에 한해 체육복 등교를 허용합니다. 다음 달부터 적용돼요.", createdAt: ago(3000) } },
];

export const AZITS: Azit[] = [
  { id: "a1", name: "밤샘 코딩단", intro: "프로그래밍 좋아하는 사람들의 아지트", members: 14, tint: "violet", joined: true, isOwner: true, pending: false },
  { id: "a2", name: "운호 필름 사진부", intro: "필름 카메라로 학교를 찍어요", members: 22, tint: "orange", joined: true, isOwner: false, pending: false },
  { id: "a3", name: "아침 러닝 크루", intro: "등교 전 운동장 세 바퀴", members: 9, tint: "mint", joined: false, isOwner: false, pending: false },
  { id: "a4", name: "보드게임 연구회", intro: "점심시간 보드게임", members: 31, tint: "yellow", joined: false, isOwner: false, pending: true },
];

export const AZIT_HOME: Record<string, Omit<AzitHome, keyof Azit>> = {
  a1: {
    inviteCode: "NIGHT-CODE-7Q",
    notice: { id: "ap0", author: U.me, title: "이번 주 모임은 목요일 방과 후", body: "컴퓨터실 2에서 만나요. 노트북 있는 사람은 챙겨 오기!", pinned: true, createdAt: ago(600), comments: [] },
    posts: [
      { id: "ap1", author: U.dalbit, title: "파이썬 과제 같이 할 사람", body: "정보 수행평가 같이 풀어 봐요. 막히는 부분 있으면 댓글로!", pinned: false, createdAt: ago(200), comments: [{ id: "ac1", author: U.bada, text: "저요!", createdAt: ago(150), mine: false }] },
      { id: "ap2", author: U.podo, title: "추천 유튜브 강의", body: "알고리즘 기초 강의 목록 공유합니다.", pinned: false, createdAt: ago(1500), comments: [] },
    ],
    joinRequests: [{ id: "jr1", user: U.haru, createdAt: ago(100) }],
  },
  a2: {
    posts: [{ id: "ap3", author: U.gyul, title: "필름 현상소 추천", body: "학교 앞 사진관이 제일 싸요.", pinned: false, createdAt: ago(900), comments: [] }],
    joinRequests: [],
  },
};

export const CAPSULES: Capsule[] = [
  { id: "tc1", to: "me", from: U.me, openYear: 2029, openAt: later(820), createdAt: ago(20000), opened: false },
  { id: "tc2", to: U.dalbit, from: U.me, openYear: 2029, openAt: later(820), createdAt: ago(9000), opened: false },
  { id: "tc3", to: "me", from: U.sunbae, openYear: 2026, openAt: ago(60 * 24 * 30), createdAt: ago(60 * 24 * 400), opened: true, text: "입학 축하해! 3년은 생각보다 빨리 가. 하고 싶은 건 미루지 말고 다 해 봐." },
];

export const CHAT_ROOM: ChatRoom = {
  // 예시 값입니다. 실제로는 서버가 알려 주는 접속자 수를 씁니다.
  online: 12,
  messages: [
    { id: "cm1", author: U.bada, text: "오늘 급식 뭐야?", createdAt: ago(6) },
    { id: "cm2", author: U.haru, text: "카레라이스!", createdAt: ago(5) },
    { id: "cm3", author: U.gyul, text: "축제 부스 신청 다들 했어?", createdAt: ago(2) },
  ],
  trending: ["축제 부스", "기말고사 범위", "매점", "급식 고양이", "체육복"],
};

export const SEARCH_SUGGESTIONS = CHAT_ROOM.trending;

/** 이 기기에 저장된 간편 로그인 계정(예시) */
export const SAVED_ACCOUNT: UserRef = U.me;

export const EMOJIS: { id: string; name: string; tint: Tint }[] = [
  { id: "e1", name: "웃는 교복 곰", tint: "pink" },
  { id: "e2", name: "졸린 급식 고양이", tint: "yellow" },
];

export const GRAD_YEARS = [2026, 2027, 2028, 2029, 2030];

/** 로그인 전 소개 화면의 미니홈피 미리보기(예시) */
export const LANDING_PREVIEW = {
  owner: U.dalbit,
  guestbook: [
    { id: "lg1", author: U.bada, text: "일촌평 남기고 가요~" },
    { id: "lg2", author: U.podo, text: "배경 바꿨네? 예쁘다" },
  ],
  posts: [POSTS[1], POSTS[3], POSTS[7]],
  music: { title: "봄의 소리", artist: "운호 밴드부" },
};
