"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent, type MouseEvent } from "react";
import {
  ChevronDown,
  Copy,
  Hourglass,
  KeyRound,
  Lock,
  MailOpen,
  Megaphone,
  MessageCircle,
  Pin,
  Plus,
  Search,
  Tent,
  ThumbsUp,
  UserPlus,
  Users,
} from "lucide-react";
import { useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { GRAD_YEARS } from "@/lib/mock-data";
import { NOTE_TABS, PETITION_TABS, affiliation, authorName, dday, num, timeAgo } from "@/lib/format";
import { useLoad } from "@/lib/hooks";
import type { Azit, AzitHome, Capsule, NoteCategory, PetitionStatus, Tint } from "@/lib/types";
import { RequireLogin } from "../shell";
import { AuthorLink } from "../common";
import {
  AbuseNotice,
  Avatar,
  Badge,
  Button,
  Card,
  Empty,
  Field,
  LinkButton,
  Loaded,
  LockedNotice,
  Modal,
  Screen,
  ScreenHeader,
  SectionTitle,
  Segmented,
  Select,
  Switch,
  Tabs,
  TextArea,
  cx,
  inputClass,
  tintBg,
  tintMid,
} from "../ui";

/* ───────── 11. 선배들의 비밀 노트 ───────── */

export function NotesScreen() {
  return (
    <RequireLogin what="선배들의 비밀 노트">
      <Notes />
    </RequireLogin>
  );
}

function Notes() {
  const app = useApp();
  const [cat, setCat] = useState<NoteCategory>("all");
  const [sort, setSort] = useState<"latest" | "helpful">("latest");
  const [compose, setCompose] = useState<"note" | "question" | "mentor" | null>(null);
  const [form, setForm] = useState({ category: "math", title: "", body: "", anonymous: false, subjects: "", intro: "" });
  const data = useLoad(() => api.notes(cat, sort), [cat, sort]);

  const pickCat = (e: MouseEvent<HTMLButtonElement>) => setCat(e.currentTarget.dataset.key as NoteCategory);
  const pickSort = (e: ChangeEvent<HTMLInputElement>) => setSort(e.currentTarget.dataset.key as "latest" | "helpful");
  const onField = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const f = e.currentTarget.dataset.f!;
    setForm((s) => ({ ...s, [f]: e.target.value }));
  };
  const toggleHelpful = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id;
    if (data.status === "ready")
      data.setData((d) => ({ ...d, notes: d.notes.map((n) => (n.id === id ? { ...n, helpedByMe: !n.helpedByMe, helpful: n.helpful + (n.helpedByMe ? -1 : 1) } : n)) }));
  };
  function submit() {
    if (compose === "mentor") {
      if (!form.subjects.trim()) return app.showToast("도와줄 수 있는 과목을 적어 주세요.");
      app.showToast("멘토 신청을 보냈어요. 확인 후 목록에 올라가요.");
    } else {
      if (!form.title.trim() || !form.body.trim()) return app.showToast("제목과 내용을 넣어 주세요.");
      app.showToast(compose === "question" ? "질문을 올렸어요." : "노트를 올렸어요.");
    }
    setForm((s) => ({ ...s, title: "", body: "", subjects: "", intro: "" }));
    setCompose(null);
  }

  return (
    <Screen label="선배들의 비밀 노트">
      <ScreenHeader
        title="선배들의 비밀 노트"
        desc="선배와 친구들이 남긴 공부 노트와 질문"
        actions={
          <>
            <Button onClick={() => setCompose("question")}>질문하기</Button>
            <Button variant="primary" icon={Plus} onClick={() => setCompose("note")}>
              노트 쓰기
            </Button>
          </>
        }
      />
      <Tabs label="노트 분류" tabs={NOTE_TABS} value={cat} onPick={pickCat} />
      <Segmented label="정렬" name="note-sort" value={sort} onPick={pickSort} options={[{ key: "latest", name: "최신 순" }, { key: "helpful", name: "도움 순" }]} />

      <Loaded load={data} rows={4}>
        {(d) =>
          d.notes.length === 0 ? (
            <Empty title="이 분류에는 아직 노트가 없어요" desc="첫 노트나 질문을 남겨 보세요." action={<Button variant="primary" onClick={() => setCompose("note")}>노트 쓰기</Button>} />
          ) : (
            <ul className="grid grid-cols-1 gap-3">
              {d.notes.map((n) => (
                <li key={n.id}>
                  <Card className="flex flex-col gap-2 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={n.kind === "question" ? "bg-sky-1 text-sky-8" : "bg-violet-1 text-violet-8"}>{n.kind === "question" ? "질문" : "노트"}</Badge>
                      <span className="text-caption text-muted">{NOTE_TABS.find((t) => t.key === n.category)?.name}</span>
                    </div>
                    <h2 className="text-title-md font-semibold text-ink">{n.title}</h2>
                    <p className="text-body-sm text-body">{n.excerpt}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-muted">
                      <span className="flex items-center gap-1.5">
                        <AuthorLink user={n.author} myUid={app.me?.uid} />
                        {n.author && <span>{affiliation(n.author)}</span>}·<span>{timeAgo(n.createdAt)}</span>
                        {n.kind === "question" && <span>· 답변 {n.answers}</span>}
                      </span>
                      <Button size="sm" icon={ThumbsUp} data-id={n.id} onClick={toggleHelpful} aria-pressed={n.helpedByMe} className={cx(n.helpedByMe && "border-primary text-primary-text")}>
                        도움돼요 {num(n.helpful)}
                      </Button>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )
        }
      </Loaded>

      <section aria-labelledby="mentor-title">
        <SectionTitle action={<Button size="sm" icon={UserPlus} onClick={() => setCompose("mentor")}>멘토 신청</Button>}>
          <span id="mentor-title">멘토 선배</span>
        </SectionTitle>
        <Loaded load={data} rows={2}>
          {(d) =>
            d.mentors.length === 0 ? (
              <Empty title="아직 멘토가 없어요" desc="후배를 도와주고 싶다면 멘토를 신청해 주세요." />
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {d.mentors.map((m) => (
                  <li key={m.uid} className="flex gap-3 rounded-lg border border-line bg-card p-4">
                    <Avatar user={m} size={44} />
                    <div className="min-w-0">
                      <Link href={`/u/${m.uid}`} className="text-title-sm font-semibold text-ink hover:underline">
                        {m.nickname}
                      </Link>
                      <p className="text-caption text-muted">{affiliation(m)}</p>
                      <p className="mt-1 text-body-sm text-body">{m.intro}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {m.subjects.map((s) => (
                          <Badge key={s}>{s}</Badge>
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )
          }
        </Loaded>
      </section>

      <Modal
        open={compose !== null}
        onClose={() => setCompose(null)}
        title={compose === "mentor" ? "멘토 신청" : compose === "question" ? "질문하기" : "노트 쓰기"}
        footer={
          <>
            <Button onClick={() => setCompose(null)}>취소</Button>
            <Button variant="primary" onClick={submit}>
              {compose === "mentor" ? "신청" : "올리기"}
            </Button>
          </>
        }
      >
        {compose === "mentor" ? (
          <div className="flex flex-col gap-4">
            <Field label="도와줄 수 있는 과목" data-f="subjects" value={form.subjects} onChange={onField} placeholder="예: 수학, 진로·입시" />
            <TextArea label="한 줄 소개" data-f="intro" value={form.intro} onChange={onField} rows={3} />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <Select label="분류" data-f="category" value={form.category} onChange={onField} options={NOTE_TABS.filter((t) => t.key !== "all").map((t) => ({ value: t.key, name: t.name }))} />
            <Field label="제목" data-f="title" value={form.title} onChange={onField} />
            <TextArea label="내용" data-f="body" value={form.body} onChange={onField} rows={6} />
            <Switch label="익명으로 올리기" checked={form.anonymous} onChange={() => setForm((s) => ({ ...s, anonymous: !s.anonymous }))} />
          </div>
        )}
      </Modal>
    </Screen>
  );
}

/* ───────── 12. 학생 청원·건의함 ───────── */

export function PetitionsScreen() {
  return (
    <RequireLogin what="학생 청원·건의함">
      <Petitions />
    </RequireLogin>
  );
}

function Petitions() {
  const app = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const sp = params.get("status") as PetitionStatus | null;
  const status: PetitionStatus = PETITION_TABS.some((t) => t.key === sp) ? sp! : "open";
  const list = useLoad(() => api.petitions(status), [status]);
  const [writing, setWriting] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", anonymous: false });
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const pickStatus = (e: MouseEvent<HTMLButtonElement>) => router.replace(`/petitions?status=${e.currentTarget.dataset.key}`);
  const onField = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const f = e.currentTarget.dataset.f!;
    setForm((s) => ({ ...s, [f]: e.target.value }));
  };
  const agree = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id;
    if (list.status === "ready") list.setData((l) => l.map((p) => (p.id === id ? { ...p, agreedByMe: !p.agreedByMe, agrees: p.agrees + (p.agreedByMe ? -1 : 1) } : p)));
  };
  const onAnswer = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const id = e.currentTarget.dataset.id!;
    setAnswers((a) => ({ ...a, [id]: e.target.value }));
  };
  const submitAnswer = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id!;
    const text = (answers[id] ?? "").trim();
    if (!text || list.status !== "ready") return;
    list.setData((l) => l.map((p) => (p.id === id ? { ...p, status: "answered", answer: { by: "선생님", text, createdAt: new Date().toISOString() } } : p)));
    app.showToast("공식 답변을 달았어요.");
  };
  function submit() {
    if (!form.title.trim() || !form.body.trim()) return app.showToast("제목과 내용을 넣어 주세요.");
    app.showToast(form.anonymous ? "익명으로 청원을 올렸어요." : "청원을 올렸어요.");
    setForm({ title: "", body: "", anonymous: false });
    setWriting(false);
  }

  return (
    <Screen label="학생 청원·건의함">
      <ScreenHeader
        title="학생 청원·건의함"
        desc="공감이 목표에 닿으면 선생님이 공식 답변을 달아요."
        actions={<Button variant="primary" icon={Megaphone} onClick={() => setWriting(true)}>청원 쓰기</Button>}
      />
      <Tabs label="청원 상태" tabs={PETITION_TABS} value={status} onPick={pickStatus} />
      <Loaded load={list} rows={3}>
        {(items) =>
          items.length === 0 ? (
            <Empty icon={Megaphone} title="이 상태의 청원이 없어요" />
          ) : (
            <ul className="grid grid-cols-1 gap-3">
              {items.map((p) => {
                const pct = Math.min(100, Math.round((p.agrees / p.goal) * 100));
                const canAnswer = app.isTeacher && !p.answer;
                return (
                  <li key={p.id}>
                    <Card className="flex flex-col gap-3 p-4 sm:p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{PETITION_TABS.find((t) => t.key === p.status)?.name}</Badge>
                        <span className="text-caption text-muted">
                          {authorName(p.author)} · {timeAgo(p.createdAt)}
                        </span>
                      </div>
                      <h2 className="text-title-md font-semibold">{p.title}</h2>
                      <p className="text-body-sm text-body">{p.body}</p>
                      <div>
                        <div className="mb-1 flex justify-between text-caption">
                          <span className="text-body">
                            공감 <strong className="font-semibold text-ink">{num(p.agrees)}</strong> / {num(p.goal)}
                          </span>
                          <span className="text-muted">{pct}%</span>
                        </div>
                        <div role="progressbar" aria-label="공감 진행" aria-valuemin={0} aria-valuemax={p.goal} aria-valuenow={p.agrees} className="h-2 overflow-hidden rounded-full bg-strong">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      {p.status === "open" && (
                        <Button icon={ThumbsUp} data-id={p.id} onClick={agree} aria-pressed={p.agreedByMe} variant={p.agreedByMe ? "secondary" : "primary"} className="self-start">
                          {p.agreedByMe ? "공감 취소" : "공감하기"}
                        </Button>
                      )}
                      {p.answer && (
                        <div className="rounded-md border-l-4 border-primary bg-canvas-soft px-4 py-3">
                          <p className="text-label font-semibold text-primary-text">공식 답변 · {p.answer.by}</p>
                          <p className="mt-1 text-body-sm text-ink">{p.answer.text}</p>
                          <p className="mt-1 text-caption text-muted">{timeAgo(p.answer.createdAt)}</p>
                        </div>
                      )}
                      {canAnswer && (
                        <div className="flex flex-col gap-2 rounded-md border border-dashed border-line-strong p-3">
                          <TextArea label="선생님 답변 (공식 답변으로 게시돼요)" data-id={p.id} value={answers[p.id] ?? ""} onChange={onAnswer} rows={3} />
                          <Button variant="primary" size="sm" data-id={p.id} onClick={submitAnswer} className="self-end">
                            답변 게시
                          </Button>
                        </div>
                      )}
                    </Card>
                  </li>
                );
              })}
            </ul>
          )
        }
      </Loaded>

      <Modal
        open={writing}
        onClose={() => setWriting(false)}
        title="청원 쓰기"
        footer={
          <>
            <Button onClick={() => setWriting(false)}>취소</Button>
            <Button variant="primary" onClick={submit}>
              올리기
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="제목" data-f="title" value={form.title} onChange={onField} maxLength={60} />
          <TextArea label="내용" data-f="body" value={form.body} onChange={onField} rows={6} />
          <Switch label="익명으로 올리기" desc="작성자가 '익명'으로 보여요." checked={form.anonymous} onChange={() => setForm((s) => ({ ...s, anonymous: !s.anonymous }))} />
          <AbuseNotice />
        </div>
      </Modal>
    </Screen>
  );
}

/* ───────── 13. 아지트 ───────── */

const AZIT_TABS = [
  { key: "mine", name: "내 아지트" },
  { key: "find", name: "찾기" },
  { key: "create", name: "만들기" },
  { key: "code", name: "초대 코드" },
] as const;
type AzitTab = (typeof AZIT_TABS)[number]["key"];

export function AzitScreen() {
  return (
    <RequireLogin what="아지트">
      <AzitList />
    </RequireLogin>
  );
}

function AzitCard({ a, action }: { a: Azit; action?: React.ReactNode }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border border-line bg-card">
      <div aria-hidden className={cx("h-14", tintMid[a.tint])} />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="text-title-md font-semibold">{a.joined ? <Link href={`/azit/${a.id}`} className="hover:underline">{a.name}</Link> : a.name}</h2>
        <p className="flex-1 text-body-sm text-body">{a.intro}</p>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-caption text-muted">
            <Users aria-hidden size={14} />
            {num(a.members)}명{a.isOwner && " · 내가 만든 아지트"}
          </span>
          {action}
        </div>
      </div>
    </li>
  );
}

function AzitList() {
  const app = useApp();
  const router = useRouter();
  const [tab, setTab] = useState<AzitTab>("mine");
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ name: "", intro: "", code: "" });
  const list = useLoad(() => api.azits(), []);

  const pickTab = (e: MouseEvent<HTMLButtonElement>) => setTab(e.currentTarget.dataset.key as AzitTab);
  const onField = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const f = e.currentTarget.dataset.f!;
    setForm((s) => ({ ...s, [f]: e.target.value }));
  };
  const requestJoin = (e: MouseEvent<HTMLButtonElement>) => {
    const id = e.currentTarget.dataset.id;
    if (list.status === "ready") list.setData((l) => l.map((a) => (a.id === id ? { ...a, pending: true } : a)));
    app.showToast("가입 신청을 보냈어요.");
  };
  function create(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return app.showToast("아지트 이름을 넣어 주세요.");
    const tints: Tint[] = ["sky", "orange", "yellow", "pink", "mint", "violet"];
    if (list.status === "ready")
      list.setData((l) => [...l, { id: `la${l.length}`, name: form.name.trim(), intro: form.intro.trim(), members: 1, tint: tints[l.length % tints.length], joined: true, isOwner: true, pending: false }]);
    setForm({ name: "", intro: "", code: "" });
    setTab("mine");
    app.showToast("아지트를 만들었어요.");
  }
  function joinByCode(e: FormEvent) {
    e.preventDefault();
    if (!form.code.trim()) return;
    // 실제로는 서버가 코드를 확인합니다. 예시에서는 첫 아지트로 들어갑니다.
    app.showToast("초대 코드를 확인했어요.");
    router.push("/azit/a1");
  }

  return (
    <Screen label="아지트">
      <ScreenHeader title="아지트" desc="동아리·스터디·친구끼리 모이는 작은 방" />
      <Tabs label="아지트 메뉴" tabs={[...AZIT_TABS]} value={tab} onPick={pickTab} />

      {tab === "mine" && (
        <Loaded load={list} rows={3}>
          {(l) => {
            const mine = l.filter((a) => a.joined);
            return mine.length === 0 ? (
              <Empty icon={Tent} title="아직 들어간 아지트가 없어요" action={<Button variant="primary" onClick={() => setTab("find")}>아지트 찾기</Button>} />
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {mine.map((a) => (
                  <AzitCard key={a.id} a={a} action={<LinkButton href={`/azit/${a.id}`} size="sm">들어가기</LinkButton>} />
                ))}
              </ul>
            );
          }}
        </Loaded>
      )}

      {tab === "find" && (
        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            <label htmlFor="azit-search" className="sr-only">
              아지트 검색
            </label>
            <input id="azit-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="아지트 이름, 소개 검색" className={cx(inputClass, "h-10")} />
            <span aria-hidden className="grid size-10 shrink-0 place-items-center text-muted">
              <Search size={18} />
            </span>
          </div>
          <Loaded load={list} rows={3}>
            {(l) => {
              const found = l.filter((a) => !a.joined && (!q || (a.name + a.intro).includes(q)));
              return found.length === 0 ? (
                <Empty icon={Search} title={q ? "맞는 아지트가 없어요" : "새로 들어갈 아지트가 없어요"} action={<Button onClick={() => setTab("create")}>직접 만들기</Button>} />
              ) : (
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {found.map((a) => (
                    <AzitCard
                      key={a.id}
                      a={a}
                      action={
                        a.pending ? (
                          <Button size="sm" disabled>
                            신청함
                          </Button>
                        ) : (
                          <Button size="sm" variant="primary" data-id={a.id} onClick={requestJoin}>
                            가입 신청
                          </Button>
                        )
                      }
                    />
                  ))}
                </ul>
              );
            }}
          </Loaded>
        </div>
      )}

      {tab === "create" && (
        <Card className="p-4 sm:p-6">
          <form onSubmit={create} className="flex flex-col gap-4">
            <Field label="아지트 이름" data-f="name" value={form.name} onChange={onField} maxLength={20} />
            <TextArea label="소개" data-f="intro" value={form.intro} onChange={onField} rows={3} maxLength={100} />
            <p className="text-caption text-muted">만들면 초대 코드가 생겨요. 아지트 홈에서 확인할 수 있어요.</p>
            <Button type="submit" variant="primary" className="self-end">
              만들기
            </Button>
          </form>
        </Card>
      )}

      {tab === "code" && (
        <Card className="p-4 sm:p-6">
          <form onSubmit={joinByCode} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Field label="초대 코드" data-f="code" value={form.code} onChange={onField} placeholder="예: ABCD-1234" className="flex-1" autoCapitalize="characters" />
            <Button type="submit" variant="primary" icon={KeyRound} disabled={!form.code.trim()}>
              들어가기
            </Button>
          </form>
        </Card>
      )}
    </Screen>
  );
}

export function AzitHomeScreen() {
  return (
    <RequireLogin what="아지트">
      <AzitHomeView />
    </RequireLogin>
  );
}

function AzitHomeView() {
  const app = useApp();
  const { id } = useParams<{ id: string }>();
  const home = useLoad(() => api.azitHome(id), [id]);
  const [open, setOpen] = useState<string | null>(null);
  const [comment, setComment] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ title: "", body: "" });

  const update = (fn: (h: AzitHome) => AzitHome) => home.status === "ready" && home.setData((h) => (h ? fn(h) : h));
  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const pid = e.currentTarget.dataset.id!;
    setOpen((o) => (o === pid ? null : pid));
  };
  const onComment = (e: ChangeEvent<HTMLInputElement>) => {
    const pid = e.currentTarget.dataset.id!;
    setComment((c) => ({ ...c, [pid]: e.target.value }));
  };
  const sendComment = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const pid = e.currentTarget.dataset.id!;
    const text = (comment[pid] ?? "").trim();
    if (!text || !app.me) return;
    const me = app.me;
    update((h) => ({ ...h, posts: h.posts.map((p) => (p.id === pid ? { ...p, comments: [...p.comments, { id: `lc${p.comments.length}`, author: me, text, createdAt: new Date().toISOString(), mine: true }] } : p)) }));
    setComment((c) => ({ ...c, [pid]: "" }));
  };
  const handleRequest = (e: MouseEvent<HTMLButtonElement>) => {
    const rid = e.currentTarget.dataset.id;
    const ok = e.currentTarget.dataset.accept === "1";
    update((h) => ({ ...h, joinRequests: h.joinRequests.filter((r) => r.id !== rid), members: h.members + (ok ? 1 : 0) }));
    app.showToast(ok ? "가입을 받아들였어요." : "가입 신청을 거절했어요.");
  };
  const onField = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const f = e.currentTarget.dataset.f!;
    setForm((s) => ({ ...s, [f]: e.target.value }));
  };
  function post(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !app.me) return;
    const me = app.me;
    update((h) => ({ ...h, posts: [{ id: `lp${h.posts.length}`, author: me, title: form.title.trim(), body: form.body.trim(), pinned: false, createdAt: new Date().toISOString(), comments: [] }, ...h.posts] }));
    setForm({ title: "", body: "" });
  }
  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      app.showToast("초대 코드를 복사했어요.");
    } catch {
      app.showToast("복사하지 못했어요.");
    }
  }

  return (
    <Loaded load={home} rows={5}>
      {(h) => {
        if (!h) return <Empty title="아지트를 찾을 수 없어요" action={<LinkButton href="/azit">아지트 목록</LinkButton>} />;
        return (
          <Screen label="아지트 홈">
            <Card className="overflow-hidden">
              <div aria-hidden className={cx("h-20", tintMid[h.tint])} />
              <div className="flex flex-wrap items-end justify-between gap-3 p-4 sm:p-6">
                <div>
                  <h1 className="text-display-md font-normal">{h.name}</h1>
                  <p className="text-body-sm text-body">{h.intro}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-caption text-muted">
                    <Users aria-hidden size={14} />
                    {num(h.members)}명
                  </p>
                </div>
                {h.isOwner && h.inviteCode && (
                  <Button size="sm" icon={Copy} onClick={() => copyCode(h.inviteCode!)}>
                    초대 코드 <span className="font-mono">{h.inviteCode}</span>
                  </Button>
                )}
              </div>
            </Card>

            {!h.joined ? (
              <LockedNotice title="아지트 멤버만 볼 수 있어요" desc="가입 신청이 받아들여지면 글을 볼 수 있어요." />
            ) : (
              <>
                {h.isOwner && h.joinRequests.length > 0 && (
                  <section aria-labelledby="jr-title">
                    <SectionTitle>
                      <span id="jr-title">가입 신청 {h.joinRequests.length}</span>
                    </SectionTitle>
                    <Card>
                      <ul className="divide-y divide-line">
                        {h.joinRequests.map((r) => (
                          <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                            <Avatar user={r.user} size={32} />
                            <span className="min-w-0 flex-1 text-body-sm">
                              <span className="font-medium text-ink">{r.user.nickname}</span> <span className="text-muted">{affiliation(r.user)}</span>
                            </span>
                            <Button size="sm" data-id={r.id} data-accept="0" onClick={handleRequest}>
                              거절
                            </Button>
                            <Button size="sm" variant="primary" data-id={r.id} data-accept="1" onClick={handleRequest}>
                              수락
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  </section>
                )}

                {h.notice && (
                  <div className="flex gap-3 rounded-lg border border-line bg-orange-1 p-4">
                    <Pin aria-hidden size={18} className="mt-0.5 shrink-0 text-orange-8" />
                    <div>
                      <p className="text-label font-semibold text-orange-8">고정 공지</p>
                      <p className="text-title-sm font-semibold text-ink">{h.notice.title}</p>
                      <p className="text-body-sm text-body">{h.notice.body}</p>
                    </div>
                  </div>
                )}

                <Card className="p-4">
                  <form onSubmit={post} className="flex flex-col gap-3">
                    <Field label="새 글 제목" data-f="title" value={form.title} onChange={onField} />
                    <TextArea label="내용" data-f="body" value={form.body} onChange={onField} rows={3} />
                    <Button type="submit" variant="primary" className="self-end" disabled={!form.title.trim()}>
                      올리기
                    </Button>
                  </form>
                </Card>

                {h.posts.length === 0 ? (
                  <Empty title="아직 글이 없어요" desc="아지트의 첫 글을 남겨 보세요." />
                ) : (
                  <Card>
                    <ul className="divide-y divide-line">
                      {h.posts.map((p) => {
                        const expanded = open === p.id;
                        return (
                          <li key={p.id}>
                            <button type="button" data-id={p.id} onClick={toggle} aria-expanded={expanded} aria-controls={`ap-${p.id}`} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-canvas-soft">
                              <Avatar user={p.author} size={32} />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-body-sm font-semibold text-ink">{p.title}</span>
                                <span className="text-caption text-muted">
                                  {p.author.nickname} · {timeAgo(p.createdAt)} · 댓글 {p.comments.length}
                                </span>
                              </span>
                              <ChevronDown aria-hidden size={18} className={cx("shrink-0 text-muted transition-transform", expanded && "rotate-180")} />
                            </button>
                            {expanded && (
                              <div id={`ap-${p.id}`} className="flex flex-col gap-3 px-4 pb-4">
                                <p className="text-body-sm whitespace-pre-wrap text-body">{p.body}</p>
                                {p.comments.length > 0 && (
                                  <ul className="flex flex-col gap-2 rounded-md bg-canvas-soft p-3">
                                    {p.comments.map((c) => (
                                      <li key={c.id} className="text-body-sm">
                                        <span className="font-medium text-ink">{authorName(c.author)}</span> <span className="text-body">{c.text}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                                <form data-id={p.id} onSubmit={sendComment} className="flex gap-2">
                                  <label htmlFor={`apc-${p.id}`} className="sr-only">
                                    댓글
                                  </label>
                                  <input id={`apc-${p.id}`} data-id={p.id} value={comment[p.id] ?? ""} onChange={onComment} placeholder="댓글 달기" className={cx(inputClass, "h-9 text-body-sm")} />
                                  <Button type="submit" size="sm" icon={MessageCircle}>
                                    등록
                                  </Button>
                                </form>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                )}
              </>
            )}
          </Screen>
        );
      }}
    </Loaded>
  );
}

/* ───────── 14. 운호 타임캡슐 ───────── */

export function TimeCapsuleScreen() {
  return (
    <RequireLogin what="운호 타임캡슐">
      <TimeCapsule />
    </RequireLogin>
  );
}

function TimeCapsule() {
  const app = useApp();
  const caps = useLoad(() => api.capsules(), []);
  const friends = useLoad(() => api.friends(), []);
  const [form, setForm] = useState({ to: "me", year: String(GRAD_YEARS[3]), text: "" });

  const onField = (e: ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>) => {
    const f = e.currentTarget.dataset.f!;
    setForm((s) => ({ ...s, [f]: e.target.value }));
  };
  function seal(e: FormEvent) {
    e.preventDefault();
    if (!form.text.trim() || !app.me || caps.status !== "ready") return;
    const friend = friends.status === "ready" ? friends.data.find((f) => f.uid === form.to) : undefined;
    const year = Number(form.year);
    const cap: Capsule = {
      id: `ltc${Date.now()}`,
      to: form.to === "me" ? "me" : friend ?? "me",
      from: app.me,
      openYear: year,
      openAt: new Date(`${year}-02-10T09:00:00+09:00`).toISOString(),
      createdAt: new Date().toISOString(),
      opened: false,
    };
    caps.setData((l) => [cap, ...l]);
    setForm((s) => ({ ...s, text: "" }));
    app.showToast(`${year}년 졸업식 날 열리도록 봉인했어요.`);
  }

  const toName = (c: Capsule) => (c.to === "me" ? "나에게" : `${c.to.nickname}에게`);

  return (
    <Screen label="운호 타임캡슐">
      <ScreenHeader title="운호 타임캡슐" desc="졸업하는 해에 열리는 편지" />
      <Card className="p-4 sm:p-6">
        <form onSubmit={seal} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="받는 사람"
              data-f="to"
              value={form.to}
              onChange={onField}
              options={[{ value: "me", name: "나에게" }, ...(friends.status === "ready" ? friends.data.map((f) => ({ value: f.uid, name: `${f.nickname} (${affiliation(f)})` })) : [])]}
            />
            <Select label="열리는 해 (졸업 연도)" data-f="year" value={form.year} onChange={onField} options={GRAD_YEARS.map((y) => ({ value: y, name: `${y}년 졸업식` }))} />
          </div>
          <TextArea label="편지" data-f="text" value={form.text} onChange={onField} rows={6} maxLength={2000} placeholder="그때의 나(친구)에게 하고 싶은 말" />
          <p className="text-caption text-muted">봉인하면 열리는 날까지 아무도(나도) 읽을 수 없어요.</p>
          <Button type="submit" variant="primary" icon={Lock} className="self-end" disabled={!form.text.trim()}>
            봉인하기
          </Button>
        </form>
      </Card>

      <Loaded load={caps} rows={3}>
        {(l) => {
          const sealed = l.filter((c) => !c.opened);
          const opened = l.filter((c) => c.opened);
          return (
            <>
              <section aria-labelledby="sealed-title">
                <SectionTitle>
                  <span id="sealed-title">봉인된 캡슐 {sealed.length}</span>
                </SectionTitle>
                {sealed.length === 0 ? (
                  <Empty icon={Hourglass} title="봉인한 캡슐이 없어요" desc="위에서 첫 편지를 써 보세요." />
                ) : (
                  <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {sealed.map((c) => (
                      <li key={c.id} className="flex flex-col gap-3 rounded-lg border border-line bg-card p-5">
                        <div className="flex items-center justify-between">
                          <span className={cx("grid size-10 place-items-center rounded-full", tintBg.violet)}>
                            <Lock aria-hidden size={18} />
                          </span>
                          <span className="font-mono text-title-md text-ink">{dday(c.openAt)}</span>
                        </div>
                        <p className="text-title-sm font-semibold">{toName(c)}</p>
                        <p className="text-caption text-muted">
                          {c.openYear}년 졸업식에 열려요 · {timeAgo(c.createdAt)} 봉인
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section aria-labelledby="opened-title">
                <SectionTitle>
                  <span id="opened-title">열린 편지 {opened.length}</span>
                </SectionTitle>
                {opened.length === 0 ? (
                  <Empty icon={MailOpen} title="아직 열린 편지가 없어요" />
                ) : (
                  <ul className="grid grid-cols-1 gap-3">
                    {opened.map((c) => (
                      <li key={c.id}>
                        <Card className="flex flex-col gap-2 p-5">
                          <p className="text-caption text-muted">
                            {c.from.nickname}({affiliation(c.from)})이(가) {toName(c)} · {c.openYear}년에 열림
                          </p>
                          <p className="text-body-md leading-relaxed whitespace-pre-wrap text-ink">{c.text}</p>
                        </Card>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          );
        }}
      </Loaded>
    </Screen>
  );
}
