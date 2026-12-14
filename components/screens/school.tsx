"use client";

import { useState, type ChangeEvent, type MouseEvent } from "react";
import { CalendarCheck, Coins, Gift, Music2, Palette, RotateCw, Sparkles, Trophy } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { api } from "@/lib/api";
import { affiliation, num, timeAgo } from "@/lib/format";
import { useLoad } from "@/lib/hooks";
import type { ShopItem } from "@/lib/types";
import { RequireLogin } from "../shell";
import { Avatar, Button, Card, Empty, Loaded, Modal, Screen, ScreenHeader, SectionTitle, Select, cx } from "../ui";

/* ───────── 9. 시간표 ───────── */

export function TimetableScreen() {
  return (
    <RequireLogin what="시간표">
      <TimetableView />
    </RequireLogin>
  );
}

function nowHM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function TimetableView() {
  const app = useApp();
  const me = app.me!;
  const hasClass = Boolean(me.grade && me.classNo);
  const [sel, setSel] = useState({ grade: me.grade ?? 1, classNo: me.classNo ?? 1 });
  const table = useLoad(() => api.timetable(sel.grade, sel.classNo), [sel.grade, sel.classNo]);

  const onField = (e: ChangeEvent<HTMLSelectElement>) => {
    const f = e.currentTarget.dataset.f as "grade" | "classNo";
    setSel((s) => ({ ...s, [f]: Number(e.target.value) }));
  };
  const isMyClass = sel.grade === me.grade && sel.classNo === me.classNo;
  const todayIdx = new Date().getDay() - 1; // 월=0 … 금=4
  const hm = nowHM();

  return (
    <Screen label="시간표">
      <ScreenHeader
        title="시간표"
        desc={`${sel.grade}학년 ${sel.classNo}반${isMyClass ? " · 내 반" : ""}`}
        actions={
          <Button icon={RotateCw} onClick={table.reload}>
            새로고침
          </Button>
        }
      />
      <div className="flex flex-wrap items-end gap-3">
        <Select label="학년" data-f="grade" value={sel.grade} onChange={onField} className="w-28" options={[1, 2, 3].map((g) => ({ value: g, name: `${g}학년` }))} />
        <Select label="반" data-f="classNo" value={sel.classNo} onChange={onField} className="w-28" options={Array.from({ length: 10 }, (_, i) => ({ value: i + 1, name: `${i + 1}반` }))} />
        {hasClass && (
          <Button onClick={() => setSel({ grade: me.grade!, classNo: me.classNo! })} disabled={isMyClass}>
            내 반 보기
          </Button>
        )}
      </div>
      <Loaded load={table} rows={5}>
        {(t) => {
          if (t.cells.length === 0) return <Empty icon={CalendarCheck} title="아직 시간표가 없어요" desc="학교에서 시간표를 받으면 여기에 보여요." />;
          const currentPeriod = todayIdx >= 0 && todayIdx < t.days.length ? t.periods.find((p) => hm >= p.start && hm <= p.end)?.no : undefined;
          return (
            <div className="flex flex-col gap-3">
              {t.isSample && (
                <p role="note" className="rounded-md border border-line bg-yellow-1 px-3 py-2 text-body-sm text-yellow-8">
                  예시 시간표예요. 학교에서 실제 시간표를 받으면 바뀌어요.
                </p>
              )}
              <Card className="overflow-hidden">
                <table className="w-full table-fixed border-collapse text-center text-caption sm:text-body-sm">
                  <caption className="sr-only">
                    {t.grade}학년 {t.classNo}반 시간표
                  </caption>
                  <thead>
                    <tr className="border-b border-line bg-canvas-soft">
                      <th scope="col" className="w-12 py-2 font-medium text-muted sm:w-20">
                        교시
                      </th>
                      {t.days.map((d, i) => (
                        <th key={d} scope="col" className={cx("py-2 font-semibold", i === todayIdx ? "bg-orange-1 text-primary-text" : "text-ink")}>
                          {d}
                          {i === todayIdx && <span className="sr-only"> (오늘)</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {t.periods.map((p, pi) => {
                      const now = p.no === currentPeriod;
                      return (
                        <tr key={p.no} className="border-b border-line last:border-0">
                          <th scope="row" className="py-2.5 font-normal text-muted">
                            <span className="block font-semibold text-ink">{p.no}</span>
                            <span className="hidden font-mono text-[11px] sm:block">{p.start}</span>
                          </th>
                          {t.days.map((d, di) => {
                            const s = t.cells[di]?.[pi] ?? "";
                            const isNow = now && di === todayIdx;
                            return (
                              <td key={d} className={cx("px-0.5 py-2.5 break-all", di === todayIdx && "bg-orange-1", isNow && "font-semibold text-primary-text outline-2 -outline-offset-2 outline-primary")}>
                                {s || <span className="text-muted"><span aria-hidden>–</span><span className="sr-only">수업 없음</span></span>}
                                {isNow && <span className="sr-only"> (지금 수업 중)</span>}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Card>
              {currentPeriod && <p className="text-body-sm text-body">지금은 {currentPeriod}교시예요.</p>}
            </div>
          );
        }}
      </Loaded>
    </Screen>
  );
}

/* ───────── 10. 운호 포인트 ───────── */

const SHOP_ICON = { skin: Palette, gacha: Gift, bgm: Music2 };

export function PointsScreen() {
  return (
    <RequireLogin what="운호 포인트">
      <Points />
    </RequireLogin>
  );
}

function Points() {
  const app = useApp();
  const info = useLoad(() => api.points(), []);
  const [gacha, setGacha] = useState<{ open: boolean; result: string | null; loading: boolean }>({ open: false, result: null, loading: false });

  function spend(text: string, amount: number) {
    if (info.status !== "ready") return;
    info.setData((d) => ({
      ...d,
      balance: d.balance + amount,
      history: [{ id: `lh${d.history.length}`, text, amount, createdAt: new Date().toISOString() }, ...d.history],
    }));
  }
  function checkIn() {
    if (info.status !== "ready" || info.data.checkedToday) return;
    info.setData((d) => ({ ...d, checkedToday: true, streak: d.streak + 1 }));
    spend("출석체크", 10);
    app.showToast("출석체크 완료! 10포인트를 받았어요.");
  }
  async function buy(e: MouseEvent<HTMLButtonElement>) {
    if (info.status !== "ready") return;
    const item = info.data.shop.find((s) => s.id === e.currentTarget.dataset.id) as ShopItem;
    if (info.data.balance < item.price) return;
    spend(`${item.name} 구매`, -item.price);
    if (item.kind === "gacha") {
      setGacha({ open: true, result: null, loading: true });
      try {
        const r = await api.gacha();
        setGacha({ open: true, result: r, loading: false });
      } catch {
        spend(`${item.name} 환불`, item.price);
        setGacha({ open: true, result: null, loading: false });
      }
    } else if (item.kind === "bgm") {
      app.updateMe((m) => ({ ...m, bgmSlots: m.bgmSlots + 1 }));
      app.showToast("BGM 슬롯이 1개 늘었어요.");
    } else app.showToast(`${item.name}을(를) 샀어요. 마이페이지에 적용돼요.`);
  }

  return (
    <Screen label="운호 포인트">
      <ScreenHeader title="운호 포인트" />
      <Loaded load={info} rows={4}>
        {(d) => (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1 rounded-lg bg-inverse p-6 text-on-inverse">
                <span className="text-body-sm opacity-80">내 포인트</span>
                <span className="font-mono text-display-lg">{num(d.balance)} P</span>
              </div>
              <Card className="flex flex-col justify-between gap-3 p-6">
                <div>
                  <p className="text-title-md font-semibold">출석체크</p>
                  <p className="text-body-sm text-muted">{d.streak}일 연속 출석 중</p>
                </div>
                <Button variant="primary" icon={CalendarCheck} onClick={checkIn} disabled={d.checkedToday}>
                  {d.checkedToday ? "오늘 출석 완료" : "출석체크 하기 (+10)"}
                </Button>
              </Card>
            </div>

            <section aria-labelledby="shop-title">
              <SectionTitle>
                <span id="shop-title">상점</span>
              </SectionTitle>
              {d.shop.length === 0 ? (
                <Empty title="지금은 파는 물건이 없어요" />
              ) : (
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {d.shop.map((s) => {
                    const Icon = SHOP_ICON[s.kind];
                    const short = d.balance < s.price;
                    return (
                      <li key={s.id} className="flex flex-col gap-3 rounded-lg border border-line bg-card p-5">
                        <Icon aria-hidden size={22} className="text-ink" />
                        <div className="flex-1">
                          <p className="text-title-sm font-semibold">{s.name}</p>
                          <p className="text-body-sm text-body">{s.desc}</p>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-code text-ink">{num(s.price)} P</span>
                          <Button size="sm" variant={short ? "secondary" : "primary"} data-id={s.id} onClick={buy} disabled={short}>
                            {short ? "포인트 부족" : s.kind === "gacha" ? "뽑기" : "사기"}
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <section aria-labelledby="ways-title">
                <SectionTitle>
                  <span id="ways-title">포인트 모으는 방법</span>
                </SectionTitle>
                <Card>
                  <ul className="divide-y divide-line">
                    {d.ways.map((w) => (
                      <li key={w.id} className="flex items-center justify-between gap-3 px-4 py-3 text-body-sm">
                        <span className="text-body">{w.text}</span>
                        <span className="shrink-0 font-mono text-code text-success">{w.amount}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </section>
              <section aria-labelledby="weekly-title">
                <SectionTitle>
                  <span id="weekly-title" className="inline-flex items-center gap-2">
                    <Trophy aria-hidden size={18} /> 이주의 운호인
                  </span>
                </SectionTitle>
                {d.weekly.length === 0 ? (
                  <Empty title="이번 주 집계가 아직 없어요" />
                ) : (
                  <Card>
                    <ol className="divide-y divide-line">
                      {d.weekly.map((u, i) => (
                        <li key={u.uid} className="flex items-center gap-3 px-4 py-3">
                          <span className={cx("w-5 text-right font-mono text-code", i === 0 ? "text-primary-text" : "text-muted")}>{i + 1}</span>
                          <Avatar user={u} size={32} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-body-sm font-medium">{u.nickname}</span>
                            <span className="text-caption text-muted">{affiliation(u)}</span>
                          </span>
                          <span className="font-mono text-code text-body">{num(u.points)} P</span>
                        </li>
                      ))}
                    </ol>
                  </Card>
                )}
              </section>
            </div>

            <section aria-labelledby="history-title">
              <SectionTitle>
                <span id="history-title">포인트 내역</span>
              </SectionTitle>
              {d.history.length === 0 ? (
                <Empty icon={Coins} title="아직 내역이 없어요" desc="출석체크로 첫 포인트를 받아 보세요." />
              ) : (
                <Card>
                  <ul className="divide-y divide-line">
                    {d.history.map((h) => (
                      <li key={h.id} className="flex items-center justify-between gap-3 px-4 py-3">
                        <span className="min-w-0">
                          <span className="block truncate text-body-sm text-ink">{h.text}</span>
                          <span className="text-caption text-muted">{timeAgo(h.createdAt)}</span>
                        </span>
                        <span className={cx("shrink-0 font-mono text-code", h.amount > 0 ? "text-success" : "text-error")}>
                          {h.amount > 0 ? "+" : ""}
                          {num(h.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </section>
          </>
        )}
      </Loaded>

      <Modal open={gacha.open} onClose={() => setGacha({ open: false, result: null, loading: false })} title="뽑기 결과">
        <div className="flex flex-col items-center gap-3 py-6 text-center" aria-live="polite">
          {gacha.loading ? (
            <p className="text-body-sm text-muted">뽑는 중…</p>
          ) : gacha.result ? (
            <>
              <Sparkles aria-hidden size={32} className="text-primary-text" />
              <p className="text-display-sm">{gacha.result}</p>
              <p className="text-body-sm text-body">나만의 이모티콘에 넣어 뒀어요.</p>
              <Button onClick={() => { setGacha({ open: false, result: null, loading: false }); app.openSettings("emoji"); }}>이모티콘 보기</Button>
            </>
          ) : (
            <p className="text-body-sm text-error">뽑기에 실패했어요. 포인트는 돌려드릴게요.</p>
          )}
        </div>
      </Modal>
    </Screen>
  );
}
