"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type ChangeEvent,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { AlertTriangle, Inbox, Lock, RotateCw, ShieldAlert, X, type LucideIcon } from "lucide-react";
import type { Load } from "@/lib/hooks";
import type { Tint, UserRef } from "@/lib/types";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/* ───────── 버튼 ───────── */

type Variant = "primary" | "secondary" | "ghost" | "ink" | "danger";
type Size = "sm" | "md" | "lg";

const variantClass: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-active active:bg-primary-active",
  secondary: "bg-card text-ink border border-line-strong hover:bg-canvas-soft",
  ghost: "text-ink hover:bg-strong",
  ink: "bg-inverse text-on-inverse hover:opacity-90",
  danger: "bg-card text-error border border-line-strong hover:bg-canvas-soft",
};
const sizeClass: Record<Size, string> = {
  sm: "h-8 px-3 text-caption",
  md: "h-10 px-[18px] text-body-sm",
  lg: "h-11 px-5 text-body-sm",
};

export function buttonClass(variant: Variant = "secondary", size: Size = "md", extra?: string) {
  return cx(
    "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variantClass[variant],
    sizeClass[size],
    extra,
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  icon: Icon,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; icon?: LucideIcon }) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} {...rest}>
      {Icon && <Icon aria-hidden size={16} />}
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "secondary",
  size = "md",
  className,
  icon: Icon,
  children,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)}>
      {Icon && <Icon aria-hidden size={16} />}
      {children}
    </Link>
  );
}

/** 아이콘만 있는 버튼: label이 aria-label로 들어갑니다. */
export function IconButton({
  label,
  icon: Icon,
  badge,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; icon: LucideIcon; badge?: number }) {
  return (
    <button
      type="button"
      aria-label={badge ? `${label} ${badge}개` : label}
      className={cx(
        "relative inline-flex size-10 shrink-0 items-center justify-center rounded-md text-ink hover:bg-strong",
        className,
      )}
      {...rest}
    >
      <Icon aria-hidden size={20} />
      {badge ? <CountBadge n={badge} /> : null}
    </button>
  );
}

export function CountBadge({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className="absolute -top-0.5 -right-0.5 min-w-[18px] rounded-full bg-primary px-1 text-center text-[11px] leading-[18px] font-semibold text-on-primary"
    >
      {n > 99 ? "99+" : n}
    </span>
  );
}

/* ───────── 표면 ───────── */

export function Card({ className, children, as: As = "div" }: { className?: string; children: ReactNode; as?: "div" | "section" | "article" | "li" }) {
  return <As className={cx("rounded-lg border border-line bg-card", className)}>{children}</As>;
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full bg-strong px-2.5 py-1 text-label font-semibold text-ink", className)}>
      {children}
    </span>
  );
}

export const tintBg: Record<Tint, string> = {
  sky: "bg-sky-1 text-sky-8",
  orange: "bg-orange-1 text-orange-8",
  yellow: "bg-yellow-1 text-yellow-8",
  pink: "bg-pink-1 text-pink-8",
  mint: "bg-mint-1 text-mint-8",
  violet: "bg-violet-1 text-violet-8",
};
export const tintMid: Record<Tint, string> = {
  sky: "bg-sky-3",
  orange: "bg-orange-3",
  yellow: "bg-yellow-3",
  pink: "bg-pink-3",
  mint: "bg-mint-3",
  violet: "bg-violet-3",
};

export function Avatar({ user, size = 40 }: { user: UserRef | null; size?: number }) {
  const tint = user?.tint ?? "sky";
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      className={cx("inline-flex shrink-0 items-center justify-center rounded-full font-semibold", user ? tintBg[tint] : "bg-strong text-muted")}
    >
      {user ? user.nickname.slice(0, 1) : "?"}
    </span>
  );
}

/* ───────── 화면 틀 ───────── */

export function Screen({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <section data-screen-label={label} aria-label={label} className={cx("flex min-w-0 flex-col gap-6", className)}>
      {children}
    </section>
  );
}

export function ScreenHeader({ title, desc, actions }: { title: string; desc?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-display-md font-normal text-ink sm:text-display-lg">{title}</h1>
        {desc && <p className="mt-1 text-body-sm text-muted">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="text-display-sm font-normal text-ink">{children}</h2>
      {action}
    </div>
  );
}

/* ───────── 상태: 불러오는 중 / 빈 목록 / 오류 ───────── */

export function Loading({ rows = 3, label = "불러오는 중" }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-2">
      <span className="sr-only">{label}…</span>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-14 animate-pulse rounded-lg border border-line-soft bg-canvas-soft" />
      ))}
    </div>
  );
}

export function Empty({ title, desc, action, icon: Icon = Inbox }: { title: string; desc?: string; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line-strong bg-card px-4 py-10 text-center">
      <Icon aria-hidden size={28} className="text-muted" />
      <p className="text-title-sm font-semibold text-ink">{title}</p>
      {desc && <p className="max-w-sm text-body-sm text-muted">{desc}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 rounded-lg border border-line-strong bg-card px-4 py-10 text-center">
      <AlertTriangle aria-hidden size={28} className="text-error" />
      <p className="text-title-sm font-semibold text-ink">불러오지 못했어요</p>
      <p className="text-body-sm text-muted">{message || "잠시 후 다시 시도해 주세요."}</p>
      <Button className="mt-2" icon={RotateCw} onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}

/** 불러오기 상태에 따라 불러오는 중 / 오류 / 내용을 그립니다. */
export function Loaded<T>({ load, rows, children }: { load: Load<T>; rows?: number; children: (data: T) => ReactNode }) {
  if (load.status === "loading") return <Loading rows={rows} />;
  if (load.status === "error") return <ErrorState message={load.error} onRetry={load.reload} />;
  return <>{children(load.data)}</>;
}

export function LockedNotice({ title, desc }: { title: string; desc: string }) {
  return <Empty icon={Lock} title={title} desc={desc} />;
}

export function AbuseNotice() {
  return (
    <p className="flex items-start gap-2 rounded-md bg-canvas-soft px-3 py-2 text-caption text-body">
      <ShieldAlert aria-hidden size={16} className="mt-px shrink-0 text-muted" />
      욕설·비방은 신고되면 삭제될 수 있어요.
    </p>
  );
}

/* ───────── 탭 ───────── */

export function Tabs<K extends string>({
  label,
  tabs,
  value,
  onPick,
}: {
  label: string;
  tabs: { key: K; name: string; count?: number }[];
  value: K;
  onPick: (e: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <div role="tablist" aria-label={label} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
      {tabs.map((t) => {
        const on = t.key === value;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={on}
            data-key={t.key}
            onClick={onPick}
            className={cx(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-body-sm font-medium transition-colors",
              on ? "border-inverse bg-inverse text-on-inverse" : "border-line bg-card text-body hover:border-line-strong hover:text-ink",
            )}
          >
            {t.name}
            {typeof t.count === "number" && (
              <span className={cx("text-caption", on ? "text-on-inverse opacity-80" : "text-muted")}>{t.count.toLocaleString("ko-KR")}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Segmented<K extends string>({
  label,
  options,
  value,
  onPick,
  name,
}: {
  label: string;
  name: string;
  options: { key: K; name: string }[];
  value: K;
  onPick: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-body-sm font-medium text-ink">{label}</legend>
      <div className="inline-flex flex-wrap gap-1 rounded-md border border-line bg-canvas-soft p-1">
        {options.map((o) => (
          <label
            key={o.key}
            className={cx(
              "cursor-pointer rounded-sm px-3 py-1.5 text-body-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
              o.key === value ? "bg-card font-medium text-ink shadow-[0_0_0_1px_var(--color-line-strong)]" : "text-body",
            )}
          >
            <input type="radio" className="sr-only" name={name} value={o.key} data-key={o.key} checked={o.key === value} onChange={onPick} />
            {o.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ───────── 입력 ───────── */

export const inputClass =
  "h-11 w-full min-w-0 rounded-md border border-line-strong bg-card px-4 text-body-md text-ink placeholder:text-muted focus:border-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus disabled:bg-canvas-soft disabled:text-disabled";

export function Field({
  label,
  hint,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div className={cx("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-body-sm font-medium text-ink">
        {label}
      </label>
      <input id={id} className={inputClass} aria-describedby={hint ? `${id}-h` : undefined} {...rest} />
      {hint && (
        <p id={`${id}-h`} className="text-caption text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextArea({ label, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const id = useId();
  return (
    <div className={cx("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-body-sm font-medium text-ink">
        {label}
      </label>
      <textarea id={id} className={cx(inputClass, "h-auto min-h-28 py-3 leading-relaxed")} {...rest} />
    </div>
  );
}

export function Select({
  label,
  options,
  className,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: { value: string | number; name: string }[] }) {
  const id = useId();
  return (
    <div className={cx("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-body-sm font-medium text-ink">
        {label}
      </label>
      <select id={id} className={cx(inputClass, "appearance-auto pr-2")} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Switch({
  label,
  checked,
  onChange,
  desc,
  ...rest
}: { label: string; checked: boolean; onChange: (e: MouseEvent<HTMLButtonElement>) => void; desc?: string } & Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
>) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <span id={id} className="text-body-sm font-medium text-ink">
          {label}
        </span>
        {desc && <p className="text-caption text-muted">{desc}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={onChange}
        className={cx(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
          checked ? "border-primary bg-primary" : "border-line-strong bg-strong",
        )}
        {...rest}
      >
        <span
          aria-hidden
          className={cx(
            "absolute top-0.5 left-0.5 size-[18px] rounded-full transition-transform",
            checked ? "translate-x-5 bg-on-primary" : "bg-card",
          )}
        />
      </button>
    </div>
  );
}

/* ───────── 창(모달) ───────── */

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  side = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  side?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cx(
        "m-0 max-h-none max-w-none bg-transparent p-0 text-ink backdrop:bg-scrim",
        side ? "ml-auto h-dvh w-full sm:w-[420px]" : "mx-auto mt-auto h-auto w-full sm:my-auto sm:w-[480px]",
      )}
    >
      <div
        className={cx(
          "flex flex-col border border-line bg-card",
          side ? "h-full" : "max-h-[90dvh] rounded-t-xl sm:rounded-xl",
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-3">
          <h2 id={titleId} className="text-title-md font-semibold">
            {title}
          </h2>
          <IconButton label="닫기" icon={X} onClick={onClose} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </dialog>
  );
}

/* ───────── 사진·영상 ───────── */

export function PhotoBox({ src, alt, tint = "sky", className, children }: { src?: string; alt: string; tint?: Tint; className?: string; children?: ReactNode }) {
  return (
    <div className={cx("relative overflow-hidden rounded-lg border border-line", !src && tintMid[tint], className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- 사용자가 올린 사진은 크기를 알 수 없어 img를 씁니다.
        <img src={src} alt={alt} className="photo absolute inset-0 size-full object-cover" />
      ) : (
        <span role="img" aria-label={alt} className="photo absolute inset-0 grid place-items-center px-3 text-center text-caption text-ink opacity-70">
          {alt}
        </span>
      )}
      {children}
    </div>
  );
}

export function Toast({ text }: { text: string | null }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      {text && <div className="rounded-md bg-inverse px-4 py-2.5 text-body-sm text-on-inverse">{text}</div>}
    </div>
  );
}

export function Intimacy({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`친밀도 5단계 중 ${level}단계`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} aria-hidden className={cx("size-2 rounded-full", i <= level ? "bg-primary" : "bg-strong")} />
      ))}
    </span>
  );
}
