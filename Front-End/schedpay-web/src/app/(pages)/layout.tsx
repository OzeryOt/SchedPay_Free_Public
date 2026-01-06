"use client";

import RequireAuth from "@/components/auth/RequireAuth";
import { AppShell } from "@/components/app/shell/app-shell";

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
    </RequireAuth>
  );
}
