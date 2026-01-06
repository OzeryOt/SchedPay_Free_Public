"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import { AppSidebar } from "./app-sidebar";
import { AppTopbar } from "./app-topbar";

type ShellContextValue = {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
};

const ShellContext = createContext<ShellContextValue | null>(null);

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("ShellContext missing");
  return ctx;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const value = useMemo(
    () => ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }),
    [collapsed, mobileOpen]
  );

  return (
    <ShellContext.Provider value={value}>
      <div className="min-h-dvh bg-background text-foreground">
        <div className="pointer-events-none fixed inset-0 -z-10 opacity-90">
          <div
            className="absolute -top-24 left-[-10%] h-96 w-96 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, oklch(from var(--primary) l c h / 0.22), transparent 60%)",
            }}
          />
          <div
            className="absolute -top-24 right-[-10%] h-112 w-md rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, oklch(from var(--accent) l c h / 0.20), transparent 60%)",
            }}
          />
          <div
            className="absolute -bottom-40 left-[18%] h-128 w-lg rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, oklch(from var(--ring) l c h / 0.16), transparent 60%)",
            }}
          />
        </div>

        <AppSidebar />

        <div
          className={[
            "min-h-dvh transition-[padding] duration-200",
            collapsed ? "lg:pl-21" : "lg:pl-76",
          ].join(" ")}
        >
          <AppTopbar />

          <main className="px-4 py-5 md:px-8 md:py-8">
            <div className="mx-auto w-full max-w-350">{children}</div>
          </main>
        </div>
      </div>
    </ShellContext.Provider>
  );
}
