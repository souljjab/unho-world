"use client";

import { useCallback, useEffect, useState } from "react";

export type Load<T> =
  | { status: "loading"; data: undefined; reload: () => void }
  | { status: "error"; data: undefined; error: string; reload: () => void }
  | { status: "ready"; data: T; reload: () => void; setData: (fn: (d: T) => T) => void };

/** 데이터 함수를 불러와 불러오는 중 / 오류 / 완료 상태를 돌려줍니다. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[]): Load<T> {
  const [state, setState] = useState<{ status: "loading" | "error" | "ready"; data?: T; error?: string }>({
    status: "loading",
  });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 새로 불러올 때 이전 결과를 지웁니다.
    setState({ status: "loading" });
    fn().then(
      (data) => alive && setState({ status: "ready", data }),
      (e: unknown) => alive && setState({ status: "error", error: e instanceof Error ? e.message : "오류가 났어요." }),
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback(
    (f: (d: T) => T) => setState((s) => (s.status === "ready" ? { ...s, data: f(s.data as T) } : s)),
    [],
  );

  if (state.status === "ready") return { status: "ready", data: state.data as T, reload, setData };
  if (state.status === "error") return { status: "error", data: undefined, error: state.error ?? "", reload };
  return { status: "loading", data: undefined, reload };
}

/** localStorage에 저장되는 상태 */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  const set = useCallback(
    (v: T) => {
      setValue(v);
      try {
        localStorage.setItem(key, JSON.stringify(v));
      } catch {}
    },
    [key],
  );
  return [value, set] as const;
}
