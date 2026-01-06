"use client";

import { apiClient } from "@/config/apiClient";
import {i18n} from "@/config/language/i18n";
import {useLanguageContext} from "@/config/language/language-context";
import { usePagination } from "@/hooks/usePagination";
import { cn } from "@/lib/utils";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { CalendarDays, Search, RefreshCcw, CheckCircle2, Clock3, ArrowRight } from "lucide-react";
import Link from "next/link";

type AppointmentListItem = {
  key: string;
  title: string;
  appointmentDate: string;
  isAddedSell: boolean;
  serviceCount: number;
  totalServiceCount: number;
  customerKey: string;
  customerName: string;
  customerSurname: string;
}

function formatDateLocale(iso: string, locale: string) {
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(iso));
  } catch {
    return iso;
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
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function AppointmentListPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<AppointmentListItem[]>([]);
  const [q, setQ] = useState("");
  const [onlySellAdded, setOnlySellAdded] = useState(false);

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    abortRef.current?.abort();
    const ac = apiClient.createAbortController();
    abortRef.current = ac;

    setLoading(true);
    try {
      const json = await apiClient.get<AppointmentListItem[]>({
        controller: "Appointment",
        action: "GetAll",
        loginHeader: true,
        timeoutMs: 20000,
        retry: { count: 1, delayMs: 600 },
        signal: ac.signal,
      });
      setRows(Array.isArray(json) ? json : []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    return () => abortRef.current?.abort();
  }, [load]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return rows
      .filter((x) => (onlySellAdded ? x.isAddedSell : true))
      .filter((x) => {
        if (!term) return true;
        const fullName = `${x.customerName} ${x.customerSurname}`.toLowerCase();
        return x.title.toLowerCase().includes(term) || fullName.includes(term);
      })
      .sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime());
  }, [rows, q, onlySellAdded]);

  const { totalPages, safePage, paged } = usePagination(filtered, page, pageSize);

  useEffect(() => {
    setPage(1);
  }, [q, onlySellAdded]);

  if (loading) return <ListSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xl font-semibold tracking-tight">{t.appointments}</div>
          <div className="text-sm text-muted-foreground">
            {t.allAppointments} • {filtered.length} {t.records}
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 md:w-auto md:flex-row md:items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.customerSearchPlaceholder}
              className="h-10 rounded-2xl pl-9"
            />
          </div>

          <Button
            type="button"
            variant={onlySellAdded ? "default" : "outline"}
            className="h-10 rounded-2xl"
            onClick={() => setOnlySellAdded((p) => !p)}
          >
            {onlySellAdded ? t.sellAdded : t.all}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-2xl"
            onClick={load}
            aria-label={t.refresh}
          >
            <RefreshCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="rounded-3xl border bg-background/55 backdrop-blur-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold tracking-tight">{t.list}</CardTitle>
          <Badge variant="secondary" className="rounded-xl">
            {t.page} {safePage}/{totalPages}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-2">
          {paged.length === 0 ? (
            <div className="rounded-2xl border bg-background/40 p-6 text-sm text-muted-foreground">
              {t.noRecords}
            </div>
          ) : (
            <div className="grid gap-2">
              {paged.map((x) => {
                const fullName = `${x.customerName} ${x.customerSurname}`;
                const statusLabel = x.isAddedSell ? t.sellAdded : t.pending;
                const StatusIcon = x.isAddedSell ? CheckCircle2 : Clock3;

                return (
                  <div
                    key={x.key}
                    className={cn(
                      "flex flex-col gap-3 rounded-2xl border bg-background/40 p-3 md:flex-row md:items-center md:justify-between"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">{x.title}</div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="h-3.5 w-3.5" />
                              {formatDateLocale(x.appointmentDate, lang)}
                            </span>
                            <span className="opacity-50">•</span>
                            <span className="truncate">{fullName}</span>
                            <span className="opacity-50">•</span>
                            <span>{t.services}: {x.serviceCount}</span>
                            <span className="opacity-50">•</span>
                            <span>{t.totalCount}: {x.totalServiceCount}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Badge
                        variant={x.isAddedSell ? "default" : "secondary"}
                        className="rounded-xl"
                      >
                        <span className="inline-flex items-center gap-1">
                          <StatusIcon className="h-3.5 w-3.5" />
                          {statusLabel}
                        </span>
                      </Badge>

                      <Button asChild variant="outline" className="h-9 rounded-2xl">
                        <Link href={`/appointments/detail?key=${x.key}`}>
                          {t.detail} <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between pt-3">
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-2xl"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              {t.previous}
            </Button>

            <div className="text-xs text-muted-foreground">
              {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filtered.length)} / {filtered.length}
            </div>

            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-2xl"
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
