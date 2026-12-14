"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent, type MouseEvent } from "react";
import { IdCard, KeyRound, ShieldCheck, Smartphone } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { affiliation } from "@/lib/format";
import { useLoad, useStored } from "@/lib/hooks";
import type { Role } from "@/lib/types";
import { Avatar, Button, Card, Field, LinkButton, Screen, Segmented, Select, Tabs, cx } from "../ui";

type Mode = "login" | "signup";
type Method = "card" | "code";

const EMPTY = { id: "", password: "", name: "", studentNo: "", kind: "student", code: "", nickname: "" };

export function LoginScreen() {
  const app = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const mode: Mode = params.get("tab") === "signup" ? "signup" : "login";
  const [method, setMethod] = useState<Method>("card");
  const [form, setForm] = useState(EMPTY);
  const [remember, setRemember] = useState(true);
  const [quick, setQuick] = useStored("unho.quickLogin", false);
  const saved = useLoad(() => (quick ? api.savedAccount() : Promise.resolve(null)), [quick]);
  const [error, setError] = useState<string | null>(null);

  if (app.loggedIn) {
    return (
      <Screen label="로그인">
        <Card className="flex flex-col items-center gap-3 p-8 text-center">
          <p className="text-title-md font-semibold">{app.me!.nickname}님으로 로그인되어 있어요.</p>
          <div className="flex gap-2">
            <LinkButton href="/" variant="primary">
              홈으로
            </LinkButton>
            <Button onClick={app.logout}>로그아웃</Button>
          </div>
        </Card>
      </Screen>
    );
  }

  const isTeacherKind = form.kind === "teacher";
  const notTeacherKind = !isTeacherKind;

  const pickMode = (e: MouseEvent<HTMLButtonElement>) => {
    setError(null);
    router.replace(e.currentTarget.dataset.key === "signup" ? "/login?tab=signup" : "/login");
  };
  const pickMethod = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setMethod(e.currentTarget.dataset.key as Method);
  };
  const onField = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const f = e.currentTarget.dataset.f as keyof typeof EMPTY;
    setForm((s) => ({ ...s, [f]: e.target.value }));
  };

  function finish(role: Role) {
    if (remember) setQuick(true);
    app.login(role);
    router.push("/");
  }
  function onLogin(e: FormEvent) {
    e.preventDefault();
    if (!form.id.trim() || !form.password) return setError("아이디와 비밀번호를 넣어 주세요.");
    finish("student");
  }
  function onSignup(e: FormEvent) {
    e.preventDefault();
    const needNo = method === "card" || notTeacherKind;
    if (!form.name.trim() || (needNo && !form.studentNo.trim())) return setError(needNo ? "이름과 학번을 넣어 주세요." : "이름을 넣어 주세요.");
    if (method === "code" && !form.code.trim()) return setError("학교 비밀코드를 넣어 주세요.");
    if (!form.nickname.trim() || !form.id.trim() || form.password.length < 8) return setError("닉네임, 아이디, 8자 이상 비밀번호를 넣어 주세요.");
    finish(method === "code" ? (form.kind as Role) : "student");
  }

  return (
    <Screen label={mode === "signup" ? "회원가입" : "로그인"} className="mx-auto w-full max-w-lg">
      <header className="text-center">
        <h1 className="text-display-md font-normal sm:text-display-lg">{mode === "signup" ? "운호월드 가입하기" : "운호월드 로그인"}</h1>
        <p className="mt-1 text-body-sm text-muted">운호고 재학생·선생님·졸업생만 가입할 수 있어요.</p>
      </header>

      <Tabs label="로그인 또는 회원가입" tabs={[{ key: "login" as const, name: "로그인" }, { key: "signup" as const, name: "회원가입" }]} value={mode} onPick={pickMode} />

      {mode === "login" && saved.status === "ready" && saved.data && (
        <Card className="flex items-center gap-3 p-4">
          <Avatar user={saved.data} size={44} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-caption text-muted">
              <Smartphone aria-hidden size={13} />이 기기 간편 로그인
            </p>
            <p className="truncate text-title-sm font-semibold">
              {saved.data.nickname} <span className="text-body-sm font-normal text-muted">{affiliation(saved.data)}</span>
            </p>
          </div>
          <Button variant="primary" onClick={() => finish(saved.data!.role)}>
            계속하기
          </Button>
        </Card>
      )}

      <Card className="p-5 sm:p-6">
        {mode === "login" ? (
          <form onSubmit={onLogin} className="flex flex-col gap-4" noValidate>
            <Field label="아이디" data-f="id" value={form.id} onChange={onField} autoComplete="username" />
            <Field label="비밀번호" type="password" data-f="password" value={form.password} onChange={onField} autoComplete="current-password" />
            <RememberBox checked={remember} onChange={setRemember} />
            {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
            <Button type="submit" variant="primary" size="lg">
              로그인
            </Button>
          </form>
        ) : (
          <form onSubmit={onSignup} className="flex flex-col gap-4" noValidate>
            <Segmented
              label="인증 방법"
              name="method"
              value={method}
              onPick={pickMethod}
              options={[
                { key: "card", name: "학생증 인증" },
                { key: "code", name: "학교 비밀코드" },
              ]}
            />
            <div className="flex flex-col gap-4 rounded-md border border-line bg-canvas-soft p-4">
              <p className="flex items-center gap-2 text-body-sm font-medium text-ink">
                {method === "card" ? <IdCard aria-hidden size={16} /> : <KeyRound aria-hidden size={16} />}
                {method === "card" ? "학생증에 적힌 이름과 학번" : "학교에서 받은 비밀코드"}
              </p>
              {method === "code" && (
                <>
                  <Select
                    label="구분"
                    data-f="kind"
                    value={form.kind}
                    onChange={onField}
                    options={[
                      { value: "student", name: "재학생" },
                      { value: "teacher", name: "선생님" },
                      { value: "alumni", name: "졸업생" },
                    ]}
                  />
                  <Field label="학교 비밀코드" data-f="code" value={form.code} onChange={onField} autoComplete="off" />
                </>
              )}
              <Field label="실명" data-f="name" value={form.name} onChange={onField} autoComplete="name" />
              {(method === "card" || notTeacherKind) && <Field label="학번" data-f="studentNo" value={form.studentNo} onChange={onField} inputMode="numeric" autoComplete="off" />}
              <p className="flex items-start gap-2 text-caption text-body">
                <ShieldCheck aria-hidden size={14} className="mt-0.5 shrink-0 text-success" />
                실명{method === "card" || notTeacherKind ? "과 학번" : ""}은 인증에만 쓰고 어디에도 보이지 않아요. 화면에는 닉네임과 소속(예: 1학년 8반)만 보여요.
              </p>
            </div>
            <Field label="닉네임" data-f="nickname" value={form.nickname} onChange={onField} maxLength={12} hint="다른 사람에게 보이는 이름이에요." />
            <Field label="아이디" data-f="id" value={form.id} onChange={onField} autoComplete="username" />
            <Field label="비밀번호" type="password" data-f="password" value={form.password} onChange={onField} autoComplete="new-password" hint="8자 이상" />
            <RememberBox checked={remember} onChange={setRemember} />
            {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
            <Button type="submit" variant="primary" size="lg">
              가입하기
            </Button>
          </form>
        )}
      </Card>
    </Screen>
  );
}

function RememberBox({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={cx("flex cursor-pointer items-center gap-2 text-body-sm text-body")}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-primary" />
      이 기기에서 간편 로그인 사용
    </label>
  );
}
