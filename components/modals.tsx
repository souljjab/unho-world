"use client";

import { useState, type ChangeEvent, type MouseEvent } from "react";
import { Check, Copy, ImagePlus, Link2, Send, Star, Trash2 } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { EMOJIS } from "@/lib/mock-data";
import { parseMusicUrl } from "@/lib/format";
import { useLoad } from "@/lib/hooks";
import type { MusicProvider, Visibility } from "@/lib/types";
import { Avatar, Button, Empty, Field, Loaded, Modal, Segmented, Select, cx, tintBg } from "./ui";

/* ───────── 설정 패널 ───────── */

const SECTIONS = [
  { key: "theme", name: "테마" },
  { key: "background", name: "미니홈피 배경" },
  { key: "emoji", name: "나만의 이모티콘" },
  { key: "close", name: "친한 친구" },
  { key: "visibility", name: "프로필 공개 범위" },
] as const;

export function SettingsPanel() {
  const app = useApp();
  const s = app.settings;
  // 로그인 전에는 테마만 바꿀 수 있습니다.
  const sections = app.loggedIn ? SECTIONS : SECTIONS.filter((x) => x.key === "theme");
  return (
    <Modal open={s.open} onClose={app.closeSettings} title="설정" side>
      <div data-screen-label="설정 패널" className="flex flex-col gap-5">
        <nav aria-label="설정 항목" className="flex flex-wrap gap-1">
          {sections.map((x) => (
            <button
              key={x.key}
              type="button"
              aria-current={s.section === x.key ? "true" : undefined}
              onClick={() => app.openSettings(x.key)}
              className={cx(
                "h-9 shrink-0 rounded-full border px-3.5 text-body-sm",
                s.section === x.key ? "border-inverse bg-inverse text-on-inverse" : "border-line bg-card text-body",
              )}
            >
              {x.name}
            </button>
          ))}
        </nav>
        {s.section === "theme" && <ThemeSection />}
        {app.loggedIn && s.section === "background" && <ProfileBackgroundSection />}
        {app.loggedIn && s.section === "emoji" && <EmojiSection />}
        {app.loggedIn && s.section === "close" && <CloseFriendsSection />}
        {app.loggedIn && s.section === "visibility" && <VisibilitySection />}
      </div>
    </Modal>
  );
}

/** 테마: themeOptions / pickTheme, backgroundOptions / pickBackground */
function ThemeSection() {
  const { themeOptions, pickTheme, backgroundOptions, pickBackground } = useApp();
  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="mb-1 text-title-sm font-semibold">테마</legend>
        <p className="mb-3 text-caption text-muted">누르면 바로 화면 전체에 적용돼요.</p>
        <div className="grid grid-cols-3 gap-2">
          {themeOptions.map((t) => (
            <button
              key={t.key}
              type="button"
              data-key={t.key}
              onClick={pickTheme}
              aria-pressed={t.selected}
              className={cx(
                "flex flex-col gap-2 rounded-lg border p-2 text-left",
                t.selected ? "border-primary shadow-[0_0_0_1px_var(--color-primary)]" : "border-line hover:border-line-strong",
              )}
            >
              <MiniPreview themeKey={t.key} />
              <span className="flex items-center justify-between gap-1 px-0.5">
                <span className="text-body-sm font-medium text-ink">{t.name}</span>
                {t.selected && <Check aria-hidden size={16} className="text-primary-text" />}
              </span>
              <span className="px-0.5 text-caption text-muted">{t.desc}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1 text-title-sm font-semibold">화면 배경</legend>
        <p className="mb-3 text-caption text-muted">페이지 바탕에 깔리는 무늬예요.</p>
        <div className="grid grid-cols-2 gap-2">
          {backgroundOptions.map((b) => (
            <button
              key={b.key}
              type="button"
              data-key={b.key}
              onClick={pickBackground}
              aria-pressed={b.selected}
              className={cx(
                "flex flex-col gap-2 rounded-lg border p-2 text-left",
                b.selected ? "border-primary shadow-[0_0_0_1px_var(--color-primary)]" : "border-line hover:border-line-strong",
              )}
            >
              <span aria-hidden data-preview={b.key} className="theme-preview pv-canvas block h-14 rounded-md border border-line" />
              <span className="flex items-center justify-between gap-1 px-0.5">
                <span className="text-body-sm font-medium text-ink">{b.name}</span>
                {b.selected && <Check aria-hidden size={16} className="text-primary-text" />}
              </span>
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function MiniPreview({ themeKey }: { themeKey: string }) {
  return (
    <span aria-hidden data-preview={themeKey} className="theme-preview pv-canvas flex h-20 flex-col gap-1.5 rounded-md p-2">
      <span className="flex items-center gap-1">
        <span className="pv-accent h-2 w-8 rounded-full" />
        <span className="pv-ink ml-auto size-2 rounded-full opacity-60" />
      </span>
      <span className="pv-card flex flex-1 flex-col gap-1 rounded-sm border p-1.5">
        <span className="pv-ink h-1.5 w-3/4 rounded-full opacity-80" />
        <span className="pv-tint h-1.5 w-1/2 rounded-full" />
        <span className="pv-accent mt-auto h-2.5 w-6 rounded-xs" />
      </span>
    </span>
  );
}

function ProfileBackgroundSection() {
  const app = useApp();
  const bg = app.me!.background;
  const isPhoto = bg.kind === "photo";

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return app.showToast("사진 파일만 올릴 수 있어요.");
    const src = URL.createObjectURL(f);
    app.updateMe((m) => ({ ...m, background: { kind: "photo", src, posX: 50, posY: 50 } }));
  }
  function onPos(e: ChangeEvent<HTMLInputElement>) {
    const f = e.currentTarget.dataset.f as "posX" | "posY";
    const v = Number(e.target.value);
    app.updateMe((m) => (m.background.kind === "photo" ? { ...m, background: { ...m.background, [f]: v } } : m));
  }
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-title-sm font-semibold">미니홈피 배경</h3>
      <div
        className={cx("relative h-32 overflow-hidden rounded-lg border border-line", !isPhoto && "home-pattern")}
        aria-label="배경 미리보기"
        role="img"
      >
        {isPhoto && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bg.src} alt="" className="photo size-full object-cover" style={{ objectPosition: `${bg.posX}% ${bg.posY}%` }} />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => app.updateMe((m) => ({ ...m, background: { kind: "default" } }))} aria-pressed={!isPhoto}>
          기본 배경
        </Button>
        <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-card px-[18px] text-body-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus">
          <ImagePlus aria-hidden size={16} />
          사진 올리기
          <input type="file" accept="image/*" className="sr-only" onChange={onFile} />
        </label>
      </div>
      {isPhoto && (
        <div className="grid grid-cols-1 gap-3">
          <label className="flex flex-col gap-1 text-body-sm">
            가로 위치 ({bg.posX}%)
            <input type="range" min={0} max={100} value={bg.posX} data-f="posX" onChange={onPos} className="accent-primary" />
          </label>
          <label className="flex flex-col gap-1 text-body-sm">
            세로 위치 ({bg.posY}%)
            <input type="range" min={0} max={100} value={bg.posY} data-f="posY" onChange={onPos} className="accent-primary" />
          </label>
        </div>
      )}
    </div>
  );
}

function EmojiSection() {
  const app = useApp();
  const [list, setList] = useState(EMOJIS.map((e) => ({ ...e, src: undefined as string | undefined })));
  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return app.showToast("사진 파일만 올릴 수 있어요.");
    setList((l) => [...l, { id: `e${Date.now()}`, name: f.name.replace(/\.[^.]+$/, ""), tint: "sky", src: URL.createObjectURL(f) }]);
  }
  const onRemove = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id;
    setList((l) => l.filter((x) => x.id !== id));
  };
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-title-sm font-semibold">나만의 이모티콘</h3>
      {list.length === 0 ? (
        <Empty title="아직 이모티콘이 없어요" desc="사진을 올리거나 포인트 상점에서 뽑아 보세요." />
      ) : (
        <ul className="grid grid-cols-3 gap-2">
          {list.map((e) => (
            <li key={e.id} className="flex flex-col items-center gap-1 rounded-lg border border-line p-2">
              {e.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.src} alt={e.name} className="size-12 rounded-md object-cover" />
              ) : (
                <span aria-hidden className={cx("grid size-12 place-items-center rounded-md text-title-md", tintBg[e.tint])}>
                  {e.name.slice(0, 1)}
                </span>
              )}
              <span className="w-full truncate text-center text-caption">{e.name}</span>
              <button type="button" data-id={e.id} onClick={onRemove} aria-label={`${e.name} 지우기`} className="rounded-sm p-1 text-muted hover:text-error">
                <Trash2 aria-hidden size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className="inline-flex h-10 w-fit cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-card px-[18px] text-body-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus">
        <ImagePlus aria-hidden size={16} />
        이모티콘 올리기
        <input type="file" accept="image/*" className="sr-only" onChange={onFile} />
      </label>
    </div>
  );
}

function CloseFriendsSection() {
  const friends = useLoad(() => api.friends(), []);
  const onToggle = (e: MouseEvent<HTMLButtonElement>) => {
    const uid = e.currentTarget.dataset.uid;
    if (friends.status === "ready") friends.setData((l) => l.map((f) => (f.uid === uid ? { ...f, close: !f.close } : f)));
  };
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-title-sm font-semibold">친한 친구</h3>
      <p className="text-caption text-muted">친한 친구에게만 공개한 글과 미니홈피를 볼 수 있어요.</p>
      <Loaded load={friends}>
        {(list) =>
          list.length === 0 ? (
            <Empty title="아직 친구가 없어요" />
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {list.map((f) => (
                <li key={f.uid} className="flex items-center gap-3 py-2">
                  <Avatar user={f} size={32} />
                  <span className="flex-1 truncate text-body-sm">{f.nickname}</span>
                  <button
                    type="button"
                    data-uid={f.uid}
                    onClick={onToggle}
                    aria-pressed={f.close}
                    aria-label={`${f.nickname} 친한 친구${f.close ? " 해제" : "로 지정"}`}
                    className={cx("rounded-md p-2", f.close ? "text-primary-text" : "text-muted hover:text-ink")}
                  >
                    <Star aria-hidden size={18} fill={f.close ? "currentColor" : "none"} />
                  </button>
                </li>
              ))}
            </ul>
          )
        }
      </Loaded>
    </div>
  );
}

function VisibilitySection() {
  const app = useApp();
  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    const v = e.currentTarget.dataset.key as Visibility;
    app.updateMe((m) => ({ ...m, visibility: v }));
  };
  return (
    <div className="flex flex-col gap-3">
      <Segmented
        label="프로필 공개 범위"
        name="visibility"
        value={app.me!.visibility}
        onPick={onPick}
        options={[
          { key: "all", name: "운호 전체" },
          { key: "friends", name: "친구만" },
          { key: "close", name: "친한 친구만" },
        ]}
      />
      <p className="text-caption text-muted">공개하지 않은 사람에게는 잠금 안내가 보여요.</p>
    </div>
  );
}

/* ───────── 공유 창 ───────── */

export function ShareModal() {
  const app = useApp();
  const post = app.sharePost;
  const [picked, setPicked] = useState<string[]>([]);
  const friends = useLoad(() => (post ? api.friends() : Promise.resolve([])), [post?.id]);
  const url = post && typeof window !== "undefined" ? `${window.location.origin}/board/${post.id}` : "";
  const enc = encodeURIComponent(url);
  const title = encodeURIComponent(post?.title ?? "");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      app.showToast("링크를 복사했어요.");
    } catch {
      app.showToast("복사하지 못했어요. 주소를 직접 복사해 주세요.");
    }
  }
  async function viaApp(name: string) {
    // 카카오톡·인스타그램은 외부 스크립트(SDK) 없이 기기 공유 창이나 링크 복사로 보냅니다.
    if (navigator.share) {
      try {
        await navigator.share({ title: post?.title, url });
        return;
      } catch {
        return;
      }
    }
    await copy();
    app.showToast(`링크를 복사했어요. ${name}에 붙여 넣어 보내 주세요.`);
  }
  const onPickFriend = (e: MouseEvent<HTMLButtonElement>) => {
    const uid = e.currentTarget.dataset.uid!;
    setPicked((p) => (p.includes(uid) ? p.filter((x) => x !== uid) : [...p, uid]));
  };
  function sendToFriends() {
    app.showToast(`친구 ${picked.length}명에게 보냈어요.`);
    setPicked([]);
    app.closeShare();
  }

  const channel = "flex flex-col items-center gap-1.5 rounded-lg border border-line px-2 py-3 text-caption text-body hover:border-line-strong hover:text-ink";
  return (
    <Modal open={post !== null} onClose={app.closeShare} title="공유하기">
      <div data-screen-label="공유 창" className="flex flex-col gap-5">
        <div className="flex gap-2">
          <label htmlFor="share-url" className="sr-only">
            공유 링크
          </label>
          <input id="share-url" readOnly value={url} className="h-10 min-w-0 flex-1 rounded-md border border-line bg-canvas-soft px-3 font-mono text-code text-body" />
          <Button icon={Copy} onClick={copy}>
            링크 복사
          </Button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <button type="button" className={channel} onClick={() => viaApp("카카오톡")}>
            <Link2 aria-hidden size={20} />
            카카오톡
          </button>
          <button type="button" className={channel} onClick={() => viaApp("인스타그램")}>
            <Link2 aria-hidden size={20} />
            인스타그램
          </button>
          <a className={channel} href={`https://www.facebook.com/sharer/sharer.php?u=${enc}`} target="_blank" rel="noopener noreferrer">
            <Link2 aria-hidden size={20} />
            페이스북
          </a>
          <a className={channel} href={`https://x.com/intent/post?url=${enc}&text=${title}`} target="_blank" rel="noopener noreferrer">
            <Link2 aria-hidden size={20} />X
          </a>
        </div>
        <div>
          <h3 className="mb-2 text-title-sm font-semibold">친구에게 보내기</h3>
          <Loaded load={friends} rows={2}>
            {(list) =>
              list.length === 0 ? (
                <p className="text-body-sm text-muted">보낼 수 있는 친구가 없어요.</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {list.map((f) => {
                    const on = picked.includes(f.uid);
                    return (
                      <li key={f.uid}>
                        <button
                          type="button"
                          data-uid={f.uid}
                          aria-pressed={on}
                          onClick={onPickFriend}
                          className={cx("flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-body-sm", on ? "border-primary bg-orange-1 text-ink" : "border-line")}
                        >
                          <Avatar user={f} size={24} />
                          {f.nickname}
                          {on && <Check aria-hidden size={14} />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )
            }
          </Loaded>
          <Button variant="primary" icon={Send} className="mt-3" disabled={picked.length === 0} onClick={sendToFriends}>
            보내기
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/* ───────── 음악 추가·편집 창 ───────── */

export function MusicModal() {
  const app = useApp();
  const editing = app.musicEdit.music;
  const key = `${app.musicEdit.open}-${editing?.id ?? "new"}`;
  return (
    <Modal open={app.musicEdit.open} onClose={app.closeMusic} title={editing ? "음악 편집" : "음악 추가"}>
      <MusicForm key={key} />
    </Modal>
  );
}

function MusicForm() {
  const app = useApp();
  const editing = app.musicEdit.music;
  const me = app.me;
  const [form, setForm] = useState({
    provider: (editing?.provider ?? "spotify") as MusicProvider,
    url: editing?.url ?? "",
    title: editing?.title ?? "",
    artist: editing?.artist ?? "",
  });
  if (!me) return null;
  const used = me.music.length;
  const full = !editing && used >= me.bgmSlots;

  const onField = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const f = e.currentTarget.dataset.f as keyof typeof form;
    setForm((s) => ({ ...s, [f]: e.target.value }));
  };
  function save() {
    if (!form.title.trim() || !form.url.trim()) return app.showToast("제목과 링크를 넣어 주세요.");
    const parsed = parseMusicUrl(form.url);
    if (parsed.provider && parsed.provider !== form.provider) return app.showToast("링크가 고른 서비스와 달라요.");
    const item = { id: editing?.id ?? `m${Date.now()}`, ...form, embedId: parsed.embedId };
    app.updateMe((m) => ({ ...m, music: editing ? m.music.map((x) => (x.id === editing.id ? item : x)) : [...m.music, item] }));
    app.showToast(editing ? "음악을 고쳤어요." : "음악을 추가했어요.");
    app.closeMusic();
  }
  function remove() {
    app.updateMe((m) => ({ ...m, music: m.music.filter((x) => x.id !== editing?.id) }));
    app.closeMusic();
  }

  return (
    <div data-screen-label="음악 추가·편집 창" className="flex flex-col gap-4">
      <p className="text-body-sm text-body">
        BGM 슬롯 {used}/{me.bgmSlots}개 사용 중
        {full && <span className="text-error"> · 슬롯이 꽉 찼어요. 포인트 상점에서 늘릴 수 있어요.</span>}
      </p>
      <Select
        label="서비스"
        data-f="provider"
        value={form.provider}
        onChange={onField}
        options={[
          { value: "spotify", name: "스포티파이 (화면 안에서 재생)" },
          { value: "youtube", name: "유튜브 (화면 안에서 재생)" },
          { value: "melon", name: "멜론 (링크로 열기)" },
        ]}
      />
      <Field label="링크" data-f="url" value={form.url} onChange={onField} placeholder="https://" inputMode="url" />
      <Field label="곡 제목" data-f="title" value={form.title} onChange={onField} />
      <Field label="가수" data-f="artist" value={form.artist} onChange={onField} />
      <div className="flex flex-wrap justify-between gap-2">
        {editing ? (
          <Button variant="danger" icon={Trash2} onClick={remove}>
            삭제
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button onClick={app.closeMusic}>취소</Button>
          <Button variant="primary" onClick={save} disabled={full}>
            저장
          </Button>
        </div>
      </div>
    </div>
  );
}
