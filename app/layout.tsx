import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { AppShell, ShellFallback } from "@/components/shell";
import { THEME_BOOT_SCRIPT } from "@/lib/theme-script";
import "./globals.css";

export const metadata: Metadata = {
  title: "운호월드",
  description: "운호고등학교 재학생·선생님·졸업생만 가입할 수 있는 학교 커뮤니티",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" data-theme="modern" data-bg="solid" suppressHydrationWarning>
      <head>
        {/* 저장된 테마를 화면을 그리기 전에 적용합니다(외부 스크립트 아님). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="antialiased">
        <Suspense fallback={<ShellFallback />}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
