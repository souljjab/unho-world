// 운호월드 화면에서 쓰는 데이터 모양. 실제 API 응답을 이 모양으로 맞춰 넣으면 됩니다.
// 실명과 학번은 어떤 타입에도 두지 않습니다. 소속은 학년·반(또는 구분)만 씁니다.

export type Role = "student" | "teacher" | "alumni";

export type UserRef = {
  uid: string;
  nickname: string;
  role: Role;
  grade?: number;
  classNo?: number;
  gradYear?: number;
  tint?: Tint;
};

export type Tint = "sky" | "orange" | "yellow" | "pink" | "mint" | "violet";

export type MusicProvider = "spotify" | "youtube" | "melon";

export type Music = {
  id: string;
  provider: MusicProvider;
  title: string;
  artist: string;
  url: string;
  /** 스포티파이 트랙 ID 또는 유튜브 영상 ID. 비어 있으면 플레이어를 그리지 않습니다. */
  embedId?: string;
};

export type Stats = { posts: number; friends: number; hearts: number; visitors: number };

export type ProfileBackground =
  | { kind: "default" }
  | { kind: "photo"; src: string; posX: number; posY: number };

export type Visibility = "all" | "friends" | "close";

export type Me = UserRef & {
  stats: Stats;
  background: ProfileBackground;
  music: Music[];
  bgmSlots: number;
  visibility: Visibility;
  points: number;
};

export type BoardKey =
  | "all"
  | "photo"
  | "video"
  | "notice"
  | "free"
  | "info"
  | "qna"
  | "club"
  | "lost"
  | "humor"
  | "festival";

export type Audience = "students" | "teachers" | "all";

export type Block =
  | { id: string; type: "text"; text: string }
  | { id: string; type: "photo"; src?: string; alt: string; tint?: Tint }
  | { id: string; type: "video"; src?: string; title: string; tint?: Tint };

export type PostSummary = {
  id: string;
  board: Exclude<BoardKey, "all" | "photo" | "video">;
  title: string;
  excerpt: string;
  author: UserRef | null; // null = 익명
  createdAt: string;
  hearts: number;
  comments: number;
  views: number;
  hasPhoto: boolean;
  hasVideo: boolean;
  thumbTint?: Tint;
  thumbSrc?: string;
};

export type Post = PostSummary & {
  audience: Audience;
  blocks: Block[];
  dislikes: number;
  recommends: number;
  liked: boolean;
  disliked: boolean;
  recommended: boolean;
  saved: boolean;
  mine: boolean;
  commentList: Comment[];
};

export type Comment = {
  id: string;
  author: UserRef | null;
  text: string;
  createdAt: string;
  mine: boolean;
};

export type NotificationKind =
  | "heart"
  | "comment"
  | "friend"
  | "guestbook"
  | "message"
  | "petition"
  | "point"
  | "notice";

export type Notification = {
  id: string;
  kind: NotificationKind;
  text: string;
  createdAt: string;
  href: string;
  read: boolean;
};

export type Friend = UserRef & { intimacy: 1 | 2 | 3 | 4 | 5; close: boolean };

export type FriendRequest = { id: string; from: UserRef; createdAt: string };

export type GuestbookEntry = {
  id: string;
  author: UserRef;
  text: string;
  secret: boolean;
  createdAt: string;
  /** 비밀글이고 내가 볼 수 없으면 false */
  canRead: boolean;
  reply?: { text: string; createdAt: string };
};

export type FriendProfile = UserRef & {
  isFriend: boolean;
  requested: boolean;
  isPrivate: boolean;
  intimacy?: 1 | 2 | 3 | 4 | 5;
  background: ProfileBackground;
  stats: Stats;
  music: Music[];
  recentPosts: PostSummary[];
  guestbook: GuestbookEntry[];
};

export type Conversation = {
  id: string;
  with: UserRef;
  isFriend: boolean;
  lastText: string;
  updatedAt: string;
  unread: number;
  blocked: boolean;
};

export type ChatMessage =
  | { id: string; mine: boolean; kind: "text"; text: string; createdAt: string }
  | { id: string; mine: boolean; kind: "post"; post: PostSummary; createdAt: string };

export type Timetable = {
  grade: number;
  classNo: number;
  isSample: boolean;
  days: string[];
  periods: { no: number; start: string; end: string }[];
  /** cells[요일][교시] = 과목 */
  cells: string[][];
};

export type ShopItem = { id: string; kind: "skin" | "gacha" | "bgm"; name: string; desc: string; price: number };

export type PointLog = { id: string; text: string; amount: number; createdAt: string };

export type PointsInfo = {
  balance: number;
  checkedToday: boolean;
  streak: number;
  shop: ShopItem[];
  ways: { id: string; text: string; amount: string }[];
  history: PointLog[];
  weekly: (UserRef & { points: number })[];
};

export type NoteCategory = "all" | "korean" | "math" | "english" | "science" | "social" | "career" | "life";

export type Note = {
  id: string;
  category: Exclude<NoteCategory, "all">;
  kind: "note" | "question";
  title: string;
  excerpt: string;
  author: UserRef | null;
  createdAt: string;
  helpful: number;
  helpedByMe: boolean;
  answers: number;
};

export type Mentor = UserRef & { subjects: string[]; intro: string };

export type PetitionStatus = "open" | "waiting" | "answered" | "closed";

export type Petition = {
  id: string;
  status: PetitionStatus;
  title: string;
  body: string;
  author: UserRef | null;
  createdAt: string;
  agrees: number;
  goal: number;
  agreedByMe: boolean;
  answer?: { by: string; text: string; createdAt: string };
};

export type Azit = {
  id: string;
  name: string;
  intro: string;
  members: number;
  tint: Tint;
  joined: boolean;
  isOwner: boolean;
  pending: boolean;
};

export type AzitPost = {
  id: string;
  author: UserRef;
  title: string;
  body: string;
  pinned: boolean;
  createdAt: string;
  comments: Comment[];
};

export type AzitHome = Azit & {
  notice?: AzitPost;
  posts: AzitPost[];
  joinRequests: { id: string; user: UserRef; createdAt: string }[];
  inviteCode?: string;
};

export type Capsule = {
  id: string;
  to: UserRef | "me";
  from: UserRef;
  openYear: number;
  openAt: string;
  createdAt: string;
  opened: boolean;
  text?: string;
};

export type ChatRoom = {
  online: number | null;
  messages: { id: string; author: UserRef; text: string; createdAt: string }[];
  trending: string[];
};
