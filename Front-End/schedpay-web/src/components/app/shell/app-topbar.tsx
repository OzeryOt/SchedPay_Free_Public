"use client";

import { Button } from "@/components/ui/button";
import { useLanguageContext } from "@/config/language/language-context";
import { motion } from "framer-motion";
import { Menu } from "lucide-react";
import { useShell } from "./app-shell";
import { ThemeToggle } from "./theme-toggle";
import * as React from "react";

export function AppTopbar() {
  const { setMobileOpen } = useShell();
  const { lang, setLang } = useLanguageContext();

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/55 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-350 items-center gap-2 px-4 md:px-8">
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden rounded-2xl border-border/60 bg-card/50 backdrop-blur hover:bg-accent/40"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex-1">
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-2 text-sm font-semibold tracking-tight"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: "oklch(from var(--primary) l c h / 1)" }}
            />
            Operational console
          </motion.div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as "en-EN" | "tr-TR")}
              className="rounded-2xl border border-border/60 bg-card/50 px-3 py-1 text-sm outline-none backdrop-blur transition-colors hover:bg-accent/40 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
            >
              <option value="en-EN">English</option>
              <option value="tr-TR">Türkçe</option>
            </select>
          </div>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
