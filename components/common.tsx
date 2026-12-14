"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { ExternalLink, Eye, Heart, ImageIcon, Lock, MessageCircle, Music2, Pencil, Play, Video } from "lucide-react";
import { affiliation, authorName, boardName, num, timeAgo } from "@/lib/format";
import type { GuestbookEntry, Music, PostSummary, ProfileBackground, Stats, UserRef } from "@/lib/types";
import { Avatar, Button, Card, Empty, IconButton, PhotoBox, Switch, TextArea, cx } from "./ui";

/* ───────── 작성자 표시: 익명은 '익명', 아니면 친구 프로필로 ───────── */

export function AuthorLink({ user, myUid }: { user: UserRef | null; myUid?: string }) {
  if (!user) return <span className="font-medium text-ink">익명</span>;
  const href = user.uid === myUid ? "/me" : `/u/${user.uid}`;
  return (
    <Link href={href} data-uid={user.uid} className="font-medium text-ink hover:underline">
      {user.nickname}
    </Link>
  );
}

/* ───────── 글 목록 한 줄 / 갤러리 카드 ───────── */

export function PostRow({ post, rank }: { post: PostSummary; rank?: number }) {
  return (
    <li className="border-b border-line last:border-b-0">
      <Link href={`/board/${post.id}`} data-id={post.id} className="flex items-start gap-3 px-4 py-3 hover:bg-canvas-soft">
        {typeof rank === "number" && (
          <span className={cx("w-5 shrink-0 pt-0.5 text-right font-mono text-code", rank <= 3 ? "text-primary-text" : "text-muted")}>{rank}</span>
        )}
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-caption text-muted">
            <span className="text-body">{boardName(post.board)}</span>·<span>{authorName(post.author)}</span>·<span>{timeAgo(post.createdAt)}</span>
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-title-sm font-semibold text-ink">
            <span className="truncate">{post.title}</span>
            {post.hasPhoto && <ImageIcon aria-label="사진 있음" size={14} className="shrink-0 text-muted" />}
            {post.hasVideo && <Video aria-label="영상 있음" size={14} className="shrink-0 text-muted" />}
          </p>
          <p className="mt-0.5 truncate text-body-sm text-body">{post.excerpt}</p>
        </div>
        <PostMeta post={post} className="hidden shrink-0 sm:flex" />
      </Link>
    </li>
  );
}

export function PostMeta({ post, className }: { post: PostSummary; className?: string }) {
  return (
    <span className={cx("flex items-center gap-3 text-caption text-muted", className)}>
      <span className="inline-flex items-center gap-1" aria-label={`하트 ${post.hearts}`}>
        <Heart aria-hidden size={13} />
        {num(post.hearts)}
      </span>
      <span className="inline-flex items-center gap-1" aria-label={`댓글 ${post.comments}`}>
        <MessageCircle aria-hidden size={13} />
        {num(post.comments)}
      </span>
      <span className="inline-flex items-center gap-1" aria-label={`조회 ${post.views}`}>
        <Eye aria-hidden size={13} />
        {num(post.views)}
      </span>
    </span>
  );
}

export function GalleryCard({ post }: { post: PostSummary }) {
  return (
    <li>
      <Link href={`/board/${post.id}`} data-id={post.id} className="group flex flex-col gap-2">
        <PhotoBox src={post.thumbSrc} alt={post.title} tint={post.thumbTint} className="aspect-square">
          {post.hasVideo && (
            <span aria-hidden className="absolute inset-0 grid place-items-center">
              <span className="grid size-10 place-items-center rounded-full bg-inverse text-on-inverse opacity-90">
                <Play size={18} />
              </span>
            </span>
          )}
        </PhotoBox>
        <span className="truncate text-body-sm font-medium text-ink group-hover:underline">{post.title}</span>
        <span className="-mt-1 text-caption text-muted">
          {authorName(post.author)} · 하트 {num(post.hearts)}
        </span>
      </Link>
    </li>
  );
}

/* ───────── 미니홈피 머리 ───────── */

export function ProfileHero({
  user,
  background,
  stats,
  actions,
  extra,
}: {
  user: UserRef;
  background: ProfileBackground;
  stats?: Stats;
  actions?: ReactNode;
  extra?: ReactNode;
}) {
  const photo = background.kind === "photo";
  return (
    <Card className="overflow-hidden">
      <div className={cx("relative h-36 sm:h-48", !photo && "home-pattern")}>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={background.src} alt="" className="photo absolute inset-0 size-full object-cover" style={{ objectPosition: `${background.posX}% ${background.posY}%` }} />
        )}
        {photo && <div aria-hidden className="photo-scrim absolute inset-0" />}
      </div>
      <div className="relative flex flex-col gap-4 px-4 pb-4 sm:px-6">
        <div className="-mt-10 flex flex-wrap items-end justify-between gap-3">
          <div className="flex min-w-0 items-end gap-3">
            <span className="rounded-full border-4 border-card bg-card">
              <Avatar user={user} size={80} />
            </span>
            <div className="min-w-0 pb-1">
              <h1 className="truncate text-display-sm font-normal text-ink sm:text-display-md">{user.nickname}</h1>
              <p className="text-body-sm text-muted">
                {affiliation(user)}
                {extra}
              </p>
            </div>
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {stats && (
          <dl className="grid grid-cols-4 divide-x divide-line rounded-md border border-line bg-canvas-soft">
            {[
              ["게시글", stats.posts],
              ["친구", stats.friends],
              ["받은 하트", stats.hearts],
              ["방문자", stats.visitors],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse items-center px-1 py-2.5 text-center">
                <dt className="text-caption text-muted">{k}</dt>
                <dd className="text-title-md font-semibold text-ink">{num(v as number)}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Card>
  );
}

/* ───────── 프로필 음악: 스포티파이·유튜브는 화면 안 플레이어, 멜론은 링크 ───────── */

export function MusicList({ music, slots, onEdit, onAdd }: { music: Music[]; slots?: number; onEdit?: (m: Music) => void; onAdd?: () => void }) {
  return (
    <Card as="section" className="p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-title-md font-semibold">
          <Music2 aria-hidden size={18} />
          프로필 음악
        </h2>
        <div className="flex items-center gap-2">
          {typeof slots === "number" && (
            <span className="text-caption text-muted">
              BGM 슬롯 {music.length}/{slots}
            </span>
          )}
          {onAdd && (
            <Button size="sm" onClick={onAdd} disabled={typeof slots === "number" && music.length >= slots}>
              음악 추가
            </Button>
          )}
        </div>
      </div>
      {music.length === 0 ? (
        <p className="py-4 text-center text-body-sm text-muted">아직 걸어 둔 음악이 없어요.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {music.map((m) => (
            <li key={m.id} className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className={cx("rounded-full px-2 py-0.5 text-label font-semibold", m.provider === "spotify" ? "bg-mint-1 text-mint-8" : m.provider === "youtube" ? "bg-pink-1 text-pink-8" : "bg-sky-1 text-sky-8")}>
                  {m.provider === "spotify" ? "스포티파이" : m.provider === "youtube" ? "유튜브" : "멜론"}
                </span>
                <p className="min-w-0 flex-1 truncate text-body-sm">
                  <span className="font-medium text-ink">{m.title}</span> <span className="text-muted">· {m.artist}</span>
                </p>
                {onEdit && <IconButton label={`${m.title} 편집`} icon={Pencil} onClick={() => onEdit(m)} className="size-8" />}
              </div>
              <MusicPlayer music={m} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function MusicPlayer({ music }: { music: Music }) {
  if (music.provider === "spotify" && music.embedId) {
    return (
      <iframe
        title={`${music.title} 스포티파이 플레이어`}
        src={`https://open.spotify.com/embed/track/${music.embedId}`}
        className="h-20 w-full rounded-md border border-line"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    );
  }
  if (music.provider === "youtube" && music.embedId) {
    return (
      <iframe
        title={`${music.title} 유튜브 플레이어`}
        src={`https://www.youtube-nocookie.com/embed/${music.embedId}`}
        className="aspect-video w-full rounded-md border border-line"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    );
  }
  // 멜론이거나 플레이어 ID가 없으면 링크로 엽니다. (가짜 재생 막대는 그리지 않습니다)
  return (
    <a
      href={music.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-2 rounded-md border border-line bg-canvas-soft px-3 py-2.5 text-body-sm text-body hover:text-ink"
    >
      {music.provider === "melon" ? "멜론에서 듣기" : "원래 사이트에서 듣기"}
      <ExternalLink aria-hidden size={14} />
    </a>
  );
}

/* ───────── 방명록 ───────── */

export function Guestbook({
  entries,
  canWrite,
  isOwner,
  myUid,
  onWrite,
  onReply,
}: {
  entries: GuestbookEntry[];
  canWrite: boolean;
  isOwner: boolean;
  myUid?: string;
  onWrite: (text: string, secret: boolean) => void;
  onReply?: (id: string, text: string) => void;
}) {
  const [text, setText] = useState("");
  const [secret, setSecret] = useState(false);
  const [replyFor, setReplyFor] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    onWrite(text.trim(), secret);
    setText("");
    setSecret(false);
  }
  function submitReply(e: FormEvent) {
    e.preventDefault();
    if (!replyFor || !reply.trim() || !onReply) return;
    onReply(replyFor, reply.trim());
    setReplyFor(null);
    setReply("");
  }

  return (
    <Card as="section" className="p-4 sm:p-5">
      <h2 id="guestbook" className="mb-3 scroll-mt-24 text-title-md font-semibold">
        방명록
      </h2>
      {canWrite && (
        <form onSubmit={submit} className="mb-4 flex flex-col gap-3 rounded-md border border-line bg-canvas-soft p-3">
          <TextArea label="방명록 남기기" value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={300} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="w-44">
              <Switch label="비밀글" checked={secret} onChange={() => setSecret((v) => !v)} />
            </div>
            <Button type="submit" variant="primary" disabled={!text.trim()}>
              남기기
            </Button>
          </div>
        </form>
      )}
      {entries.length === 0 ? (
        <Empty title="아직 방명록이 없어요" desc={canWrite ? "첫 방명록을 남겨 보세요." : undefined} />
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {entries.map((g) => (
            <li key={g.id} className="flex gap-3 py-3">
              <Avatar user={g.author} size={36} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-1.5 text-caption text-muted">
                  <AuthorLink user={g.author} myUid={myUid} />
                  <span>{affiliation(g.author)}</span>·<span>{timeAgo(g.createdAt)}</span>
                  {g.secret && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-strong px-2 py-0.5 text-label font-semibold text-ink">
                      <Lock aria-hidden size={10} />
                      비밀글
                    </span>
                  )}
                </p>
                <p className="mt-1 text-body-sm break-words text-body">{g.canRead ? g.text : "주인과 작성자만 볼 수 있는 비밀글이에요."}</p>
                {g.reply && (
                  <div className="mt-2 rounded-md border-l-2 border-line-strong bg-canvas-soft px-3 py-2 text-body-sm text-body">
                    <span className="mr-1 text-caption font-semibold text-ink">주인 답글</span>
                    {g.reply.text}
                  </div>
                )}
                {isOwner && !g.reply && onReply && (
                  replyFor === g.id ? (
                    <form onSubmit={submitReply} className="mt-2 flex gap-2">
                      <label htmlFor={`reply-${g.id}`} className="sr-only">
                        답글
                      </label>
                      <input id={`reply-${g.id}`} value={reply} onChange={(e) => setReply(e.target.value)} className="h-9 min-w-0 flex-1 rounded-md border border-line-strong bg-card px-3 text-body-sm" />
                      <Button type="submit" size="sm" variant="primary">
                        등록
                      </Button>
                    </form>
                  ) : (
                    <button type="button" data-id={g.id} onClick={() => setReplyFor(g.id)} className="mt-1 text-caption font-medium text-primary-text hover:underline">
                      답글 달기
                    </button>
                  )
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
