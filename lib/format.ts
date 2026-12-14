import type { BoardKey, NoteCategory, PetitionStatus, UserRef } from "./types";

/** 소속은 '1학년 8반'처럼 학년·반만. 실명·학번은 어디에도 쓰지 않습니다. */
export function affiliation(u: Pick<UserRef, "role" | "grade" | "classNo" | "gradYear">): string {
  if (u.role === "teacher") return "선생님";
  if (u.role === "alumni") return u.gradYear ? `${u.gradYear}년 졸업` : "졸업생";
  return u.grade && u.classNo ? `${u.grade}학년 ${u.classNo}반` : "재학생";
}

/** 익명 글의 작성자는 '익명' */
export function authorName(u: UserRef | null): string {
  return u ? u.nickname : "익명";
}

export function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 60_000;
  if (diff < 1) return "방금";
  if (diff < 60) return `${Math.floor(diff)}분 전`;
  if (diff < 60 * 24) return `${Math.floor(diff / 60)}시간 전`;
  if (diff < 60 * 24 * 30) return `${Math.floor(diff / 60 / 24)}일 전`;
  const d = new Date(iso);
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
}

export function dday(iso: string): string {
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
  if (days > 0) return `D-${days}`;
  if (days === 0) return "D-DAY";
  return "열림";
}

export function num(n: number): string {
  return n.toLocaleString("ko-KR");
}

export const BOARD_TABS: { key: BoardKey; name: string }[] = [
  { key: "all", name: "전체" },
  { key: "photo", name: "사진" },
  { key: "video", name: "영상" },
  { key: "notice", name: "공지" },
  { key: "free", name: "자유" },
  { key: "info", name: "정보" },
  { key: "qna", name: "질문" },
  { key: "club", name: "동아리" },
  { key: "lost", name: "분실물" },
  { key: "humor", name: "유머" },
  { key: "festival", name: "축제" },
];

export const boardName = (k: BoardKey) => BOARD_TABS.find((t) => t.key === k)?.name ?? "";

export const NOTE_TABS: { key: NoteCategory; name: string }[] = [
  { key: "all", name: "전체" },
  { key: "korean", name: "국어" },
  { key: "math", name: "수학" },
  { key: "english", name: "영어" },
  { key: "science", name: "과학" },
  { key: "social", name: "사회" },
  { key: "career", name: "진로·입시" },
  { key: "life", name: "학교생활" },
];

export const PETITION_TABS: { key: PetitionStatus; name: string }[] = [
  { key: "open", name: "진행 중" },
  { key: "waiting", name: "답변 대기" },
  { key: "answered", name: "답변 완료" },
  { key: "closed", name: "마감" },
];

/** 스포티파이·유튜브 주소에서 화면 안 플레이어용 ID를 뽑습니다. */
export function parseMusicUrl(url: string): { provider: "spotify" | "youtube" | "melon" | null; embedId: string } {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith("spotify.com")) {
      const m = u.pathname.match(/track\/([A-Za-z0-9]+)/);
      return { provider: "spotify", embedId: m?.[1] ?? "" };
    }
    if (u.hostname === "youtu.be") return { provider: "youtube", embedId: u.pathname.slice(1) };
    if (u.hostname.endsWith("youtube.com")) return { provider: "youtube", embedId: u.searchParams.get("v") ?? "" };
    if (u.hostname.endsWith("melon.com")) return { provider: "melon", embedId: "" };
  } catch {}
  return { provider: null, embedId: "" };
}
