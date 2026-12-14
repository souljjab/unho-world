"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Ban, Bookmark, Eye, Flag, Heart, MessageCircle, Pencil, Share2, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { affiliation, boardName, num, timeAgo } from "@/lib/format";
import { useLoad } from "@/lib/hooks";
import type { Post } from "@/lib/types";
import { RequireLogin } from "../shell";
import { AuthorLink } from "../common";
import { Avatar, Badge, Button, Card, Empty, LinkButton, Loaded, Modal, PhotoBox, Screen, Switch, cx, inputClass } from "../ui";

const AUDIENCE = { students: "학생 전용", teachers: "선생님 전용", all: "모두" } as const;
const REPORT_REASONS = ["욕설·비방", "개인정보 노출", "음란·폭력", "광고·도배", "기타"];

export function PostScreen() {
  return (
    <RequireLogin what="게시글">
      <PostDetail />
    </RequireLogin>
  );
}

function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const post = useLoad(() => api.post(id), [id]);
  return (
    <Loaded load={post} rows={6}>
      {(p) =>
        p ? (
          <PostBody post={p} update={(fn) => post.status === "ready" && post.setData((d) => (d ? fn(d) : d))} />
        ) : (
          <Empty title="글을 찾을 수 없어요" desc="삭제되었거나 볼 수 없는 글이에요." action={<LinkButton href="/board">게시판으로</LinkButton>} />
        )
      }
    </Loaded>
  );
}

function PostBody({ post, update }: { post: Post; update: (fn: (p: Post) => Post) => void }) {
  const app = useApp();
  const router = useRouter();
  const [dialog, setDialog] = useState<"delete" | "report" | "block" | null>(null);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [comment, setComment] = useState("");
  const [anonComment, setAnonComment] = useState(false);

  const isMine = post.mine;
  const isOthers = !post.mine;

  const toggleHeart = () => update((p) => ({ ...p, liked: !p.liked, hearts: p.hearts + (p.liked ? -1 : 1) }));
  const toggleDislike = () => update((p) => ({ ...p, disliked: !p.disliked, dislikes: p.dislikes + (p.disliked ? -1 : 1) }));
  const toggleRecommend = () => update((p) => ({ ...p, recommended: !p.recommended, recommends: p.recommends + (p.recommended ? -1 : 1) }));
  const toggleSave = () => {
    update((p) => ({ ...p, saved: !p.saved }));
    app.showToast(post.saved ? "보관을 해제했어요." : "보관함에 넣었어요.");
  };
  function onComment(e: FormEvent) {
    e.preventDefault();
    const t = comment.trim();
    if (!t || !app.me) return;
    const author = anonComment ? null : app.me;
    update((p) => ({
      ...p,
      comments: p.comments + 1,
      commentList: [...p.commentList, { id: `lc${p.commentList.length}`, author, text: t, createdAt: new Date().toISOString(), mine: true }],
    }));
    setComment("");
  }
  function confirm() {
    if (dialog === "delete") {
      app.showToast("글을 삭제했어요.");
      router.push("/board");
    } else if (dialog === "report") {
      app.showToast(`'${reason}'(으)로 신고했어요.`);
    } else if (dialog === "block") {
      app.showToast("작성자를 차단했어요. 이제 이 사람의 글이 보이지 않아요.");
      router.push("/board");
    }
    setDialog(null);
  }

  const action = "inline-flex h-10 items-center gap-1.5 rounded-md border px-3 text-body-sm";
  return (
    <Screen label="글 상세">
      <article className="flex flex-col gap-6">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{boardName(post.board)}</Badge>
            <Badge className="bg-canvas-soft text-body">{AUDIENCE[post.audience]}</Badge>
          </div>
          <h1 className="text-display-md font-normal break-words sm:text-display-lg">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-3 text-body-sm text-muted">
            <span className="flex items-center gap-2">
              <Avatar user={post.author} size={32} />
              <span className="flex flex-col leading-tight">
                <AuthorLink user={post.author} myUid={app.me?.uid} />
                {post.author && <span className="text-caption">{affiliation(post.author)}</span>}
              </span>
            </span>
            <span>{timeAgo(post.createdAt)}</span>
            <span className="inline-flex items-center gap-1">
              <Eye aria-hidden size={14} />
              조회 {num(post.views)}
            </span>
          </div>
        </header>

        {/* 글·사진·영상 블록을 쓴 순서대로 */}
        <div className="flex flex-col gap-4">
          {post.blocks.map((b) =>
            b.type === "text" ? (
              <p key={b.id} className="text-body-md leading-relaxed whitespace-pre-wrap text-ink">
                {b.text}
              </p>
            ) : b.type === "photo" ? (
              <PhotoBox key={b.id} src={b.src} alt={b.alt} tint={b.tint} className="aspect-[4/3] w-full" />
            ) : b.src ? (
              <video key={b.id} src={b.src} controls className="photo w-full rounded-lg border border-line" aria-label={b.title} />
            ) : (
              <PhotoBox key={b.id} alt={`영상: ${b.title}`} tint={b.tint} className="aspect-video w-full" />
            ),
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-y border-line py-4">
          <button type="button" onClick={toggleHeart} aria-pressed={post.liked} className={cx(action, post.liked ? "border-primary bg-orange-1 text-primary-text" : "border-line bg-card text-body")}>
            <Heart aria-hidden size={16} fill={post.liked ? "currentColor" : "none"} />
            하트 {num(post.hearts)}
          </button>
          <button type="button" onClick={toggleDislike} aria-pressed={post.disliked} className={cx(action, post.disliked ? "border-inverse bg-strong text-ink" : "border-line bg-card text-body")}>
            <ThumbsDown aria-hidden size={16} />
            싫어요 {num(post.dislikes)}
          </button>
          <button type="button" onClick={toggleRecommend} aria-pressed={post.recommended} className={cx(action, post.recommended ? "border-inverse bg-strong text-ink" : "border-line bg-card text-body")}>
            <ThumbsUp aria-hidden size={16} />
            추천 {num(post.recommends)}
          </button>
          <a href="#comments" className={cx(action, "border-line bg-card text-body")}>
            <MessageCircle aria-hidden size={16} />
            댓글 {num(post.comments)}
          </a>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button icon={Share2} onClick={() => app.openShare(post)}>
              공유
            </Button>
            <Button icon={Bookmark} onClick={toggleSave} aria-pressed={post.saved} className={cx(post.saved && "text-primary-text")}>
              {post.saved ? "보관됨" : "보관"}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {isMine && (
            <>
              <LinkButton href={`/write?edit=${post.id}`} icon={Pencil}>
                수정
              </LinkButton>
              <Button variant="danger" icon={Trash2} onClick={() => setDialog("delete")}>
                삭제
              </Button>
            </>
          )}
          {isOthers && (
            <>
              <Button variant="ghost" icon={Flag} onClick={() => setDialog("report")}>
                신고
              </Button>
              {post.author && (
                <Button variant="ghost" icon={Ban} onClick={() => setDialog("block")}>
                  차단
                </Button>
              )}
            </>
          )}
        </div>
      </article>

      <section aria-labelledby="comments" className="flex flex-col gap-4">
        <h2 id="comments" className="scroll-mt-24 text-display-sm font-normal">
          댓글 {num(post.comments)}
        </h2>
        <form onSubmit={onComment} className="flex flex-col gap-2 rounded-lg border border-line bg-card p-3">
          <label htmlFor="comment-input" className="sr-only">
            댓글 쓰기
          </label>
          <textarea id="comment-input" value={comment} onChange={(e) => setComment(e.target.value)} rows={2} placeholder="댓글을 남겨 주세요" className={cx(inputClass, "h-auto py-2.5")} />
          <div className="flex items-center justify-between gap-3">
            <div className="w-36">
              <Switch label="익명" checked={anonComment} onChange={() => setAnonComment((v) => !v)} />
            </div>
            <Button type="submit" variant="primary" disabled={!comment.trim()}>
              등록
            </Button>
          </div>
        </form>
        {post.commentList.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line-strong px-4 py-8 text-center text-body-sm text-muted">첫 댓글을 남겨 보세요.</p>
        ) : (
          <Card>
            <ul className="divide-y divide-line">
              {post.commentList.map((c) => (
                <li key={c.id} className="flex gap-3 px-4 py-3">
                  <Avatar user={c.author} size={32} />
                  <div className="min-w-0">
                    <p className="flex flex-wrap gap-1.5 text-caption text-muted">
                      <AuthorLink user={c.author} myUid={app.me?.uid} />
                      <span>{timeAgo(c.createdAt)}</span>
                      {c.mine && <span className="text-primary-text">내 댓글</span>}
                    </p>
                    <p className="mt-0.5 text-body-sm break-words text-body">{c.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <Modal
        open={dialog !== null}
        onClose={() => setDialog(null)}
        title={dialog === "delete" ? "글을 삭제할까요?" : dialog === "report" ? "글 신고하기" : "작성자를 차단할까요?"}
        footer={
          <>
            <Button onClick={() => setDialog(null)}>취소</Button>
            <Button variant="primary" onClick={confirm}>
              {dialog === "delete" ? "삭제" : dialog === "report" ? "신고" : "차단"}
            </Button>
          </>
        }
      >
        {dialog === "delete" && <p className="text-body-sm text-body">삭제한 글은 되돌릴 수 없어요.</p>}
        {dialog === "block" && <p className="text-body-sm text-body">차단하면 이 사람의 글과 메시지가 보이지 않아요. 마이페이지에서 풀 수 있어요.</p>}
        {dialog === "report" && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-body-sm text-body">신고 이유를 골라 주세요. 신고한 사람은 알려지지 않아요.</legend>
            {REPORT_REASONS.map((r) => (
              <label key={r} className="flex h-10 cursor-pointer items-center gap-2 rounded-md border border-line px-3 text-body-sm has-[:checked]:border-primary">
                <input type="radio" name="report" value={r} data-f="reason" checked={reason === r} onChange={(e) => setReason(e.target.value)} className="accent-primary" />
                {r}
              </label>
            ))}
          </fieldset>
        )}
      </Modal>
    </Screen>
  );
}
