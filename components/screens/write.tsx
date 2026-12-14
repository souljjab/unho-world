"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type ChangeEvent, type DragEvent, type MouseEvent } from "react";
import { ArrowDown, ArrowUp, GripVertical, ImagePlus, Type, Video, X } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { BOARD_TABS } from "@/lib/format";
import { useLoad } from "@/lib/hooks";
import type { Audience, Post, Tint } from "@/lib/types";
import { RequireLogin } from "../shell";
import { AbuseNotice, Button, Card, Field, IconButton, Loaded, PhotoBox, Screen, ScreenHeader, Segmented, Select, Switch, cx, inputClass } from "../ui";

const MAX_PHOTOS = 10;
const MAX_VIDEO_MB = 50;
const CATEGORIES = BOARD_TABS.filter((t) => !["all", "photo", "video"].includes(t.key));

type EditBlock =
  | { id: string; type: "text"; text: string }
  | { id: string; type: "photo"; src?: string; alt: string; tint?: Tint }
  | { id: string; type: "video"; src?: string; title: string; tint?: Tint };

type Form = { board: string; audience: Audience; title: string; anonymous: boolean };

let seq = 0;
const nid = () => `nb${++seq}`;

export function WriteScreen() {
  return (
    <RequireLogin what="글쓰기">
      <WriteGate />
    </RequireLogin>
  );
}

function WriteGate() {
  const params = useSearchParams();
  const editId = params.get("edit");
  const board = params.get("board") ?? "free";
  const post = useLoad(() => (editId ? api.post(editId) : Promise.resolve(null)), [editId]);
  if (!editId) return <Writer key="new" initialBoard={board} />;
  return <Loaded load={post}>{(p) => <Writer key={editId} initialBoard={board} editing={p} />}</Loaded>;
}

function Writer({ initialBoard, editing }: { initialBoard: string; editing?: Post | null }) {
  const app = useApp();
  const router = useRouter();
  const isEdit = Boolean(editing);
  const [form, setForm] = useState<Form>({
    board: editing?.board ?? (CATEGORIES.some((c) => c.key === initialBoard) ? initialBoard : "free"),
    audience: editing?.audience ?? "all",
    title: editing?.title ?? "",
    anonymous: editing ? editing.author === null : false,
  });
  const [blocks, setBlocks] = useState<EditBlock[]>(editing?.blocks ?? [{ id: nid(), type: "text", text: "" }]);
  const [error, setError] = useState<string | null>(null);
  const dragId = useRef<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);

  const photoCount = blocks.filter((b) => b.type === "photo").length;
  const videoCount = blocks.filter((b) => b.type === "video").length;

  const onField = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const f = e.currentTarget.dataset.f as keyof Form;
    setForm((s) => ({ ...s, [f]: e.target.value }));
  };
  const onAudience = (e: ChangeEvent<HTMLInputElement>) => setForm((s) => ({ ...s, audience: e.currentTarget.dataset.key as Audience }));

  function addText() {
    setBlocks((b) => [...b, { id: nid(), type: "text", text: "" }]);
  }
  function onPhotos(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/"));
    e.target.value = "";
    const room = MAX_PHOTOS - photoCount;
    if (files.length > room) setError(`사진은 ${MAX_PHOTOS}장까지 올릴 수 있어요. ${room}장만 추가했어요.`);
    else setError(null);
    const add = files.slice(0, room).map((f): EditBlock => ({ id: nid(), type: "photo", src: URL.createObjectURL(f), alt: f.name }));
    setBlocks((b) => [...b, ...add]);
  }
  function onVideo(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (videoCount >= 1) return setError("영상은 1개만 올릴 수 있어요.");
    if (f.size > MAX_VIDEO_MB * 1024 * 1024) return setError(`영상은 ${MAX_VIDEO_MB}MB까지 올릴 수 있어요.`);
    setError(null);
    setBlocks((b) => [...b, { id: nid(), type: "video", src: URL.createObjectURL(f), title: f.name }]);
  }
  const onBlockText = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const id = e.currentTarget.dataset.id;
    const text = e.target.value;
    setBlocks((b) => b.map((x) => (x.id === id && x.type === "text" ? { ...x, text } : x)));
  };
  const removeBlock = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id;
    setBlocks((b) => b.filter((x) => x.id !== id));
  };
  const moveBlock = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id;
    const dir = Number(e.currentTarget.dataset.dir);
    setBlocks((b) => {
      const i = b.findIndex((x) => x.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= b.length) return b;
      const next = [...b];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };
  // 끌어서 순서 바꾸기
  const onDragStart = (e: DragEvent<HTMLLIElement>) => {
    dragId.current = e.currentTarget.dataset.id ?? null;
    e.dataTransfer.effectAllowed = "move";
  };
  const onDragOver = (e: DragEvent<HTMLLIElement>) => e.preventDefault();
  const onDrop = (e: DragEvent<HTMLLIElement>) => {
    e.preventDefault();
    const from = dragId.current;
    const to = e.currentTarget.dataset.id;
    dragId.current = null;
    if (!from || !to || from === to) return;
    setBlocks((b) => {
      const next = [...b];
      const i = next.findIndex((x) => x.id === from);
      const [moved] = next.splice(i, 1);
      next.splice(next.findIndex((x) => x.id === to), 0, moved);
      return next;
    });
  };

  function submit() {
    if (!form.title.trim()) return setError("제목을 넣어 주세요.");
    const hasContent = blocks.some((b) => b.type !== "text" || b.text.trim());
    if (!hasContent) return setError("내용을 하나 이상 넣어 주세요.");
    setError(null);
    app.showToast(isEdit ? "글을 고쳤어요." : "글을 올렸어요.");
    router.push(isEdit && editing ? `/board/${editing.id}` : "/board");
  }

  return (
    <Screen label={isEdit ? "글 수정" : "글쓰기"}>
      <ScreenHeader title={isEdit ? "글 수정" : "글쓰기"} />
      <Card className="flex flex-col gap-5 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="분류" data-f="board" value={form.board} onChange={onField} options={CATEGORIES.map((c) => ({ value: c.key, name: c.name }))} />
          <Segmented
            label="보여 줄 사람"
            name="audience"
            value={form.audience}
            onPick={onAudience}
            options={[
              { key: "students", name: "학생 전용" },
              { key: "teachers", name: "선생님 전용" },
              { key: "all", name: "모두" },
            ]}
          />
        </div>
        <Field label="제목" data-f="title" value={form.title} onChange={onField} maxLength={80} placeholder="제목을 입력하세요" />

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-body-sm font-medium text-ink">내용</h2>
            <p className="text-caption text-muted">
              사진 {photoCount}/{MAX_PHOTOS}장 · 영상 {videoCount}/1개 ({MAX_VIDEO_MB}MB까지) · 끌어서 순서를 바꿀 수 있어요
            </p>
          </div>
          <ol className="flex flex-col gap-2">
            {blocks.map((b, i) => (
              <li
                key={b.id}
                data-id={b.id}
                draggable
                onDragStart={onDragStart}
                onDragOver={onDragOver}
                onDrop={onDrop}
                className="flex gap-2 rounded-lg border border-line bg-canvas-soft p-2"
              >
                <div className="flex flex-col items-center gap-0.5">
                  <span aria-hidden className="cursor-grab p-1 text-muted">
                    <GripVertical size={16} />
                  </span>
                  <IconButton label={`${i + 1}번째 블록 위로`} icon={ArrowUp} data-id={b.id} data-dir={-1} onClick={moveBlock} disabled={i === 0} className="size-8 disabled:opacity-30" />
                  <IconButton label={`${i + 1}번째 블록 아래로`} icon={ArrowDown} data-id={b.id} data-dir={1} onClick={moveBlock} disabled={i === blocks.length - 1} className="size-8 disabled:opacity-30" />
                </div>
                <div className="min-w-0 flex-1">
                  {b.type === "text" ? (
                    <>
                      <label htmlFor={`blk-${b.id}`} className="sr-only">
                        {i + 1}번째 글 블록
                      </label>
                      <textarea id={`blk-${b.id}`} data-id={b.id} value={b.text} onChange={onBlockText} rows={4} placeholder="내용을 쓰세요" className={cx(inputClass, "h-auto py-2.5 leading-relaxed")} />
                    </>
                  ) : b.type === "photo" ? (
                    <PhotoBox src={b.src} alt={b.alt} tint={b.tint} className="aspect-video w-full max-w-md" />
                  ) : b.src ? (
                    <video src={b.src} controls className="photo w-full max-w-md rounded-lg border border-line" aria-label={b.title} />
                  ) : (
                    <PhotoBox alt={`영상: ${b.title}`} tint={b.tint} className="aspect-video w-full max-w-md" />
                  )}
                </div>
                <IconButton label={`${i + 1}번째 블록 지우기`} icon={X} data-id={b.id} onClick={removeBlock} className="size-8" />
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            <Button icon={Type} onClick={addText}>
              글
            </Button>
            <Button icon={ImagePlus} onClick={() => photoInput.current?.click()} disabled={photoCount >= MAX_PHOTOS}>
              사진
            </Button>
            <Button icon={Video} onClick={() => videoInput.current?.click()} disabled={videoCount >= 1}>
              영상
            </Button>
            <input ref={photoInput} type="file" accept="image/*" multiple className="hidden" onChange={onPhotos} aria-label="사진 고르기" />
            <input ref={videoInput} type="file" accept="video/*" className="hidden" onChange={onVideo} aria-label="영상 고르기" />
          </div>
        </div>

        <div className="max-w-xs">
          <Switch label="익명으로 쓰기" desc="작성자가 '익명'으로 보여요." checked={form.anonymous} onChange={() => setForm((s) => ({ ...s, anonymous: !s.anonymous }))} />
        </div>

        <AbuseNotice />
        {error && (
          <p role="alert" className="text-body-sm text-error">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button onClick={() => router.back()}>취소</Button>
          <Button variant="primary" onClick={submit}>
            {isEdit ? "수정 완료" : "올리기"}
          </Button>
        </div>
      </Card>
    </Screen>
  );
}
