"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { type MouseEvent } from "react";
import {
  Bell,
  CheckCheck,
  Coins,
  Heart,
  ImagePlus,
  Lock,
  Mail,
  Megaphone,
  MessageCircle,
  NotebookPen,
  Settings,
  Star,
  UserPlus,
} from "lucide-react";
import { useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { affiliation, timeAgo } from "@/lib/format";
import { useLoad } from "@/lib/hooks";
import type { GuestbookEntry, NotificationKind } from "@/lib/types";
import { RequireLogin } from "../shell";
import { Guestbook, MusicList, PostRow, ProfileHero } from "../common";
import { Avatar, Button, Card, Empty, Intimacy, LinkButton, Loaded, LockedNotice, Screen, ScreenHeader, SectionTitle, cx, tintBg } from "../ui";

/* ───────── 5. 알림 ───────── */

const KIND: Record<NotificationKind, { icon: typeof Bell; tint: keyof typeof tintBg; name: string }> = {
  heart: { icon: Heart, tint: "pink", name: "하트" },
  comment: { icon: MessageCircle, tint: "sky", name: "댓글" },
  friend: { icon: UserPlus, tint: "mint", name: "친구 신청" },
  guestbook: { icon: NotebookPen, tint: "violet", name: "방명록" },
  message: { icon: Mail, tint: "sky", name: "메시지" },
  petition: { icon: Megaphone, tint: "orange", name: "청원" },
  point: { icon: Coins, tint: "yellow", name: "포인트" },
  notice: { icon: Bell, tint: "orange", name: "공지" },
};

export function NotificationsScreen() {
  return (
    <RequireLogin what="알림">
      <Notifications />
    </RequireLogin>
  );
}

function Notifications() {
  const router = useRouter();
  const list = useLoad(() => api.notifications(), []);
  const openItem = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id;
    const href = e.currentTarget.dataset.href!;
    if (list.status === "ready") list.setData((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)));
    router.push(href);
  };
  const readAll = () => list.status === "ready" && list.setData((l) => l.map((n) => ({ ...n, read: true })));
  const hasUnread = list.status === "ready" && list.data.some((n) => !n.read);

  return (
    <Screen label="알림">
      <ScreenHeader title="알림" actions={<Button icon={CheckCheck} onClick={readAll} disabled={!hasUnread}>모두 읽음</Button>} />
      <Loaded load={list} rows={6}>
        {(items) =>
          items.length === 0 ? (
            <Empty icon={Bell} title="새 알림이 없어요" desc="하트, 댓글, 친구 신청이 오면 여기에 모여요." />
          ) : (
            <Card>
              <ul className="divide-y divide-line">
                {items.map((n) => {
                  const k = KIND[n.kind];
                  return (
                    <li key={n.id}>
                      <button type="button" data-id={n.id} data-href={n.href} onClick={openItem} className={cx("flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-canvas-soft", !n.read && "bg-canvas-soft")}>
                        <span aria-hidden className={cx("grid size-9 shrink-0 place-items-center rounded-full", tintBg[k.tint])}>
                          <k.icon size={17} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="sr-only">{k.name} 알림. </span>
                          <span className={cx("block text-body-sm break-words", n.read ? "text-body" : "font-medium text-ink")}>{n.text}</span>
                          <span className="text-caption text-muted">{timeAgo(n.createdAt)}</span>
                        </span>
                        {!n.read && (
                          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
                            <span className="sr-only">읽지 않음</span>
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )
        }
      </Loaded>
    </Screen>
  );
}

/* ───────── 6. 마이페이지 ───────── */

export function MyPageScreen() {
  return (
    <RequireLogin what="마이페이지">
      <MyPage />
    </RequireLogin>
  );
}

function MyPage() {
  const app = useApp();
  const me = app.me!;
  const page = useLoad(() => api.myPage(), []);

  const respond = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id;
    const accept = e.currentTarget.dataset.accept === "1";
    if (page.status !== "ready") return;
    const req = page.data.requests.find((r) => r.id === id);
    page.setData((d) => ({
      ...d,
      requests: d.requests.filter((r) => r.id !== id),
      friends: accept && req ? [...d.friends, { ...req.from, intimacy: 1, close: false }] : d.friends,
    }));
    app.showToast(accept ? "친구가 되었어요." : "신청을 거절했어요.");
  };
  const toggleClose = (e: MouseEvent<HTMLButtonElement>) => {
    const uid = e.currentTarget.dataset.uid;
    if (page.status === "ready") page.setData((d) => ({ ...d, friends: d.friends.map((f) => (f.uid === uid ? { ...f, close: !f.close } : f)) }));
  };
  const writeGuestbook = (text: string, secret: boolean) =>
    page.status === "ready" &&
    page.setData((d) => ({ ...d, guestbook: [{ id: `lg${d.guestbook.length}`, author: me, text, secret, createdAt: new Date().toISOString(), canRead: true }, ...d.guestbook] }));
  const replyGuestbook = (id: string, text: string) =>
    page.status === "ready" &&
    page.setData((d) => ({ ...d, guestbook: d.guestbook.map((g) => (g.id === id ? { ...g, reply: { text, createdAt: new Date().toISOString() } } : g)) }));

  return (
    <Screen label="마이페이지">
      <ProfileHero
        user={me}
        background={me.background}
        stats={page.status === "ready" ? page.data.me.stats : undefined}
        actions={
          <>
            <Button size="sm" icon={ImagePlus} onClick={() => app.openSettings("background")}>
              배경 바꾸기
            </Button>
            <Button size="sm" icon={Settings} onClick={() => app.openSettings("visibility")}>
              설정
            </Button>
          </>
        }
      />
      <MusicList music={me.music} slots={me.bgmSlots} onEdit={(m) => app.openMusic(m)} onAdd={() => app.openMusic()} />

      <Loaded load={page} rows={4}>
        {(d) => (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section aria-labelledby="friends-title">
              <SectionTitle>
                <span id="friends-title">친구 {d.friends.length}</span>
              </SectionTitle>
              {d.friends.length === 0 ? (
                <Empty title="아직 친구가 없어요" desc="게시판에서 마음 맞는 사람에게 친구 신청을 보내 보세요." />
              ) : (
                <Card>
                  <ul className="divide-y divide-line">
                    {d.friends.map((f) => (
                      <li key={f.uid} className="flex items-center gap-3 px-4 py-2.5">
                        <Avatar user={f} size={36} />
                        <Link href={`/u/${f.uid}`} data-uid={f.uid} className="min-w-0 flex-1">
                          <span className="block truncate text-body-sm font-medium text-ink hover:underline">{f.nickname}</span>
                          <span className="flex items-center gap-2 text-caption text-muted">
                            {affiliation(f)} <Intimacy level={f.intimacy} />
                          </span>
                        </Link>
                        <button
                          type="button"
                          data-uid={f.uid}
                          onClick={toggleClose}
                          aria-pressed={f.close}
                          aria-label={`${f.nickname} 친한 친구${f.close ? " 해제" : "로 지정"}`}
                          className={cx("rounded-md p-2", f.close ? "text-primary-text" : "text-muted hover:text-ink")}
                        >
                          <Star aria-hidden size={18} fill={f.close ? "currentColor" : "none"} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </section>

            <section aria-labelledby="requests">
              <SectionTitle>
                <span id="requests" className="scroll-mt-24">
                  받은 친구 신청 {d.requests.length}
                </span>
              </SectionTitle>
              {d.requests.length === 0 ? (
                <Empty icon={UserPlus} title="받은 친구 신청이 없어요" />
              ) : (
                <Card>
                  <ul className="divide-y divide-line">
                    {d.requests.map((r) => (
                      <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                        <Avatar user={r.from} size={36} />
                        <div className="min-w-0 flex-1">
                          <Link href={`/u/${r.from.uid}`} className="block truncate text-body-sm font-medium text-ink hover:underline">
                            {r.from.nickname}
                          </Link>
                          <span className="text-caption text-muted">
                            {affiliation(r.from)} · {timeAgo(r.createdAt)}
                          </span>
                        </div>
                        <div className="flex gap-1.5">
                          <Button size="sm" data-id={r.id} data-accept="0" onClick={respond}>
                            거절
                          </Button>
                          <Button size="sm" variant="primary" data-id={r.id} data-accept="1" onClick={respond}>
                            수락
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </section>
          </div>
        )}
      </Loaded>

      <Loaded load={page} rows={3}>
        {(d) => <Guestbook entries={d.guestbook} canWrite isOwner myUid={me.uid} onWrite={writeGuestbook} onReply={replyGuestbook} />}
      </Loaded>
    </Screen>
  );
}

/* ───────── 7. 친구 프로필 ───────── */

export function FriendProfileScreen() {
  return (
    <RequireLogin what="친구 프로필">
      <FriendProfile />
    </RequireLogin>
  );
}

function FriendProfile() {
  const app = useApp();
  const { uid } = useParams<{ uid: string }>();
  const profile = useLoad(() => api.friendProfile(uid), [uid]);

  const sendRequest = () => {
    if (profile.status === "ready") profile.setData((p) => (p ? { ...p, requested: true } : p));
    app.showToast("친구 신청을 보냈어요.");
  };
  const writeGuestbook = (text: string, secret: boolean) => {
    const me = app.me!;
    const entry: GuestbookEntry = { id: `lfg${Date.now()}`, author: me, text, secret, createdAt: new Date().toISOString(), canRead: true };
    if (profile.status === "ready") profile.setData((p) => (p ? { ...p, guestbook: [entry, ...p.guestbook] } : p));
  };

  return (
    <Loaded load={profile} rows={5}>
      {(p) => {
        if (!p) return <Empty title="사용자를 찾을 수 없어요" action={<LinkButton href="/">홈으로</LinkButton>} />;
        const isFriend = p.isFriend;
        const notFriend = !p.isFriend;
        const canRequest = notFriend && !p.requested;
        const requested = notFriend && p.requested;
        return (
          <Screen label="친구 프로필">
            <ProfileHero
              user={p}
              background={p.background}
              stats={p.isPrivate ? undefined : p.stats}
              extra={
                isFriend && p.intimacy ? (
                  <span className="ml-2 inline-flex items-center gap-1.5 align-middle">
                    · 친밀도 <Intimacy level={p.intimacy} />
                  </span>
                ) : null
              }
              actions={
                <>
                  {isFriend && (
                    <LinkButton href={`/messages?to=${p.uid}`} variant="primary" size="sm" icon={Mail}>
                      메시지 보내기
                    </LinkButton>
                  )}
                  {canRequest && (
                    <Button variant="primary" size="sm" icon={UserPlus} onClick={sendRequest}>
                      친구 신청
                    </Button>
                  )}
                  {requested && (
                    <Button size="sm" disabled>
                      신청 보냄
                    </Button>
                  )}
                </>
              }
            />
            {p.isPrivate ? (
              <LockedNotice title="비공개 미니홈피예요" desc="친구가 되면 게시글, 음악, 방명록을 볼 수 있어요." />
            ) : (
              <>
                <section aria-labelledby="recent-title">
                  <SectionTitle>
                    <span id="recent-title">최근 게시글</span>
                  </SectionTitle>
                  {p.recentPosts.length === 0 ? (
                    <Empty title="아직 올린 글이 없어요" />
                  ) : (
                    <Card>
                      <ul>{p.recentPosts.map((x) => <PostRow key={x.id} post={x} />)}</ul>
                    </Card>
                  )}
                </section>
                <MusicList music={p.music} />
                <Guestbook entries={p.guestbook} canWrite={isFriend} isOwner={false} myUid={app.me?.uid} onWrite={writeGuestbook} />
                {notFriend && (
                  <p className="flex items-center gap-2 text-body-sm text-muted">
                    <Lock aria-hidden size={14} />
                    친구만 방명록을 남길 수 있어요.
                  </p>
                )}
              </>
            )}
          </Screen>
        );
      }}
    </Loaded>
  );
}
