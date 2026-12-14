"use client";

import Link from "next/link";
import { BookOpenText, Hourglass, Lock, Megaphone, Music2, ShieldCheck, Tent, UserRound, UsersRound, VenetianMask } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { affiliation, authorName } from "@/lib/format";
import { useLoad } from "@/lib/hooks";
import { LANDING_PREVIEW } from "@/lib/mock-data";
import { FEATURES } from "../shell";
import { GalleryCard, PostRow } from "../common";
import { Avatar, Card, Empty, LinkButton, Loaded, Screen, SectionTitle, cx, tintBg } from "../ui";

export function HomeScreen() {
  const app = useApp();
  return app.loggedIn ? <Home /> : <Landing />;
}

/* ───────── 로그인 후 홈 ───────── */

function Home() {
  const app = useApp();
  const home = useLoad(() => api.home(), []);
  const me = app.me!;
  return (
    <Screen label="홈">
      <header>
        <p className="text-body-sm text-muted">{affiliation(me)}</p>
        <h1 className="text-display-md font-normal sm:text-display-lg">{me.nickname}님, 오늘도 반가워요</h1>
      </header>

      <nav aria-label="기능 바로가기">
        <ul className="flex flex-wrap justify-center gap-2 sm:grid sm:grid-cols-5">
          {FEATURES.map((f) => (
            <li key={f.href} className="basis-[calc((100%-16px)/3)]">
              <Link
                href={f.href}
                className="flex h-full flex-col items-center gap-2 rounded-lg border border-line bg-card px-2 py-4 text-center hover:border-line-strong"
              >
                <span aria-hidden className={cx("grid size-10 place-items-center rounded-full", tintBg[f.tint])}>
                  <f.icon size={20} />
                </span>
                <span className="text-caption font-medium break-keep text-ink sm:text-body-sm">{f.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section aria-labelledby="latest-title">
          <SectionTitle action={<Link href="/board" className="text-body-sm text-primary-text hover:underline">전체 보기</Link>}>
            <span id="latest-title">최신소식</span>
          </SectionTitle>
          <Loaded load={home} rows={4}>
            {(d) =>
              d.latest.length === 0 ? (
                <Empty title="아직 새 글이 없어요" action={<LinkButton href="/write" variant="primary">첫 글 쓰기</LinkButton>} />
              ) : (
                <Card>
                  <ul>{d.latest.map((p) => <PostRow key={p.id} post={p} />)}</ul>
                </Card>
              )
            }
          </Loaded>
        </section>

        <section aria-labelledby="best-title">
          <SectionTitle>
            <span id="best-title">실시간 BEST</span>
          </SectionTitle>
          <Loaded load={home} rows={4}>
            {(d) =>
              d.best.length === 0 ? (
                <Empty title="아직 BEST 글이 없어요" desc="하트를 많이 받은 글이 여기에 올라와요." />
              ) : (
                <Card>
                  <ol>{d.best.map((p, i) => <PostRow key={p.id} post={p} rank={i + 1} />)}</ol>
                </Card>
              )
            }
          </Loaded>
        </section>
      </div>

      <section aria-labelledby="gallery-title">
        <SectionTitle action={<Link href="/board?tab=photo" className="text-body-sm text-primary-text hover:underline">사진 게시판</Link>}>
          <span id="gallery-title">BEST 갤러리</span>
        </SectionTitle>
        <Loaded load={home} rows={2}>
          {(d) =>
            d.gallery.length === 0 ? (
              <Empty title="아직 사진이 없어요" />
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">{d.gallery.map((p) => <GalleryCard key={p.id} post={p} />)}</ul>
            )
          }
        </Loaded>
      </section>
    </Screen>
  );
}

/* ───────── 로그인 전: 소개(랜딩) ───────── */

const FEATURE_CARDS = [
  { icon: UserRound, title: "나만의 미니홈피", desc: "배경 사진, 프로필 음악, 방명록까지. 친구와 친밀도도 쌓여요." },
  { icon: UsersRound, title: "학교 게시판", desc: "공지·자유·질문·분실물·축제. 사진과 영상도 쓴 순서대로 올라가요." },
  { icon: BookOpenText, title: "선배들의 비밀 노트", desc: "졸업한 선배와 3학년이 남긴 공부 노트와 질문 답변." },
  { icon: Megaphone, title: "학생 청원·건의함", desc: "공감이 모이면 선생님이 공식 답변을 달아요." },
  { icon: Tent, title: "아지트", desc: "동아리, 스터디, 같은 반끼리. 초대 코드로 들어오는 작은 방." },
  { icon: Hourglass, title: "운호 타임캡슐", desc: "졸업하는 해에 열리는 편지를 나에게, 친구에게." },
];

const PROMISES = [
  { icon: ShieldCheck, title: "실명과 학번은 보이지 않아요", desc: "가입할 때 확인만 하고, 화면에는 닉네임과 '1학년 8반' 같은 소속만 보여요." },
  { icon: VenetianMask, title: "익명 글은 끝까지 익명", desc: "익명으로 쓴 글과 청원의 작성자는 누구에게나 '익명'으로 보여요." },
  { icon: Lock, title: "운호 사람만 들어와요", desc: "학생증이나 학교 비밀코드로 인증한 재학생·선생님·졸업생만 가입할 수 있어요." },
];

function Landing() {
  const pv = LANDING_PREVIEW;
  return (
    <Screen label="소개" className="gap-16 sm:gap-20">
      <section className="flex flex-col items-center gap-6 pt-4 text-center sm:pt-10">
        <span className="rounded-full bg-strong px-2.5 py-1 text-label font-semibold text-ink">운호고등학교 전용 커뮤니티</span>
        <h1 className="max-w-3xl text-[32px] leading-[1.15] font-normal tracking-[-0.9px] text-ink sm:text-display-xl md:text-display-mega">
          우리 학교 사람들만의
          <br />
          작은 미니홈피
        </h1>
        <p className="max-w-xl text-body-md text-body">
          운호고 재학생·선생님·졸업생만 가입할 수 있어요. 방명록을 남기고, 게시판에서 떠들고, 선배의 노트를 빌려 보세요.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <LinkButton href="/login?tab=signup" variant="ink" size="lg">
            학생증으로 가입하기
          </LinkButton>
          <LinkButton href="/login" variant="ghost" size="lg">
            이미 계정이 있어요 →
          </LinkButton>
        </div>
      </section>

      {/* 미니홈피 미리보기 카드 */}
      <div aria-label="미니홈피 미리보기" role="img" className="overflow-hidden rounded-lg border border-line bg-card">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
          <span aria-hidden className="size-2.5 rounded-full bg-strong" />
          <span aria-hidden className="size-2.5 rounded-full bg-strong" />
          <span aria-hidden className="size-2.5 rounded-full bg-strong" />
          <span className="ml-2 font-mono text-code text-muted">unho.world/u/{pv.owner.nickname}</span>
        </div>
        <div className="grid grid-cols-1 gap-2 p-2 md:grid-cols-[220px_minmax(0,1fr)_240px]">
          <div className="flex flex-col items-center gap-2 rounded-md bg-canvas-soft p-4 text-center">
            <Avatar user={pv.owner} size={64} />
            <p className="text-title-sm font-semibold text-ink">{pv.owner.nickname}</p>
            <p className="text-caption text-muted">{affiliation(pv.owner)}</p>
            <div className="mt-2 flex w-full items-center gap-2 rounded-md border border-line bg-card px-2.5 py-2 text-left">
              <Music2 aria-hidden size={14} className="shrink-0 text-primary-text" />
              <span className="truncate font-mono text-code text-body">
                {pv.music.title} · {pv.music.artist}
              </span>
            </div>
          </div>
          <div className="hidden flex-col gap-2 rounded-md bg-canvas-soft p-4 md:flex">
            <p className="text-label font-semibold text-muted">최근 게시글</p>
            {pv.posts.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 border-b border-line-soft pb-2 last:border-0">
                <span className="truncate text-body-sm text-ink">{p.title}</span>
                <span className="shrink-0 font-mono text-code text-muted">{authorName(p.author)}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2 rounded-md bg-canvas-soft p-4">
            <p className="text-label font-semibold text-muted">방명록</p>
            {pv.guestbook.map((g) => (
              <div key={g.id} className="flex items-start gap-2">
                <Avatar user={g.author} size={24} />
                <p className="text-body-sm text-body">
                  <span className="font-medium text-ink">{g.author.nickname}</span> {g.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section aria-labelledby="features-title" className="flex flex-col gap-6">
        <div className="text-center">
          <h2 id="features-title" className="text-display-md font-normal sm:text-display-lg">
            학교 생활이 다 들어 있어요
          </h2>
        </div>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_CARDS.map((f) => (
            <li key={f.title} className="rounded-lg border border-line bg-card p-6">
              <f.icon aria-hidden size={22} className="text-ink" />
              <h3 className="mt-3 text-title-md font-semibold text-ink">{f.title}</h3>
              <p className="mt-1 text-body-sm text-body">{f.desc}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="promise-title" className="grid grid-cols-1 gap-6 rounded-lg border border-line bg-canvas-soft p-6 sm:p-10 md:grid-cols-[1fr_2fr]">
        <h2 id="promise-title" className="text-display-sm font-normal sm:text-display-md">
          운호월드가
          <br className="hidden md:block" /> 지키는 약속
        </h2>
        <ul className="grid grid-cols-1 gap-5">
          {PROMISES.map((p) => (
            <li key={p.title} className="flex gap-3">
              <p.icon aria-hidden size={20} className="mt-0.5 shrink-0 text-ink" />
              <div>
                <h3 className="text-title-sm font-semibold text-ink">{p.title}</h3>
                <p className="text-body-sm text-body">{p.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col items-center gap-5 py-8 text-center sm:py-16">
        <h2 className="text-display-md font-normal sm:text-display-lg">지금 운호월드에 들어와 보세요</h2>
        <LinkButton href="/login?tab=signup" variant="primary" size="lg">
          회원가입
        </LinkButton>
      </section>
    </Screen>
  );
}
