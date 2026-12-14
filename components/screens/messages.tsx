"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent, type MouseEvent } from "react";
import { ArrowLeft, Ban, Flag, Lock, Mail, Send } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { affiliation, authorName, timeAgo } from "@/lib/format";
import { useLoad } from "@/lib/hooks";
import type { Conversation } from "@/lib/types";
import { RequireLogin } from "../shell";
import { AbuseNotice, Avatar, Button, Card, Empty, IconButton, LinkButton, Loaded, Modal, PhotoBox, Screen, ScreenHeader, cx, inputClass } from "../ui";

export function MessagesScreen() {
  return (
    <RequireLogin what="메시지">
      <Messages />
    </RequireLogin>
  );
}

function Messages() {
  const router = useRouter();
  const params = useSearchParams();
  const convs = useLoad(() => api.conversations(), []);
  const to = params.get("to");
  const fromTo = convs.status === "ready" && to ? convs.data.find((c) => c.with.uid === to)?.id : undefined;
  const selected = params.get("c") ?? fromTo ?? null;

  const openConv = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id!;
    if (convs.status === "ready") convs.setData((l) => l.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
    router.replace(`/messages?c=${id}`);
  };
  const updateConv = (id: string, fn: (c: Conversation) => Conversation) =>
    convs.status === "ready" && convs.setData((l) => l.map((c) => (c.id === id ? fn(c) : c)));

  return (
    <Screen label="메시지">
      <ScreenHeader title="메시지" />
      <Loaded load={convs} rows={4}>
        {(list) => {
          if (list.length === 0) return <Empty icon={Mail} title="아직 주고받은 메시지가 없어요" desc="친구 프로필에서 '메시지 보내기'를 눌러 대화를 시작해 보세요." />;
          const current = list.find((c) => c.id === selected) ?? null;
          return (
            <Card className="grid grid-cols-1 min-h-[520px] overflow-hidden md:grid-cols-[260px_minmax(0,1fr)]">
              <ul aria-label="대화 목록" className={cx("divide-y divide-line border-line md:border-r", current && "hidden md:block")}>
                {list.map((c) => (
                  <li key={c.id}>
                    <button type="button" data-id={c.id} onClick={openConv} aria-current={c.id === current?.id ? "true" : undefined} className={cx("flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-canvas-soft", c.id === current?.id && "bg-canvas-soft")}>
                      <Avatar user={c.with} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-body-sm font-semibold text-ink">{c.with.nickname}</span>
                          <span className="shrink-0 text-caption text-muted">{timeAgo(c.updatedAt)}</span>
                        </span>
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-caption text-body">{c.blocked ? "차단한 사용자" : c.lastText}</span>
                          {c.unread > 0 && <span className="rounded-full bg-primary px-1.5 text-[11px] leading-[18px] font-semibold text-on-primary">{c.unread}<span className="sr-only">개 읽지 않음</span></span>}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {current ? (
                <ChatWindow key={current.id} conv={current} onBack={() => router.replace("/messages")} onChange={(fn) => updateConv(current.id, fn)} />
              ) : (
                <div className="hidden place-items-center p-6 text-center text-body-sm text-muted md:grid">왼쪽에서 대화를 골라 주세요.</div>
              )}
            </Card>
          );
        }}
      </Loaded>
    </Screen>
  );
}

function ChatWindow({ conv, onBack, onChange }: { conv: Conversation; onBack: () => void; onChange: (fn: (c: Conversation) => Conversation) => void }) {
  const app = useApp();
  const msgs = useLoad(() => api.messages(conv.id), [conv.id]);
  const [text, setText] = useState("");
  const [dialog, setDialog] = useState<"report" | "block" | null>(null);

  const isFriend = conv.isFriend && !conv.blocked;
  const notFriend = !conv.isFriend && !conv.blocked;
  const isBlocked = conv.blocked;

  function send(e: FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t || !isFriend || msgs.status !== "ready") return;
    msgs.setData((l) => [...l, { id: `lm${l.length}`, mine: true, kind: "text", text: t, createdAt: new Date().toISOString() }]);
    onChange((c) => ({ ...c, lastText: t, updatedAt: new Date().toISOString() }));
    setText("");
  }
  function confirm() {
    if (dialog === "block") {
      onChange((c) => ({ ...c, blocked: true }));
      app.showToast("차단했어요.");
    } else app.showToast("신고했어요. 운영진이 확인할게요.");
    setDialog(null);
  }

  return (
    <section aria-label={`${conv.with.nickname}님과의 대화`} className="flex min-h-[520px] min-w-0 flex-col">
      <header className="flex items-center gap-2 border-b border-line px-2 py-2 sm:px-4">
        <IconButton label="대화 목록으로" icon={ArrowLeft} onClick={onBack} className="md:hidden" />
        <Avatar user={conv.with} size={32} />
        <div className="min-w-0 flex-1">
          <Link href={`/u/${conv.with.uid}`} className="block truncate text-body-sm font-semibold text-ink hover:underline">
            {conv.with.nickname}
          </Link>
          <p className="text-caption text-muted">{affiliation(conv.with)}</p>
        </div>
        <IconButton label="신고" icon={Flag} onClick={() => setDialog("report")} />
        <IconButton label="차단" icon={Ban} onClick={() => setDialog("block")} disabled={isBlocked} />
      </header>

      <div className="flex-1 overflow-y-auto bg-canvas-soft px-3 py-4 sm:px-4">
        <Loaded load={msgs} rows={3}>
          {(list) =>
            list.length === 0 ? (
              <p className="py-10 text-center text-body-sm text-muted">첫 메시지를 보내 보세요.</p>
            ) : (
              <ol className="flex flex-col gap-2" aria-live="polite">
                {list.map((m) => (
                  <li key={m.id} className={cx("flex max-w-[85%] flex-col gap-0.5", m.mine ? "items-end self-end" : "items-start self-start")}>
                    {m.kind === "text" ? (
                      <p className={cx("rounded-lg px-3 py-2 text-body-sm break-words", m.mine ? "bg-primary text-on-primary" : "border border-line bg-card text-ink")}>{m.text}</p>
                    ) : (
                      <Link href={`/board/${m.post.id}`} data-id={m.post.id} className="flex w-60 max-w-full flex-col overflow-hidden rounded-lg border border-line bg-card hover:border-line-strong">
                        {m.post.hasPhoto && <PhotoBox src={m.post.thumbSrc} alt={m.post.title} tint={m.post.thumbTint} className="aspect-video rounded-none border-0 border-b" />}
                        <span className="px-3 py-2">
                          <span className="text-label font-semibold text-muted">공유한 게시물</span>
                          <span className="block truncate text-body-sm font-medium text-ink">{m.post.title}</span>
                          <span className="text-caption text-muted">{authorName(m.post.author)}</span>
                        </span>
                      </Link>
                    )}
                    <span className="text-[11px] text-muted">{timeAgo(m.createdAt)}</span>
                  </li>
                ))}
              </ol>
            )
          }
        </Loaded>
      </div>

      <div className="flex flex-col gap-2 border-t border-line p-3">
        {notFriend && (
          <p className="flex flex-wrap items-center gap-2 rounded-md bg-canvas-soft px-3 py-2 text-body-sm text-body">
            <Lock aria-hidden size={14} />
            친구가 아니면 메시지를 보낼 수 없어요.
            <LinkButton href={`/u/${conv.with.uid}`} size="sm" className="ml-auto">
              프로필 보기
            </LinkButton>
          </p>
        )}
        {isBlocked && (
          <p className="flex flex-wrap items-center gap-2 rounded-md bg-canvas-soft px-3 py-2 text-body-sm text-body">
            <Ban aria-hidden size={14} />
            차단한 사용자예요.
            <Button size="sm" className="ml-auto" onClick={() => onChange((c) => ({ ...c, blocked: false }))}>
              차단 해제
            </Button>
          </p>
        )}
        <form onSubmit={send} className="flex gap-2">
          <label htmlFor="dm-input" className="sr-only">
            메시지
          </label>
          <input id="dm-input" value={text} onChange={(e) => setText(e.target.value)} disabled={!isFriend} placeholder={isFriend ? "메시지 보내기" : "보낼 수 없어요"} className={cx(inputClass, "h-10")} />
          <Button type="submit" variant="primary" icon={Send} disabled={!isFriend || !text.trim()}>
            <span className="sr-only sm:not-sr-only">보내기</span>
          </Button>
        </form>
        <AbuseNotice />
      </div>

      <Modal
        open={dialog !== null}
        onClose={() => setDialog(null)}
        title={dialog === "block" ? `${conv.with.nickname}님을 차단할까요?` : "대화 신고하기"}
        footer={
          <>
            <Button onClick={() => setDialog(null)}>취소</Button>
            <Button variant="primary" onClick={confirm}>
              {dialog === "block" ? "차단" : "신고"}
            </Button>
          </>
        }
      >
        <p className="text-body-sm text-body">
          {dialog === "block" ? "차단하면 서로 메시지를 보낼 수 없어요." : "최근 대화 내용이 운영진에게 전달돼요. 신고한 사람은 알려지지 않아요."}
        </p>
      </Modal>
    </section>
  );
}
