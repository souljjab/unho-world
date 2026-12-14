"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { use, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { browser } from "react-dom";
import {
  Bell,
  BookOpenText,
  CalendarDays,
  Coins,
  Home,
  Hourglass,
  LayoutList,
  LogIn,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessagesSquare,
  Palette,
  Search,
  Send,
  Settings,
  Tent,
  User,
} from "lucide-react";
import { AppStateProvider, useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { affiliation, timeAgo } from "@/lib/format";
import { useLoad } from "@/lib/hooks";
import { Avatar, IconButton, LinkButton, Loaded, Modal, Toast, cx, inputClass } from "./ui";
import { MusicModal, SettingsPanel, ShareModal } from "./modals";

export const NAV = [
  { href: "/", name: "홈", icon: Home },
  { href: "/board", name: "게시판", icon: LayoutList },
  { href: "/notifications", name: "알림", icon: Bell },
  { href: "/messages", name: "메시지", icon: Mail },
  { href: "/me", name: "마이페이지", icon: User },
  { href: "/timetable", name: "시간표", icon: CalendarDays },
];
export const FEATURES = [
  { href: "/points", name: "운호 포인트", icon: Coins, tint: "yellow" as const },
  { href: "/notes", name: "선배들의 비밀 노트", icon: BookOpenText, tint: "violet" as const },
  { href: "/petitions", name: "학생 청원", icon: Megaphone, tint: "pink" as const },
  { href: "/azit", name: "아지트", icon: Tent, tint: "mint" as const },
  { href: "/timecapsule", name: "타임캡슐", icon: Hourglass, tint: "sky" as const },
];

/** 레이아웃: 브라우저에서만 그립니다(로그인·테마가 이 기기에 저장되어 있어서). */
export function AppShell({ children }: { children: ReactNode }) {
  use(browser("로그인 상태와 테마는 이 기기(localStorage)에 저장됩니다."));
  return (
    <AppStateProvider>
      <ShellBody>{children}</ShellBody>
    </AppStateProvider>
  );
}

/** 브라우저에서 그리기 전 첫 화면 */
export function ShellFallback() {
  return (
    <div className="min-h-dvh">
      <div className="h-16 border-b border-line bg-canvas" />
      <div role="status" className="mx-auto max-w-content px-4 py-10 text-body-sm text-muted">
        운호월드를 여는 중…
      </div>
    </div>
  );
}

function ShellBody({ children }: { children: ReactNode }) {
  const app = useApp();
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2">
        본문으로 건너뛰기
      </a>
      <Header />
      <div className="mx-auto grid w-full max-w-content flex-1 grid-cols-1 gap-8 px-4 py-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <main id="main" className="min-w-0">
          {children}
        </main>
        <aside aria-label="실시간 대화방" className="hidden lg:block">
          <div className="sticky top-24">
            <ChatPanel />
          </div>
        </aside>
      </div>
      <Footer />
      <Drawer />
      <Modal open={app.chatOpen} onClose={() => app.setChatOpen(false)} title="실시간 대화방" side>
        <ChatPanel bare />
      </Modal>
      <SettingsPanel />
      <ShareModal />
      <MusicModal />
      <Toast text={app.toast} />
    </div>
  );
}

/* ───────── 헤더 ───────── */

function Header() {
  const app = useApp();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const unread = useLoad(() => (app.loggedIn ? api.unreadCounts() : Promise.resolve({ messages: 0, notifications: 0 })), [app.loggedIn]);
  const counts = unread.status === "ready" ? unread.data : { messages: 0, notifications: 0 };

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `/board?q=${encodeURIComponent(term)}` : "/board");
    setSearchOpen(false);
  }
  const onSearchChange = (e: ChangeEvent<HTMLInputElement>) => setQ(e.target.value);

  const searchForm = (
    <form role="search" onSubmit={onSearch} className="flex w-full min-w-0 items-center gap-2">
      <label htmlFor="global-search" className="sr-only">
        운호월드 검색
      </label>
      <input
        id="global-search"
        type="search"
        value={q}
        onChange={onSearchChange}
        placeholder="글, 게시판 검색"
        className={cx(inputClass, "h-10")}
      />
      <IconButton type="submit" label="검색" icon={Search} className="border border-line-strong bg-card" />
    </form>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <div className="mx-auto flex h-16 max-w-content items-center gap-2 px-4">
        <IconButton label="전체 메뉴" icon={Menu} onClick={() => app.setDrawerOpen(true)} className="-ml-2" />
        <Link href="/" className="shrink-0 text-display-sm font-normal text-brand" aria-label="운호월드 홈">
          운호월드
        </Link>
        <div className="mx-4 hidden max-w-md flex-1 md:block">{searchForm}</div>
        <div className="ml-auto flex items-center gap-0.5">
          <IconButton label="검색 열기" icon={Search} className="md:hidden" onClick={() => setSearchOpen((v) => !v)} aria-expanded={searchOpen} />
          {app.loggedIn ? (
            <>
              <Link href="/messages" aria-label={`메시지${counts.messages ? `, 읽지 않은 메시지 ${counts.messages}개` : ""}`} className="relative inline-flex size-10 items-center justify-center rounded-md hover:bg-strong">
                <Mail aria-hidden size={20} />
                {counts.messages > 0 && <Dot n={counts.messages} />}
              </Link>
              <Link href="/notifications" aria-label={`알림${counts.notifications ? `, 새 알림 ${counts.notifications}개` : ""}`} className="relative inline-flex size-10 items-center justify-center rounded-md hover:bg-strong">
                <Bell aria-hidden size={20} />
                {counts.notifications > 0 && <Dot n={counts.notifications} />}
              </Link>
              <Link href="/me" aria-label="마이페이지" className="ml-1 inline-flex rounded-full">
                <Avatar user={app.me} size={34} />
              </Link>
            </>
          ) : (
            <LinkButton href="/login" variant="primary" size="sm" className="ml-1">
              로그인
            </LinkButton>
          )}
        </div>
      </div>
      {searchOpen && <div className="border-t border-line px-4 py-2 md:hidden">{searchForm}</div>}
    </header>
  );
}

function Dot({ n }: { n: number }) {
  return (
    <span aria-hidden className="absolute top-0.5 right-0.5 min-w-[18px] rounded-full bg-primary px-1 text-center text-[11px] leading-[18px] font-semibold text-on-primary">
      {n > 99 ? "99+" : n}
    </span>
  );
}

/* ───────── 전체 메뉴(서랍) ───────── */

function Drawer() {
  const app = useApp();
  const path = usePathname();
  const close = () => app.setDrawerOpen(false);
  const item = (href: string, name: string, Icon: typeof Home) => {
    const on = href === "/" ? path === "/" : path.startsWith(href);
    return (
      <li key={href}>
        <Link
          href={href}
          onClick={close}
          aria-current={on ? "page" : undefined}
          className={cx("flex h-11 items-center gap-3 rounded-md px-3 text-body-md", on ? "bg-strong font-medium text-ink" : "text-body hover:bg-canvas-soft hover:text-ink")}
        >
          <Icon aria-hidden size={18} />
          {name}
        </Link>
      </li>
    );
  };
  return (
    <Modal open={app.drawerOpen} onClose={close} title="전체 메뉴" side>
      <nav aria-label="전체 메뉴" className="flex flex-col gap-5">
        {app.me ? (
          <div className="flex items-center gap-3 rounded-lg border border-line bg-canvas-soft p-3">
            <Avatar user={app.me} size={44} />
            <div className="min-w-0">
              <p className="truncate text-title-sm font-semibold">{app.me.nickname}</p>
              <p className="text-caption text-muted">{affiliation(app.me)}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-line bg-canvas-soft p-4">
            <p className="text-body-sm text-body">운호고 학생·선생님·졸업생만 들어올 수 있어요.</p>
            <LinkButton href="/login" variant="primary" className="mt-3 w-full" icon={LogIn}>
              로그인 · 회원가입
            </LinkButton>
          </div>
        )}
        <ul className="flex flex-col gap-0.5">{NAV.map((n) => item(n.href, n.name, n.icon))}</ul>
        <div>
          <p className="mb-1 px-3 text-label font-semibold text-muted">운호 기능</p>
          <ul className="flex flex-col gap-0.5">{FEATURES.map((n) => item(n.href, n.name, n.icon))}</ul>
        </div>
        <ul className="flex flex-col gap-0.5 border-t border-line pt-4">
          <li className="lg:hidden">
            <button type="button" onClick={() => { close(); app.setChatOpen(true); }} className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-body-md text-body hover:bg-canvas-soft hover:text-ink">
              <MessagesSquare aria-hidden size={18} />
              실시간 대화방
            </button>
          </li>
          <li>
            <button type="button" onClick={() => app.openSettings("theme")} className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-body-md text-body hover:bg-canvas-soft hover:text-ink">
              <Palette aria-hidden size={18} />
              설정 › 테마
            </button>
          </li>
          {app.loggedIn && (
            <>
              <li>
                <button type="button" onClick={() => app.openSettings("background")} className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-body-md text-body hover:bg-canvas-soft hover:text-ink">
                  <Settings aria-hidden size={18} />
                  설정
                </button>
              </li>
              <li>
                <button type="button" onClick={() => { app.logout(); close(); }} className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-body-md text-body hover:bg-canvas-soft hover:text-ink">
                  <LogOut aria-hidden size={18} />
                  로그아웃
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>
    </Modal>
  );
}

/* ───────── 실시간 대화방 + 인기 검색어 ───────── */

function ChatPanel({ bare = false }: { bare?: boolean }) {
  const app = useApp();
  const room = useLoad(() => api.chatRoom(), []);
  const [text, setText] = useState("");

  function onSend(e: FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t || !app.me || room.status !== "ready") return;
    const me = app.me;
    room.setData((r) => ({ ...r, messages: [...r.messages, { id: `local-${r.messages.length}`, author: me, text: t, createdAt: new Date().toISOString() }] }));
    setText("");
  }

  return (
    <div className={cx("flex flex-col gap-4", !bare && "")}>
      <section className={cx(!bare && "rounded-lg border border-line bg-card")} aria-labelledby="chat-title">
        <div className={cx("flex items-center justify-between gap-2", !bare && "border-b border-line px-4 py-3")}>
          <h2 id="chat-title" className={cx("text-title-sm font-semibold", bare && "sr-only")}>
            실시간 대화방
          </h2>
          {room.status === "ready" && typeof room.data.online === "number" && (
            <span className="inline-flex items-center gap-1.5 text-caption text-body">
              <span aria-hidden className="size-2 rounded-full bg-success" />
              지금 {room.data.online.toLocaleString("ko-KR")}명 접속 중
            </span>
          )}
        </div>
        <div className={cx(!bare && "px-4 py-3")}>
          <Loaded load={room} rows={3}>
            {(r) =>
              r.messages.length === 0 ? (
                <p className="py-6 text-center text-body-sm text-muted">아직 대화가 없어요. 첫 인사를 남겨 보세요.</p>
              ) : (
                <ol className="flex max-h-80 flex-col gap-3 overflow-y-auto" aria-live="polite">
                  {r.messages.map((m) => (
                    <li key={m.id} className="flex gap-2">
                      <Avatar user={m.author} size={28} />
                      <div className="min-w-0">
                        <p className="text-caption text-muted">
                          <span className="font-semibold text-ink">{m.author.nickname}</span> · {timeAgo(m.createdAt)}
                        </p>
                        <p className="text-body-sm break-words text-body">{m.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )
            }
          </Loaded>
        </div>
        <form onSubmit={onSend} className={cx("flex gap-2", !bare && "border-t border-line px-4 py-3", bare && "mt-3")}>
          <label htmlFor={bare ? "chat-input-sheet" : "chat-input"} className="sr-only">
            대화방에 보낼 말
          </label>
          <input
            id={bare ? "chat-input-sheet" : "chat-input"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={app.loggedOut}
            placeholder={app.loggedIn ? "한마디 남기기" : "로그인하면 대화할 수 있어요"}
            className={cx(inputClass, "h-10 text-body-sm")}
          />
          <IconButton type="submit" label="보내기" icon={Send} disabled={app.loggedOut} className="border border-line-strong bg-card disabled:opacity-50" />
        </form>
      </section>

      <section className={cx(!bare && "rounded-lg border border-line bg-card p-4")} aria-labelledby="trend-title">
        <h2 id="trend-title" className="mb-2 text-title-sm font-semibold">
          인기 검색어
        </h2>
        <Loaded load={room} rows={2}>
          {(r) =>
            r.trending.length === 0 ? (
              <p className="text-body-sm text-muted">아직 집계된 검색어가 없어요.</p>
            ) : (
              <ol className="flex flex-col">
                {r.trending.map((t, i) => (
                  <li key={t}>
                    <Link href={`/board?q=${encodeURIComponent(t)}`} onClick={() => app.setChatOpen(false)} className="flex h-9 items-center gap-3 rounded-sm px-1 text-body-sm text-body hover:bg-canvas-soft hover:text-ink">
                      <span className={cx("w-4 text-right font-mono text-code", i < 3 ? "text-primary-text" : "text-muted")}>{i + 1}</span>
                      {t}
                    </Link>
                  </li>
                ))}
              </ol>
            )
          }
        </Loaded>
      </section>
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-content flex-col gap-1 px-4 py-8 text-body-sm text-muted sm:flex-row sm:justify-between">
        <p>운호월드 · 운호고등학교 재학생·선생님·졸업생 커뮤니티</p>
        <p>실명과 학번은 화면에 보이지 않아요.</p>
      </div>
    </footer>
  );
}

/* ───────── 로그인 안내 ───────── */

export function RequireLogin({ children, what }: { children: ReactNode; what: string }) {
  const app = useApp();
  if (app.loggedIn) return <>{children}</>;
  return <LoginPrompt what={what} />;
}

export function LoginPrompt({ what }: { what: string }) {
  return (
    <section data-screen-label="로그인 안내" className="rounded-lg border border-line bg-card px-6 py-12 text-center">
      <p className="text-label font-semibold text-muted">운호 사람만 볼 수 있어요</p>
      <h1 className="mt-2 text-display-md font-normal">{what}은(는) 로그인 후에 볼 수 있어요</h1>
      <p className="mx-auto mt-2 max-w-md text-body-sm text-body">
        운호월드는 운호고등학교 재학생·선생님·졸업생만 가입할 수 있어요. 학생증이나 학교 비밀코드로 인증해 주세요.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <LinkButton href="/login?tab=signup" variant="primary">
          회원가입
        </LinkButton>
        <LinkButton href="/login">로그인</LinkButton>
      </div>
    </section>
  );
}

