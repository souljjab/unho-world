"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent, type MouseEvent } from "react";
import { Grid2x2, List, PenLine, Search, Star } from "lucide-react";
import { api } from "@/lib/api";
import { BOARD_TABS, boardName } from "@/lib/format";
import { useLoad, useStored } from "@/lib/hooks";
import type { BoardKey } from "@/lib/types";
import { RequireLogin } from "../shell";
import { GalleryCard, PostRow } from "../common";
import { Button, Card, Empty, ErrorState, IconButton, LinkButton, Loading, Screen, ScreenHeader, Tabs, cx, inputClass } from "../ui";

export function BoardScreen() {
  return (
    <RequireLogin what="게시판">
      <Board />
    </RequireLogin>
  );
}

function Board() {
  const router = useRouter();
  const params = useSearchParams();
  const tabParam = params.get("tab") as BoardKey | null;
  const tab: BoardKey = BOARD_TABS.some((t) => t.key === tabParam) ? tabParam! : "all";
  const q = params.get("q") ?? "";
  const [query, setQuery] = useState(q);
  const [page, setPage] = useState(0);
  const [viewPick, setViewPick] = useState<"list" | "gallery" | null>(null);
  const [favs, setFavs] = useStored<BoardKey[]>("unho.favBoards", []);

  const counts = useLoad(() => api.boardCounts(), []);
  const posts = useLoad(() => api.posts(tab, q, page), [tab, q, page]);

  const view = viewPick ?? (tab === "photo" || tab === "video" ? "gallery" : "list");
  const isFav = favs.includes(tab);
  const tabs = [...BOARD_TABS]
    .sort((a, b) => Number(favs.includes(b.key)) - Number(favs.includes(a.key)))
    .map((t) => ({
      key: t.key,
      name: favs.includes(t.key) ? `★ ${t.name}` : t.name,
      count: counts.status === "ready" ? counts.data[t.key] : undefined,
    }));

  function go(next: { tab?: BoardKey; q?: string }) {
    const sp = new URLSearchParams();
    const t = next.tab ?? tab;
    const s = next.q ?? q;
    if (t !== "all") sp.set("tab", t);
    if (s) sp.set("q", s);
    setPage(0);
    setViewPick(null);
    router.replace(`/board${sp.size ? `?${sp}` : ""}`);
  }
  const pickTab = (e: MouseEvent<HTMLButtonElement>) => go({ tab: e.currentTarget.dataset.key as BoardKey });
  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    go({ q: query.trim() });
  };
  const toggleFav = () => setFavs(isFav ? favs.filter((f) => f !== tab) : [...favs, tab]);

  return (
    <Screen label="게시판">
      <ScreenHeader
        title="게시판"
        desc={q ? `'${q}' 검색 결과` : `${boardName(tab)} 게시판`}
        actions={
          <LinkButton href={`/write${tab !== "all" && tab !== "photo" && tab !== "video" ? `?board=${tab}` : ""}`} variant="primary" icon={PenLine}>
            글쓰기
          </LinkButton>
        }
      />

      <Tabs label="게시판 분류" tabs={tabs} value={tab} onPick={pickTab} />

      <div className="flex flex-wrap items-center gap-2">
        <form role="search" onSubmit={onSearch} className="flex min-w-0 flex-1 basis-60 gap-2">
          <label htmlFor="board-search" className="sr-only">
            게시판에서 검색
          </label>
          <input id="board-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="제목, 내용 검색" className={cx(inputClass, "h-10")} />
          <IconButton type="submit" label="검색" icon={Search} className="border border-line-strong bg-card" />
        </form>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            icon={Star}
            onClick={toggleFav}
            aria-pressed={isFav}
            className={cx(isFav && "text-primary-text")}
          >
            {isFav ? "즐겨찾기됨" : "즐겨찾기"}
          </Button>
          <div role="group" aria-label="보기 방식" className="flex rounded-md border border-line bg-card p-0.5">
            <IconButton label="목록으로 보기" icon={List} aria-pressed={view === "list"} onClick={() => setViewPick("list")} className={cx("size-9", view === "list" && "bg-strong")} />
            <IconButton label="갤러리로 보기" icon={Grid2x2} aria-pressed={view === "gallery"} onClick={() => setViewPick("gallery")} className={cx("size-9", view === "gallery" && "bg-strong")} />
          </div>
        </div>
      </div>

      {posts.status === "loading" && page === 0 && <Loading rows={5} />}
      {posts.status === "error" && <ErrorState message={posts.error} onRetry={posts.reload} />}
      {(posts.status === "ready" || (posts.status === "loading" && page > 0)) && (
        <PostResults
          items={posts.status === "ready" ? posts.data.items : []}
          view={view}
          loadingMore={posts.status === "loading"}
          hasMore={posts.status === "ready" && posts.data.hasMore}
          onMore={() => setPage((p) => p + 1)}
          empty={
            q ? (
              <Empty icon={Search} title={`'${q}'에 맞는 글이 없어요`} desc="다른 낱말로 찾아보세요." action={<Button onClick={() => { setQuery(""); go({ q: "" }); }}>검색 지우기</Button>} />
            ) : (
              <Empty title="아직 글이 없어요" desc="이 게시판의 첫 글을 써 보세요." action={<LinkButton href="/write" variant="primary">글쓰기</LinkButton>} />
            )
          }
        />
      )}
    </Screen>
  );
}

function PostResults({
  items,
  view,
  hasMore,
  loadingMore,
  onMore,
  empty,
}: {
  items: import("@/lib/types").PostSummary[];
  view: "list" | "gallery";
  hasMore: boolean;
  loadingMore: boolean;
  onMore: () => void;
  empty: React.ReactNode;
}) {
  if (loadingMore && items.length === 0) return <Loading rows={5} />;
  if (items.length === 0) return <>{empty}</>;
  return (
    <div className="flex flex-col gap-4">
      {view === "list" ? (
        <Card>
          <ul>{items.map((p) => <PostRow key={p.id} post={p} />)}</ul>
        </Card>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">{items.map((p) => <GalleryCard key={p.id} post={p} />)}</ul>
      )}
      {hasMore && (
        <Button className="self-center" onClick={onMore}>
          더 보기
        </Button>
      )}
    </div>
  );
}
