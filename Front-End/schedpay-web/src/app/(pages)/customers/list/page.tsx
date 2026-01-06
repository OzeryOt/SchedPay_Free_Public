"use client";

import { apiClient } from "@/config/apiClient";
import { usePagination } from "@/hooks/usePagination";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { Search, RefreshCcw, UserRound, Phone, ArrowRight, Users } from "lucide-react";
import Link from "next/link";

type CustomerListItem = {
  key: string;
  name: string;
  surname: string;
  phone: string;
  appointmentCount: number;
  totalSpentAmount: number;
};

function moneyTR(value: number) {
  try {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} TL`;
  }
}

function ListSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-10 w-full md:w-96 rounded-2xl" />
      </div>

      <div className="grid gap-3">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function CustomerListPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<CustomerListItem[]>([]);
  const [q, setQ] = useState("");

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const load = async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const json = await apiClient.get<CustomerListItem[]>({
        controller: "Customer",
        action: "GetAll",
        loginHeader: true,
        timeoutMs: 20000,
        retry: { count: 1, delayMs: 600 },
        signal,
      });

      setRows(Array.isArray(json) ? json : []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const ac = apiClient.createAbortController();
    load(ac.signal);
    return () => ac.abort();
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLocaleLowerCase("tr-TR");
    const list = rows.slice();
    if (!term) return list;

    return list.filter((x) => {
      const fullName = `${x.name ?? ""} ${x.surname ?? ""}`.trim().toLocaleLowerCase("tr-TR");
      const phone = (x.phone ?? "").toLocaleLowerCase("tr-TR");
      return fullName.includes(term) || phone.includes(term);
    });
  }, [rows, q]);

  const { totalPages, safePage, paged } = usePagination(filtered, page, pageSize);

  useEffect(() => {
    setPage(1);
  }, [q]);

  const pageMeta = useMemo(() => {
    const total = filtered.length;
    const from = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const to = Math.min(safePage * pageSize, total);
    return { total, from, to };
  }, [filtered.length, safePage, pageSize]);

  if (loading) return <ListSkeleton />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border bg-background/60 shadow-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-xl font-semibold tracking-tight">
              {t.customersTitle}
            </div>
          </div>

          <div className="text-sm text-muted-foreground">
            {t.customersSubtitle.replace("{count}", String(filtered.length))}
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.customersSearchPlaceholder}
              className={cn(
                "h-10 rounded-2xl pl-9",
                "bg-background/60 backdrop-blur",
                "border-border/60 focus-visible:ring-2 focus-visible:ring-ring/60"
              )}
            />
          </div>

          <Button
            type="button"
            variant="outline"
            className={cn(
              "h-10 rounded-2xl",
              "bg-background/60 backdrop-blur",
              "border-border/60 hover:bg-accent/40"
            )}
            onClick={() => load()}
            aria-label={t.refresh}
          >
            <RefreshCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card
        className={cn(
          "rounded-3xl border",
          "bg-background/55 backdrop-blur-xl",
          "shadow-sm shadow-black/5 dark:shadow-black/30"
        )}
      >
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-sm font-semibold tracking-tight">
              {t.list}
            </CardTitle>
            <CardDescription className="text-xs">
              {t.customersShowing
                .replace("{from}", String(pageMeta.from))
                .replace("{to}", String(pageMeta.to))
                .replace("{total}", String(pageMeta.total))}
            </CardDescription>
          </div>

          <Badge
            variant="secondary"
            className={cn(
              "rounded-xl",
              "bg-muted/50 text-foreground",
              "border border-border/60"
            )}
          >
            {t.page} {safePage}/{totalPages}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-3">
          {paged.length === 0 ? (
            <div className="rounded-2xl border bg-background/40 p-6 text-sm text-muted-foreground">
              {t.customersNoRecords}
            </div>
          ) : (
            <div className="grid gap-2">
              {paged.map((x) => {
                const fullName = `${x.name} ${x.surname}`.trim();
                const totalSpent = Number(x.totalSpentAmount ?? 0);

                return (
                  <div
                    key={x.key}
                    className={cn(
                      "group flex flex-col gap-3 rounded-2xl border p-3 md:flex-row md:items-center md:justify-between",
                      "bg-background/40",
                      "border-border/60",
                      "transition-colors",
                      "hover:bg-accent/25"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-start gap-2">
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border",
                            "bg-background/60",
                            "border-border/60",
                            "shadow-sm",
                            "group-hover:bg-accent/30"
                          )}
                        >
                          <UserRound className="h-4 w-4 text-muted-foreground" />
                        </div>

                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">
                            {fullName}
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5" />
                              {x.phone}
                            </span>

                            <span className="opacity-50">•</span>

                            <span>
                              {t.customersAppointmentsLabel.replace("{count}", String(x.appointmentCount))}
                            </span>

                            <span className="opacity-50">•</span>

                            <span>
                              {t.customersTotalLabel.replace("{amount}", moneyTR(totalSpent))}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-2">
                      <Badge
                        className={cn(
                          "rounded-xl border",
                          "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
                          "dark:bg-emerald-400/10 dark:text-emerald-200 dark:border-emerald-400/20"
                        )}
                      >
                        {moneyTR(totalSpent)}
                      </Badge>

                      <Button
                        asChild
                        variant="outline"
                        className={cn(
                          "h-9 rounded-2xl",
                          "border-border/60 bg-background/60",
                          "hover:bg-accent/40"
                        )}
                      >
                        <Link href={`/customers/detail?key=${x.key}`}>
                          {t.detail}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="outline"
              className={cn("h-9 rounded-2xl", "border-border/60 bg-background/60 hover:bg-accent/40")}
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              {t.previous}
            </Button>

            <div className="text-xs text-muted-foreground">
              {pageMeta.total === 0 ? "0/0" : `${pageMeta.from}–${pageMeta.to} / ${pageMeta.total}`}
            </div>

            <Button
              type="button"
              variant="outline"
              className={cn("h-9 rounded-2xl", "border-border/60 bg-background/60 hover:bg-accent/40")}
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              {t.next}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
