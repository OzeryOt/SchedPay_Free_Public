"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";

import { apiClient, ApiError } from "@/config/apiClient";
import { usePagination } from "@/hooks/usePagination";
import { SuccessModel } from "@/models/api-response/successModel";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import { Search, RefreshCcw, SlidersHorizontal, CheckCircle2, Activity, TrendingUp } from "lucide-react";

type ServiceListItemDto = {
  key: string;
  name: string;
  price: number;
  totalCount: number;
  confirmTotalCount: number;
  isActive: boolean;
};

function fmtMoneyTRY(n: number) {
  try {
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(n ?? 0);
  } catch {
    return `${Number(n ?? 0).toFixed(2)} TL`;
  }
}

const PAGE_SIZES = [10, 20, 50] as const;
type PageSize = (typeof PAGE_SIZES)[number];

const inputCls =
  "h-10 rounded-2xl bg-background/60 border-border/60 " +
  "focus-visible:ring-2 focus-visible:ring-ring/60 " +
  "dark:bg-background/40 dark:border-border/50";

function MetricCard({
                      title,
                      value,
                      hint,
                      icon,
                      badge,
                    }: {
  title: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4",
        "bg-background/55 backdrop-blur-xl",
        "shadow-sm shadow-black/5 dark:shadow-black/30"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">{title}</div>
          <div className="text-lg font-semibold tracking-tight">{value}</div>
          {hint ? <div className="text-xs text-muted-foreground">{hint}</div> : null}
        </div>
        <div className="flex items-center gap-2">
          {badge}
          {icon ? (
            <div className="grid h-9 w-9 place-items-center rounded-2xl border bg-background/40 text-muted-foreground">
              {icon}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function ServiceListPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const [loading, setLoading] = React.useState(true);
  const [rows, setRows] = React.useState<ServiceListItemDto[]>([]);

  const [q, setQ] = React.useState("");
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState<PageSize>(10);

  const [savingKeys, setSavingKeys] = React.useState<Set<string>>(new Set());

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const ac = apiClient.createAbortController();
      const res = await apiClient.get<ServiceListItemDto[]>({
        controller: "Service",
        action: "GetAll",
        loginHeader: true,
        timeoutMs: 20000,
        retry: { count: 1, delayMs: 600 },
        signal: ac.signal,
      });

      setRows(Array.isArray(res) ? res : []);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : t.servicesLoadError;
      toast.error(msg);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [t.servicesLoadError]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const filtered = React.useMemo(() => {
    const term = q.trim().toLocaleLowerCase("tr-TR");

    const min = minPrice.trim() ? Number(minPrice.replace(",", ".")) : null;
    const max = maxPrice.trim() ? Number(maxPrice.replace(",", ".")) : null;

    const hasMin = min !== null && !Number.isNaN(min);
    const hasMax = max !== null && !Number.isNaN(max);

    return rows.filter((x) => {
      if (term) {
        const hit = (x.name ?? "").toLocaleLowerCase("tr-TR").includes(term);
        if (!hit) return false;
      }
      if (hasMin && Number(x.price) < (min as number)) return false;
      if (hasMax && Number(x.price) > (max as number)) return false;
      return true;
    });
  }, [rows, q, minPrice, maxPrice]);

  const kpis = React.useMemo(() => {
    const totalCount = filtered.length;
    const totalUsage = filtered.reduce((s, x) => s + (Number(x.totalCount) || 0), 0);
    const totalConfirm = filtered.reduce((s, x) => s + (Number(x.confirmTotalCount) || 0), 0);
    const sumPrice = filtered.reduce((s, x) => s + (Number(x.price) || 0), 0);
    const avgPrice = totalCount === 0 ? 0 : sumPrice / totalCount;
    const activeCount = filtered.filter((x) => x.isActive).length;

    return { totalCount, totalUsage, totalConfirm, avgPrice, activeCount };
  }, [filtered]);

  const clearFilters = React.useCallback(() => {
    setQ("");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  }, []);

  React.useEffect(() => {
    setPage(1);
  }, [q, minPrice, maxPrice, pageSize]);

  const { totalPages, safePage, startIndex, endIndexExclusive, paged } = usePagination(filtered, page, pageSize);

  React.useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const pageMeta = React.useMemo(() => {
    const total = filtered.length;
    const from = total === 0 ? 0 : startIndex + 1;
    const to = Math.min(endIndexExclusive, total);
    return { total, from, to };
  }, [filtered.length, startIndex, endIndexExclusive]);

  const toggleIsActive = async (rowKey: string, next: boolean) => {
    if (savingKeys.has(rowKey)) return;

    const prev = rows.find((x) => x.key === rowKey)?.isActive;

    setRows((curr) => curr.map((x) => (x.key === rowKey ? { ...x, isActive: next } : x)));
    setSavingKeys((s) => new Set([...s, rowKey]));

    const ac = apiClient.createAbortController();
    try {
      const res = await apiClient.put<SuccessModel>(
        {
          controller: "Service",
          action: "SetIsActive",
          params: { key: rowKey, isActive: next },
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        },
        null
      );

      toast.success(res.message);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : t.servicesActiveUpdateFailed;
      toast.error(msg);

      if (typeof prev === "boolean") {
        setRows((curr) => curr.map((x) => (x.key === rowKey ? { ...x, isActive: prev } : x)));
      }
    } finally {
      setSavingKeys((s) => {
        const n = new Set(s);
        n.delete(rowKey);
        return n;
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-8">
      <Card
        className={cn(
          "rounded-3xl border",
          "bg-background/55 backdrop-blur-xl",
          "shadow-sm shadow-black/5 dark:shadow-black/30"
        )}
      >
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl tracking-tight">{t.servicesTitle}</CardTitle>
            <CardDescription>{t.servicesSubtitle}</CardDescription>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="outline"
              className="rounded-2xl border-border/60 bg-background/60 hover:bg-accent/40"
              onClick={clearFilters}
            >
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              {t.clearFilters}
            </Button>
            <Button
              variant="outline"
              className="rounded-2xl border-border/60 bg-background/60 hover:bg-accent/40"
              onClick={() => void load()}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              {t.refresh}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-6 space-y-2">
              <Label>{t.searchLabel}</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={t.servicesSearchPlaceholder}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className={cn(inputCls, "pl-9")}
                />
              </div>
            </div>

            <div className="md:col-span-3 space-y-2">
              <Label>{t.minPrice}</Label>
              <Input
                inputMode="decimal"
                placeholder={t.exampleAmount}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="md:col-span-3 space-y-2">
              <Label>{t.maxPrice}</Label>
              <Input
                inputMode="decimal"
                placeholder={t.exampleAmount}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <Separator className="bg-border/60" />

          <div className="grid gap-4 md:grid-cols-5">
            <MetricCard
              title={t.kpiRecords}
              value={kpis.totalCount}
              hint={t.servicesKpiRecordsHint}
              icon={<Activity className="h-4 w-4" />}
            />
            <MetricCard
              title={t.servicesKpiTotalUsage}
              value={kpis.totalUsage}
              hint={t.servicesKpiTotalUsageHint}
              icon={<TrendingUp className="h-4 w-4" />}
            />
            <MetricCard
              title={t.servicesKpiConfirmedUsage}
              value={kpis.totalConfirm}
              hint={t.servicesKpiConfirmedUsageHint}
              icon={<CheckCircle2 className="h-4 w-4" />}
              badge={<Badge variant="secondary" className="rounded-xl">{t.confirmBadge}</Badge>}
            />
            <MetricCard title={t.servicesKpiAvgPrice} value={fmtMoneyTRY(kpis.avgPrice)} hint={t.servicesKpiAvgPriceHint} />
            <MetricCard title={t.servicesKpiActive} value={kpis.activeCount} hint={t.servicesKpiActiveHint} />
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="text-xs text-muted-foreground">
              {t.shown}: <span className="font-medium">{pageMeta.from}-{pageMeta.to}</span> /{" "}
              <span className="font-medium">{pageMeta.total}</span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground">{t.pageSizeLabel}</Label>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value) as PageSize)}
                  className={cn(
                    "h-10 rounded-2xl border px-3 text-sm outline-none",
                    "bg-background/60 border-border/60",
                    "focus:ring-2 focus:ring-ring/60 focus:ring-offset-2"
                  )}
                >
                  {PAGE_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" className="rounded-2xl" disabled={safePage <= 1} onClick={() => setPage(1)}>
                  {t.first}
                </Button>
                <Button
                  variant="outline"
                  className="rounded-2xl"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  {t.previous}
                </Button>

                <div className="min-w-24 rounded-2xl border border-border/60 bg-background/40 px-3 py-2 text-center text-sm">
                  {safePage} / {totalPages}
                </div>

                <Button
                  variant="outline"
                  className="rounded-2xl"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  {t.next}
                </Button>
                <Button
                  variant="outline"
                  className="rounded-2xl"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(totalPages)}
                >
                  {t.last}
                </Button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-3">
              <div className="h-10 w-full rounded-2xl bg-muted/40" />
              <div className="h-10 w-full rounded-2xl bg-muted/40" />
              <div className="h-10 w-full rounded-2xl bg-muted/40" />
            </div>
          ) : (
            <div className="rounded-2xl border border-border/60 bg-background/40">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.servicesCol}</TableHead>
                    <TableHead className="w-40 text-right">{t.priceCol}</TableHead>
                    <TableHead className="w-40 text-right">{t.usageCol}</TableHead>
                    <TableHead className="w-44 text-right">{t.confirmedCol}</TableHead>
                    <TableHead className="w-32 text-right">{t.activeCol}</TableHead>
                    <TableHead className="w-30 text-right"></TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {paged.map((x) => {
                    const isSaving = savingKeys.has(x.key);

                    return (
                      <TableRow key={x.key} className="hover:bg-accent/20">
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span className="truncate">{x.name}</span>
                            <span className="mt-1 text-xs text-muted-foreground">{t.keyLabel}: {x.key}</span>
                          </div>
                        </TableCell>

                        <TableCell className="text-right">{fmtMoneyTRY(x.price)}</TableCell>
                        <TableCell className="text-right">{x.totalCount}</TableCell>
                        <TableCell className="text-right">{x.confirmTotalCount}</TableCell>

                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-3">
                            <span className={cn("text-xs", x.isActive ? "text-foreground" : "text-muted-foreground")}>
                              {x.isActive ? t.active : t.passive}
                            </span>
                            <Switch
                              checked={x.isActive}
                              disabled={isSaving}
                              onCheckedChange={(v) => void toggleIsActive(x.key, v)}
                            />
                          </div>
                        </TableCell>

                        <TableCell className="text-right">
                          <Button
                            asChild
                            variant="outline"
                            className="rounded-2xl border-border/60 bg-background/60 hover:bg-accent/30"
                          >
                            <Link href={`/services/detail?key=${x.key}`}>{t.detail}</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}

                  {paged.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="py-12 text-center text-sm text-muted-foreground">
                        {t.noMatchingRecords}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
