"use client";

import { createContext, useCallback, useContext, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { ME } from "./mock-data";
import type { Me, Music, PostSummary, Role } from "./types";
import { BG_KEY, THEME_KEY } from "./theme-script";

/* ───────── 테마 ───────── */

export type ThemeKey = "modern" | "colorful" | "dark";
export type BackgroundKey = "solid" | "stripe";

export const THEME_LIST: { key: ThemeKey; name: string; desc: string }[] = [
  { key: "modern", name: "모던", desc: "크림색 바탕에 강조색 한 가지" },
  { key: "colorful", name: "컬러풀", desc: "하늘색 바탕의 파스텔" },
  { key: "dark", name: "다크 모드", desc: "어두운 바탕, 눈이 편한 밤" },
];

export const BACKGROUND_LIST: { key: BackgroundKey; name: string; desc: string }[] = [
  { key: "solid", name: "단색", desc: "테마 바탕색 그대로" },
  { key: "stripe", name: "핑크 스트라이프", desc: "분홍 사선 줄무늬" },
];

export const DEFAULT_THEME: ThemeKey = "modern";
export const DEFAULT_BACKGROUND: BackgroundKey = "solid";

function readAttr<T extends string>(name: string, allowed: readonly T[], fallback: T): T {
  const v = document.documentElement.getAttribute(name);
  return (allowed as readonly string[]).includes(v ?? "") ? (v as T) : fallback;
}

/* ───────── 컨텍스트 ───────── */

type Settings = { open: boolean; section: "theme" | "background" | "emoji" | "close" | "visibility" };

type AppState = {
  // 로그인
  me: Me | null;
  loggedIn: boolean;
  loggedOut: boolean;
  isTeacher: boolean;
  login: (role?: Role) => void;
  logout: () => void;
  updateMe: (fn: (m: Me) => Me) => void;

  // 테마
  theme: ThemeKey;
  themeOptions: { key: ThemeKey; name: string; desc: string; selected: boolean }[];
  pickTheme: (e: MouseEvent<HTMLElement>) => void;
  background: BackgroundKey;
  backgroundOptions: { key: BackgroundKey; name: string; desc: string; selected: boolean }[];
  pickBackground: (e: MouseEvent<HTMLElement>) => void;

  // 창
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
  chatOpen: boolean;
  setChatOpen: (v: boolean) => void;
  settings: Settings;
  openSettings: (section?: Settings["section"]) => void;
  closeSettings: () => void;
  sharePost: PostSummary | null;
  openShare: (p: PostSummary) => void;
  closeShare: () => void;
  musicEdit: { open: boolean; music?: Music };
  openMusic: (m?: Music) => void;
  closeMusic: () => void;
  toast: string | null;
  showToast: (t: string) => void;
};

const Ctx = createContext<AppState | null>(null);

const SESSION_KEY = "unho.session";

function meFor(role: Role): Me {
  if (role === "teacher") return { ...ME, role, grade: undefined, classNo: undefined };
  if (role === "alumni") return { ...ME, role, grade: undefined, classNo: undefined, gradYear: 2024 };
  return ME;
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  // 이 컴포넌트는 브라우저에서만 그려지므로 localStorage·document를 바로 읽어도 됩니다.
  const [me, setMe] = useState<Me | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? meFor((JSON.parse(raw) as { role: Role }).role) : null;
    } catch {
      return null;
    }
  });
  const [theme, setTheme] = useState<ThemeKey>(() => readAttr("data-theme", ["modern", "colorful", "dark"], DEFAULT_THEME));
  const [background, setBackground] = useState<BackgroundKey>(() =>
    readAttr("data-bg", ["solid", "stripe"], DEFAULT_BACKGROUND),
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>({ open: false, section: "theme" });
  const [sharePost, setSharePost] = useState<PostSummary | null>(null);
  const [musicEdit, setMusicEdit] = useState<{ open: boolean; music?: Music }>({ open: false });
  const [toast, setToast] = useState<string | null>(null);

  const login = useCallback((role: Role = "student") => {
    setMe(meFor(role));
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ role }));
    } catch {}
  }, []);
  const logout = useCallback(() => {
    setMe(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {}
  }, []);

  const applyTheme = useCallback((key: ThemeKey) => {
    document.documentElement.setAttribute("data-theme", key);
    setTheme(key);
    try {
      localStorage.setItem(THEME_KEY, key);
    } catch {}
  }, []);
  const applyBackground = useCallback((key: BackgroundKey) => {
    document.documentElement.setAttribute("data-bg", key);
    setBackground(key);
    try {
      localStorage.setItem(BG_KEY, key);
    } catch {}
  }, []);

  const pickTheme = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      const key = e.currentTarget.dataset.key as ThemeKey | undefined;
      if (key && THEME_LIST.some((t) => t.key === key)) applyTheme(key);
    },
    [applyTheme],
  );
  const pickBackground = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      const key = e.currentTarget.dataset.key as BackgroundKey | undefined;
      if (key && BACKGROUND_LIST.some((b) => b.key === key)) applyBackground(key);
    },
    [applyBackground],
  );

  const showToast = useCallback((t: string) => {
    setToast(t);
    window.setTimeout(() => setToast((cur) => (cur === t ? null : cur)), 2600);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      me,
      loggedIn: me !== null,
      loggedOut: me === null,
      isTeacher: me?.role === "teacher",
      login,
      logout,
      updateMe: (fn) => setMe((m) => (m ? fn(m) : m)),
      theme,
      themeOptions: THEME_LIST.map((t) => ({ ...t, selected: t.key === theme })),
      pickTheme,
      background,
      backgroundOptions: BACKGROUND_LIST.map((b) => ({ ...b, selected: b.key === background })),
      pickBackground,
      drawerOpen,
      setDrawerOpen,
      chatOpen,
      setChatOpen,
      settings,
      openSettings: (section = "theme") => {
        setDrawerOpen(false);
        setSettings({ open: true, section });
      },
      closeSettings: () => setSettings((s) => ({ ...s, open: false })),
      sharePost,
      openShare: setSharePost,
      closeShare: () => setSharePost(null),
      musicEdit,
      openMusic: (music) => setMusicEdit({ open: true, music }),
      closeMusic: () => setMusicEdit({ open: false }),
      toast,
      showToast,
    }),
    [me, login, logout, theme, pickTheme, background, pickBackground, drawerOpen, chatOpen, settings, sharePost, musicEdit, toast, showToast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppStateProvider");
  return v;
}
