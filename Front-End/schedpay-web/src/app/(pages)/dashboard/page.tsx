"use client";

import { Button } from "@/components/ui/button";
import { apiClient } from "@/config/apiClient";
import {i18n} from "@/config/language/i18n";
import {useLanguageContext} from "@/config/language/language-context";
import { createElement, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { CalendarDays, CreditCard, Layers3, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { ApiError } from "@/config/apiClient";

type CardType = "money" | "count";
type PeriodKey = "today" | "thisWeek" | "thisMonth" | "thisYear";

type DashboardCard = {
  cardType: CardType;
  value: number;
  currency?: string;
  code: number;
  title: string;
};

type DashboardData = {
  today: DashboardCard[];
  thisWeek: DashboardCard[];
  thisMonth: DashboardCard[];
  thisYear: DashboardCard[];
  total: DashboardCard[];
};

type ApiResponse = {
  success: boolean;
  message: string;
  data: DashboardData;
};

function formatMoney(value: number, currency?: string) {
  const cur = currency || "TRY";
  try {
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: cur, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${value.toFixed(2)} ${cur}`;
  }
}

function formatCount(value: number) {
  return new Intl.NumberFormat("tr-TR").format(value);
}

const ICON_MAP: ReadonlyArray<{
  test: (c: DashboardCard) => boolean;
  icon: LucideIcon;
}> = [
  { test: (c) => c.cardType === "money", icon: CreditCard },
  { test: (c) => c.title.toLowerCase().includes("randevu"), icon: CalendarDays },
  { test: (c) => c.title.toLowerCase().includes("hizmet"), icon: Layers3 },
  { test: () => true, icon: TrendingUp }
];

function getIcon(card: DashboardCard): LucideIcon {
  return ICON_MAP.find((x) => x.test(card))!.icon;
}

function KpiCard({ item }: { item: DashboardCard }) {
  const reduce = useReducedMotion();
  const valueText = item.cardType === "money" ? formatMoney(item.value, item.currency) : formatCount(item.value);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      whileHover={reduce ? undefined : { y: -1 }}
    >
      <Card className="relative overflow-hidden rounded-2xl border bg-background/55 backdrop-blur-xl">
        <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />

        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-1">
          <CardTitle className="text-[11px] font-medium text-muted-foreground leading-tight">{item.title}</CardTitle>

          <div className="flex h-8 w-8 items-center justify-center rounded-xl border bg-background/50">
            {createElement(getIcon(item), { className: "h-3.5 w-3.5" })}
          </div>
        </CardHeader>

        <CardContent className="pt-0 pb-3">
          <div className="text-xl font-semibold leading-none tracking-tight">{valueText}</div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function TotalRow({ items }: { items: DashboardCard[] }) {
  const reduce = useReducedMotion();
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const normalized = items.slice(0, 4);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: 0.03 }}
      className="rounded-3xl border bg-background/55 p-4 backdrop-blur-xl"
    >
      <div className="mb-3 text-sm font-semibold tracking-tight">{t.total}</div>

      <div className="grid gap-3 md:grid-cols-4">
        {normalized.map((x) => (
          <div key={x.code} className="rounded-2xl border bg-background/40 p-3">
            <div className="text-xs text-muted-foreground">{x.title}</div>
            <div className="mt-1 text-base font-semibold">
              {x.cardType === "money" ? formatMoney(x.value, x.currency) : formatCount(x.value)}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-9 w-72 rounded-2xl" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-31 rounded-3xl" />
        ))}
      </div>

      <Skeleton className="h-40 rounded-3xl" />
    </div>
  );
}

export default function DashboardPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);
  const [tab, setTab] = useState<PeriodKey>("today");
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    const ac = apiClient.createAbortController();

    async function load() {
      setLoading(true);
      setErrorText(null);

      try {
        const json = await apiClient.get<ApiResponse>(
          {
            controller: "Dashboard",
            action: "GetDashboardList",
            loginHeader: true,
            timeoutMs: 20000,
            retry: { count: 1, delayMs: 500 },
            signal: ac.signal
          },
          undefined
        );

        if (!json.success) {
          const msg = json.message || t.dashboardLoadError;
          setErrorText(msg);
          toast.error(msg);
          return;
        }

        setData(json.data);
      } catch (e: unknown) {
        if (e instanceof DOMException && e.name === "AbortError") return;

        const msg = e instanceof ApiError ? e.message : t.dashboardLoadError;
        setErrorText(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    }

    void load();
    return () => ac.abort();
  }, [t]);

  const periodItems = useMemo(() => {
    if (!data) return [];
    return data[tab] || [];
  }, [data, tab]);

  if (loading && !data) return <DashboardSkeleton />;

  if (!data) {
    return (
      <div className="rounded-3xl border bg-background/55 p-4 backdrop-blur-xl">
        <div className="text-sm font-semibold">{t.dashboardLoadError}</div>
        <div className="mt-1 text-xs text-muted-foreground">
          {errorText ?? t.dashboardUnavailable}
        </div>

        <div className="mt-4">
          <Button
            variant="outline"
            className="rounded-2xl"
            onClick={() => window.location.reload()}
          >
            {t.retry}
          </Button>
        </div>
      </div>
    );
  }

  const remainder = periodItems.length % 3;
  const lgColsClass = remainder === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
        <div>
          <div className="text-xl font-semibold tracking-tight">{t.dashboard}</div>
          <div className="text-sm text-muted-foreground">{t.dashboardSubtitle}</div>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as PeriodKey)}>
          <TabsList className="grid w-full grid-cols-4 rounded-2xl md:w-105">
            <TabsTrigger value="today" className="rounded-xl text-xs">{t.today}</TabsTrigger>
            <TabsTrigger value="thisWeek" className="rounded-xl text-xs">{t.thisWeek}</TabsTrigger>
            <TabsTrigger value="thisMonth" className="rounded-xl text-xs">{t.thisMonth}</TabsTrigger>
            <TabsTrigger value="thisYear" className="rounded-xl text-xs">{t.thisYear}</TabsTrigger>
          </TabsList>
          <TabsContent value={tab} className="hidden" />
        </Tabs>
      </div>

      <div className={cn("grid gap-4", "sm:grid-cols-2", lgColsClass)}>
        {periodItems.map((x, i) => {
          const isLast = i === periodItems.length - 1;
          const spanFull = remainder === 1 && isLast;

          return (
            <div key={x.code} className={cn(spanFull && "lg:col-span-3")}>
              <KpiCard item={x} />
            </div>
          );
        })}
      </div>

      <TotalRow items={data.total} />
    </div>
  );
}
