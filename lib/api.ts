// 화면이 부르는 데이터 함수 모음.
// 지금은 lib/mock-data.ts의 예시 데이터를 돌려줍니다. 실제 Node.js API에 연결할 때는
// 각 함수 안을 fetch 호출로 바꾸면 화면 코드는 그대로 둘 수 있습니다.
//
// 상태 확인용: 주소 뒤에 ?demo=loading / ?demo=error / ?demo=empty 를 붙이면
// 모든 화면이 불러오는 중 / 오류 / 빈 목록 상태로 그려집니다.
import * as M from "./mock-data";
import type {
  AzitHome,
  BoardKey,
  ChatMessage,
  FriendProfile,
  Me,
  NoteCategory,
  PetitionStatus,
  Post,
  PostSummary,
  Timetable,
} from "./types";

type Demo = "loading" | "error" | "empty" | null;

function demo(): Demo {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("demo");
  return v === "loading" || v === "error" || v === "empty" ? v : null;
}

async function respond<T>(value: T, empty: T): Promise<T> {
  const d = demo();
  if (d === "loading") return new Promise<T>(() => {});
  await new Promise((r) => setTimeout(r, 250));
  if (d === "error") throw new Error("서버에 연결하지 못했어요.");
  return structuredClone(d === "empty" ? empty : value);
}

const media = (board: BoardKey) => (p: PostSummary) =>
  board === "photo" ? p.hasPhoto : board === "video" ? p.hasVideo : board === "all" || p.board === board;

export const api = {
  // 공통
  me: () => respond<Me>(M.ME, M.ME),
  chatRoom: () => respond(M.CHAT_ROOM, { online: null, messages: [], trending: [] }),
  unreadCounts: () => respond({ messages: 3, notifications: 3 }, { messages: 0, notifications: 0 }),

  // 홈
  home: () =>
    respond(
      {
        latest: M.POSTS.slice(0, 5),
        best: M.BEST_IDS.map((id) => M.POSTS.find((p) => p.id === id)!),
        gallery: M.POSTS.filter((p) => p.hasPhoto).slice(0, 6),
      },
      { latest: [], best: [], gallery: [] },
    ),

  // 게시판
  boardCounts: () => respond(M.BOARD_COUNTS, {} as Record<string, number>),
  posts: (board: BoardKey, q: string, page: number) => {
    const all = M.POSTS.filter(media(board)).filter((p) => !q || (p.title + p.excerpt).includes(q));
    const size = 6;
    return respond(
      { items: all.slice(0, size * (page + 1)), hasMore: all.length > size * (page + 1) },
      { items: [] as PostSummary[], hasMore: false },
    );
  },
  post: (id: string) => {
    const base = M.POSTS.find((p) => p.id === id);
    if (!base) return respond<Post | null>(null, null);
    const extra = M.POST_DETAIL[id] ?? {};
    const post: Post = {
      ...base,
      audience: "all",
      blocks: [{ id: "b0", type: "text", text: base.excerpt }],
      dislikes: 0,
      recommends: 0,
      liked: false,
      disliked: false,
      recommended: false,
      saved: false,
      mine: false,
      commentList: [],
      ...extra,
    };
    return respond<Post | null>(post, null);
  },

  // 알림
  notifications: () => respond(M.NOTIFICATIONS, []),

  // 마이페이지·친구
  myPage: () =>
    respond(
      { me: M.ME, friends: M.FRIENDS, requests: M.FRIEND_REQUESTS, guestbook: M.MY_GUESTBOOK },
      { me: M.ME, friends: [], requests: [], guestbook: [] },
    ),
  friendProfile: (uid: string) => {
    const ref = Object.values(M.U).find((u) => u.uid === uid);
    const extra = M.FRIEND_PROFILES[uid];
    if (!ref || !extra) return respond<FriendProfile | null>(null, null);
    return respond<FriendProfile | null>({ ...ref, ...extra }, { ...ref, ...extra, recentPosts: [], guestbook: [], music: [] });
  },
  friends: () => respond(M.FRIENDS, []),

  // 메시지
  conversations: () => respond(M.CONVERSATIONS, []),
  messages: (id: string) => respond<ChatMessage[]>(M.CHAT_MESSAGES[id] ?? [], []),

  // 시간표
  timetable: (grade: number, classNo: number) =>
    respond<Timetable>({ ...M.TIMETABLE, grade, classNo }, { ...M.TIMETABLE, grade, classNo, cells: [] }),

  // 운호 포인트
  points: () => respond(M.POINTS, { ...M.POINTS, history: [], weekly: [] }),
  gacha: () => respond(M.GACHA_POOL[Math.floor(Math.random() * M.GACHA_POOL.length)], ""),

  // 비밀 노트
  notes: (category: NoteCategory, sort: "latest" | "helpful") => {
    const list = M.NOTES.filter((n) => category === "all" || n.category === category);
    const sorted = [...list].sort((a, b) => (sort === "helpful" ? b.helpful - a.helpful : b.createdAt.localeCompare(a.createdAt)));
    return respond({ notes: sorted, mentors: M.MENTORS }, { notes: [], mentors: [] });
  },

  // 청원
  petitions: (status: PetitionStatus) => respond(M.PETITIONS.filter((p) => p.status === status), []),

  // 아지트
  azits: () => respond(M.AZITS, []),
  azitHome: (id: string) => {
    const base = M.AZITS.find((a) => a.id === id);
    if (!base) return respond<AzitHome | null>(null, null);
    const extra = M.AZIT_HOME[id] ?? { posts: [], joinRequests: [] };
    return respond<AzitHome | null>({ ...base, ...extra }, { ...base, posts: [], joinRequests: [] });
  },

  // 타임캡슐
  capsules: () => respond(M.CAPSULES, []),

  // 로그인
  savedAccount: () => respond(M.SAVED_ACCOUNT, null),
};
