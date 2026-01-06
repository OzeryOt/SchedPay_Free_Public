"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";

import { usePagination } from "@/hooks/usePagination";
import { apiClient, ApiError } from "@/config/apiClient";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { RefreshCcw, FilterX, TrendingUp, Wallet, BadgeCheck, CircleDollarSign } from "lucide-react";

type SaleListItemDto = {
  key: string;
  customerName: string;
  customerSurname: string;
  totalAmount: number;
  paidAmount: number;
  systemTotalAmount: number;
  appointmentKey: string;
};

const PAGE_SIZES = [10, 20, 50] as const;
type PageSize = (typeof PAGE_SIZES)[number];

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export default function SalesListPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const fmtMoney = React.useMemo(
    () => new Intl.NumberFormat(lang === "tr-TR" ? "tr-TR" : "en-US", { style: "currency", currency: "TRY" }),
    [lang]
  );

  const [loading, setLoading] = React.useState(true);
  const [rows, setRows] = React.useState<SaleListItemDto[]>([]);

  const [q, setQ] = React.useState("");
  const [onlyOpen, setOnlyOpen] = React.useState(false);
  const [onlyClosed, setOnlyClosed] = React.useState(false);
  const [onlyUnpaid, setOnlyUnpaid] = React.useState(false);
  const [minTotal, setMinTotal] = React.useState("");
  const [maxTotal, setMaxTotal] = React.useState("");

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState<PageSize>(10);

  const calcStatus = React.useCallback(
    (total: number, paid: number) => {
      if (paid <= 0) return { label: t.statusUnpaid, variant: "secondary" as const };
      if (paid >= total && total > 0) return { label: t.statusClosed, variant: "default" as const };
      return { label: t.statusOngoing, variant: "outline" as const };
    },
    [t.statusClosed, t.statusOngoing, t.statusUnpaid]
  );

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const ac = apiClient.createAbortController();

      const res = await apiClient.get<SaleListItemDto[]>({
        controller: "Sale",
        action: "GetAll",
        loginHeader: true,
        timeoutMs: 20000,
        retry: { count: 1, delayMs: 600 },
        signal: ac.signal,
      });

      setRows(Array.isArray(res) ? res : []);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : t.salesLoadError;
      toast.error(msg);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [t.salesLoadError]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const filtered = React.useMemo(() => {
    const term = q.trim().toLocaleLowerCase(lang === "tr-TR" ? "tr-TR" : "en-US");

    const min = minTotal.trim() ? Number(minTotal.replace(",", ".")) : null;
    const max = maxTotal.trim() ? Number(maxTotal.replace(",", ".")) : null;

    const hasMin = min !== null && !Number.isNaN(min);
    const hasMax = max !== null && !Number.isNaN(max);

    return rows.filter((x) => {
      const fullName = `${x.customerName ?? ""} ${x.customerSurname ?? ""}`.trim().toLocaleLowerCase(lang === "tr-TR" ? "tr-TR" : "en-US");
      const status = calcStatus(x.totalAmount, x.paidAmount).label.toLocaleLowerCase(lang === "tr-TR" ? "tr-TR" : "en-US");

      if (term) {
        const hit = fullName.includes(term) || status.includes(term);
        if (!hit) return false;
      }

      if (hasMin && Number(x.totalAmount) < (min as number)) return false;
      if (hasMax && Number(x.totalAmount) > (max as number)) return false;

      const isClosed = x.totalAmount > 0 && x.paidAmount >= x.totalAmount;
      const isUnpaid = x.paidAmount <= 0;
      const isOpen = !isClosed;

      if (onlyOpen && !isOpen) return false;
      if (onlyClosed && !isClosed) return false;
      if (onlyUnpaid && !isUnpaid) return false;

      return true;
    });
  }, [rows, q, onlyOpen, onlyClosed, onlyUnpaid, minTotal, maxTotal, calcStatus, lang]);

  const kpis = React.useMemo(() => {
    const totalCount = filtered.length;
    const totalAmountSum = round2(filtered.reduce((s, x) => s + (Number(x.totalAmount) || 0), 0));
    const paidSum = round2(filtered.reduce((s, x) => s + (Number(x.paidAmount) || 0), 0));
    const remaining = round2(totalAmountSum - paidSum);

    const closedCount = filtered.filter((x) => x.totalAmount > 0 && x.paidAmount >= x.totalAmount).length;
    const openCount = totalCount - closedCount;

    return { totalCount, totalAmountSum, paidSum, remaining, closedCount, openCount };
  }, [filtered]);

  const clearFilters = () => {
    setQ("");
    setOnlyOpen(false);
    setOnlyClosed(false);
    setOnlyUnpaid(false);
    setMinTotal("");
    setMaxTotal("");
    setPage(1);
  };

  React.useEffect(() => {
    setPage(1);
  }, [q, onlyOpen, onlyClosed, onlyUnpaid, minTotal, maxTotal, pageSize]);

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

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-8">
      <Card className="rounded-3xl border bg-background/60 backdrop-blur-xl">
        <CardHeader className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <CardTitle className="text-xl tracking-tight">{t.salesTitle}</CardTitle>
            <CardDescription>{t.salesSubtitle}</CardDescription>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" className="rounded-2xl" onClick={clearFilters}>
              <FilterX className="mr-2 h-4 w-4" />
              {t.clearFilters}
            </Button>
            <Button variant="outline" className="rounded-2xl" onClick={() => void load()}>
              <RefreshCcw className="mr-2 h-4 w-4" />
              {t.refresh}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-6 space-y-2">
              <Label>{t.searchLabel}</Label>
              <Input
                placeholder={t.salesSearchPlaceholder}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="rounded-2xl"
              />
            </div>

            <div className="md:col-span-3 space-y-2">
              <Label>{t.minTotal}</Label>
              <Input
                inputMode="decimal"
                placeholder={t.exampleAmount}
                value={minTotal}
                onChange={(e) => setMinTotal(e.target.value)}
                className="rounded-2xl"
              />
            </div>

            <div className="md:col-span-3 space-y-2">
              <Label>{t.maxTotal}</Label>
              <Input
                inputMode="decimal"
                placeholder={t.exampleAmount}
                value={maxTotal}
                onChange={(e) => setMaxTotal(e.target.value)}
                className="rounded-2xl"
              />
            </div>

            <div className="md:col-span-12 grid gap-3 md:grid-cols-3">
              <div className={cn("flex items-center justify-between rounded-2xl border bg-background/40 p-4", onlyOpen && "border-primary/20 bg-primary/5")}>
                <div className="space-y-1">
                  <div className="text-sm font-medium">{t.onlyOpenTitle}</div>
                  <div className="text-xs text-muted-foreground">{t.onlyOpenDesc}</div>
                </div>
                <Switch
                  checked={onlyOpen}
                  onCheckedChange={(v) => {
                    setOnlyOpen(v);
                    if (v) {
                      setOnlyClosed(false);
                    }
                  }}
                />
              </div>

              <div className={cn("flex items-center justify-between rounded-2xl border bg-background/40 p-4", onlyClosed && "border-primary/20 bg-primary/5")}>
                <div className="space-y-1">
                  <div className="text-sm font-medium">{t.onlyClosedTitle}</div>
                  <div className="text-xs text-muted-foreground">{t.onlyClosedDesc}</div>
                </div>
                <Switch
                  checked={onlyClosed}
                  onCheckedChange={(v) => {
                    setOnlyClosed(v);
                    if (v) {
                      setOnlyOpen(false);
                      setOnlyUnpaid(false);
                    }
                  }}
                />
              </div>

              <div className={cn("flex items-center justify-between rounded-2xl border bg-background/40 p-4", onlyUnpaid && "border-primary/20 bg-primary/5")}>
                <div className="space-y-1">
                  <div className="text-sm font-medium">{t.onlyUnpaidTitle}</div>
                  <div className="text-xs text-muted-foreground">{t.onlyUnpaidDesc}</div>
                </div>
                <Switch
                  checked={onlyUnpaid}
                  onCheckedChange={(v) => {
                    setOnlyUnpaid(v);
                    if (v) {
                      setOnlyClosed(false);
                    }
                  }}
                />
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 md:grid-cols-5">
            <div className="rounded-2xl border bg-background/40 p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                {t.kpiRecords}
              </div>
              <div className="mt-1 text-lg font-semibold">{kpis.totalCount}</div>
            </div>

            <div className="rounded-2xl border bg-background/40 p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Wallet className="h-4 w-4" />
                {t.kpiTotal}
              </div>
              <div className="mt-1 text-lg font-semibold">{fmtMoney.format(kpis.totalAmountSum)}</div>
            </div>

            <div className="rounded-2xl border bg-background/40 p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <BadgeCheck className="h-4 w-4" />
                {t.kpiPaid}
              </div>
              <div className="mt-1 text-lg font-semibold">{fmtMoney.format(kpis.paidSum)}</div>
            </div>

            <div className="rounded-2xl border bg-background/40 p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CircleDollarSign className="h-4 w-4" />
                {t.kpiRemaining}
              </div>
              <div className={cn("mt-1 text-lg font-semibold", kpis.remaining > 0 ? "text-foreground" : "text-muted-foreground")}>
                {fmtMoney.format(Math.max(0, kpis.remaining))}
              </div>
            </div>

            <div className="rounded-2xl border bg-background/40 p-4">
              <div className="text-xs text-muted-foreground">{t.kpiOpenClosed}</div>
              <div className="mt-1 text-lg font-semibold">
                {kpis.openCount} / {kpis.closedCount}
              </div>
            </div>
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
                  className="h-10 rounded-2xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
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
                <Button variant="outline" className="rounded-2xl" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  {t.previous}
                </Button>

                <div className="min-w-24 rounded-2xl border bg-background/40 px-3 py-2 text-center text-sm">
                  {safePage} / {totalPages}
                </div>

                <Button variant="outline" className="rounded-2xl" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                  {t.next}
                </Button>
                <Button variant="outline" className="rounded-2xl" disabled={safePage >= totalPages} onClick={() => setPage(totalPages)}>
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
            <div className="rounded-2xl border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>{t.customerCol}</TableHead>
                    <TableHead className="text-right">{t.totalCol}</TableHead>
                    <TableHead className="text-right">{t.paidCol}</TableHead>
                    <TableHead className="text-right">{t.remainingCol}</TableHead>
                    <TableHead className="text-right">{t.statusCol}</TableHead>
                    <TableHead className="text-right"></TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {paged.map((x) => {
                    const remaining = Math.max(0, round2(x.totalAmount - x.paidAmount));
                    const status = calcStatus(x.totalAmount, x.paidAmount);

                    const badgeClass =
                      status.label === t.statusClosed
                        ? "bg-primary/15 text-primary border border-primary/25"
                        : status.label === t.statusUnpaid
                          ? "bg-muted text-foreground/80"
                          : "bg-background/50";

                    return (
                      <TableRow key={x.key} className="hover:bg-muted/30">
                        <TableCell className="font-medium">
                          {x.customerName} {x.customerSurname}
                        </TableCell>

                        <TableCell className="text-right">{fmtMoney.format(x.totalAmount)}</TableCell>
                        <TableCell className="text-right">{fmtMoney.format(x.paidAmount)}</TableCell>
                        <TableCell className="text-right">{fmtMoney.format(remaining)}</TableCell>

                        <TableCell className="text-right">
                          <Badge variant={status.variant} className={cn("rounded-xl", badgeClass)}>
                            {status.label}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-right">
                          <Button asChild variant="outline" className="rounded-2xl">
                            <Link href={`/appointments/detail?key=${x.appointmentKey}`}>{t.detail}</Link>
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
