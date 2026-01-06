"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { apiClient, ApiError } from "@/config/apiClient";
import { usePagination } from "@/hooks/usePagination";
import { SuccessModel } from "@/models/api-response/successModel";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type ServiceAppointmentItemDto = {
  key: string;
  title: string;
  appointmentDate: string;
  isAddedSell: boolean;
  serviceCount: number;
  totalServiceCount: number;
  customerKey: string;
  customerName: string;
  customerSurname: string;
};

type ServiceDetailDto = {
  key: string;
  name: string;
  amount: number;
  note: string | null;
  isActive: boolean;
  totalCount: number;
  confirmTotalCount: number;
  appointment: ServiceAppointmentItemDto[];
};

type UpdateAmountRequest = {
  key: string;
  amount: number;
};

type UpdateServiceRequest = {
  key: string;
  name: string;
  note: string;
};

function fmtMoneyTRY(n: number) {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(n ?? 0);
}

function fmtDateTimeTR(iso: string) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

const PAGE_SIZES = [10, 20, 50] as const;
type PageSize = (typeof PAGE_SIZES)[number];

export default function ServiceDetailPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const searchParams = useSearchParams();
  const router = useRouter();

  const key = searchParams.get("key");

  React.useEffect(() => {
    if (!key) {
      toast.error(t.invalidLink);
      router.push("/services/list");
    }
  }, [key, router, t.invalidLink]);

  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const [detail, setDetail] = React.useState<ServiceDetailDto | null>(null);

  const [q, setQ] = React.useState("");
  const [onlySellAdded, setOnlySellAdded] = React.useState(false);
  const [onlySellNotAdded, setOnlySellNotAdded] = React.useState(false);

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState<PageSize>(10);

  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [amountDialogOpen, setAmountDialogOpen] = React.useState(false);

  const [editName, setEditName] = React.useState("");
  const [editNote, setEditNote] = React.useState("");
  const [amountStr, setAmountStr] = React.useState("");

  const parseDecimalTR = (s: string) => {
    const n = Number(String(s ?? "").trim().replace(",", "."));
    return Number.isFinite(n) ? n : NaN;
  };

  const load = React.useCallback(async () => {
    if (!key) return;

    setLoading(true);
    try {
      const ac = apiClient.createAbortController();

      const res = await apiClient.get<ServiceDetailDto>({
        controller: "Service",
        action: "Detail",
        params: { key },
        loginHeader: true,
        timeoutMs: 20000,
        retry: { count: 1, delayMs: 600 },
        signal: ac.signal,
      });

      setDetail(res);

      setEditName(res?.name ?? "");
      setEditNote(res?.note ?? "");
      setAmountStr(String(res?.amount ?? 0));
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : t.serviceDetailLoadError;
      toast.error(msg);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [key, t.serviceDetailLoadError]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const filteredAppointments = React.useMemo(() => {
    const list = detail?.appointment ?? [];
    const term = q.trim().toLocaleLowerCase("tr-TR");

    return list
      .filter((x) => {
        if (term) {
          const title = (x.title ?? "").toLocaleLowerCase("tr-TR");
          const customer = `${x.customerName ?? ""} ${x.customerSurname ?? ""}`.trim().toLocaleLowerCase("tr-TR");
          const hit = title.includes(term) || customer.includes(term);
          if (!hit) return false;
        }

        if (onlySellAdded && !x.isAddedSell) return false;
        if (onlySellNotAdded && x.isAddedSell) return false;

        return true;
      })
      .sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime());
  }, [detail, q, onlySellAdded, onlySellNotAdded]);

  React.useEffect(() => {
    setPage(1);
  }, [q, onlySellAdded, onlySellNotAdded, pageSize]);

  const { totalPages, safePage, startIndex, endIndexExclusive, paged } = usePagination(
    filteredAppointments,
    page,
    pageSize
  );

  React.useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const pageMeta = React.useMemo(() => {
    const total = filteredAppointments.length;
    const from = total === 0 ? 0 : startIndex + 1;
    const to = Math.min(endIndexExclusive, total);
    return { total, from, to };
  }, [filteredAppointments.length, startIndex, endIndexExclusive]);

  const kpis = React.useMemo(() => {
    const total = filteredAppointments.length;
    const sellAdded = filteredAppointments.filter((x) => x.isAddedSell).length;
    const sellNotAdded = total - sellAdded;
    return { total, sellAdded, sellNotAdded };
  }, [filteredAppointments]);

  const openEditDialog = () => {
    if (!detail) return;
    setEditName(detail.name ?? "");
    setEditNote(detail.note ?? "");
    setEditDialogOpen(true);
  };

  const openAmountDialog = () => {
    if (!detail) return;
    setAmountStr(String(detail.amount ?? 0));
    setAmountDialogOpen(true);
  };

  const canSaveEdit = React.useMemo(() => {
    if (!detail) return false;
    if (!editName.trim()) return false;
    return true;
  }, [detail, editName]);

  const canSaveAmount = React.useMemo(() => {
    const n = parseDecimalTR(amountStr);
    return Number.isFinite(n) && n >= 0;
  }, [amountStr]);

  const onUpdateService = async () => {
    if (!detail) return;

    const payload: UpdateServiceRequest = {
      key: detail.key,
      name: editName.trim(),
      note: editNote ?? "",
    };

    const ac = apiClient.createAbortController();
    setSaving(true);
    try {
      const res = await apiClient.put<SuccessModel>(
        {
          controller: "Service",
          action: "Update",
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        },
        payload
      );

      toast.success(res.message);
      setEditDialogOpen(false);
      await load();
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof ApiError ? e.message : t.serviceUpdateFailed;
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const onUpdateAmount = async () => {
    if (!detail) return;

    const amount = parseDecimalTR(amountStr);
    if (!Number.isFinite(amount)) return;

    const payload: UpdateAmountRequest = {
      key: detail.key,
      amount: round2(amount),
    };

    const ac = apiClient.createAbortController();
    setSaving(true);
    try {
      const res = await apiClient.put<SuccessModel>(
        {
          controller: "Service",
          action: "UpdateAmount",
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        },
        payload
      );

      toast.success(res.message);
      setAmountDialogOpen(false);
      await load();
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof ApiError ? e.message : t.serviceAmountUpdateFailed;
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const onToggleIsActive = async (isActive: boolean) => {
    if (!detail) return;

    const ac = apiClient.createAbortController();
    setSaving(true);
    try {
      const res = await apiClient.put<SuccessModel>(
        {
          controller: "Service",
          action: "SetIsActive",
          params: { key: detail.key, isActive },
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        },
        null
      );

      toast.success(res.message);
      await load();
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof ApiError ? e.message : t.servicesActiveUpdateFailed;
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl p-4 md:p-8">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl">{t.serviceDetailTitle}</CardTitle>
            <CardDescription>{t.loading}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <div className="h-10 w-full rounded-2xl bg-muted/40" />
              <div className="h-28 w-full rounded-2xl bg-muted/40" />
              <div className="h-40 w-full rounded-2xl bg-muted/40" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="mx-auto w-full max-w-6xl p-4 md:p-8">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-xl">{t.serviceDetailTitle}</CardTitle>
            <CardDescription>{t.notFound}</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex gap-2">
            <Button variant="outline" className="rounded-2xl" onClick={() => void load()}>
              {t.refresh}
            </Button>
            <Button asChild variant="outline" className="rounded-2xl">
              <Link href="/services/list">{t.backToList}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isActiveValue = detail.isActive ?? true;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-8">
      <Card className="rounded-2xl">
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl">{detail.name}</CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground">{t.unitAmount}:</span>
              <span className="font-medium">{fmtMoneyTRY(detail.amount)}</span>
            </CardDescription>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" className="rounded-2xl" onClick={() => void load()} disabled={saving}>
              {t.refresh}
            </Button>

            <Button variant="outline" className="rounded-2xl" onClick={openAmountDialog} disabled={saving}>
              {t.updatePrice}
            </Button>

            <Button variant="outline" className="rounded-2xl" onClick={openEditDialog} disabled={saving}>
              {t.edit}
            </Button>

            <Button asChild variant="outline" className="rounded-2xl">
              <Link href="/services/list">{t.backToList}</Link>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-5">
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-muted-foreground">{t.servicesKpiTotalUsage}</div>
              <div className="mt-1 text-lg font-semibold">{detail.totalCount}</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-muted-foreground">{t.servicesKpiConfirmedUsage}</div>
              <div className="mt-1 flex items-center gap-2">
                <div className="text-lg font-semibold">{detail.confirmTotalCount}</div>
                <Badge variant="secondary">{t.confirmBadge}</Badge>
              </div>
            </div>

            <div className="rounded-2xl border p-4 md:col-span-2">
              <div className="text-xs text-muted-foreground">{t.note}</div>
              <div className={cn("mt-1 text-sm", detail.note ? "text-foreground" : "text-muted-foreground")}>
                {detail.note?.trim() ? detail.note : t.emptyValue}
              </div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-muted-foreground">{t.activeCol}</div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="text-sm font-medium">{isActiveValue ? t.active : t.passive}</div>
                <Switch checked={isActiveValue} disabled={saving} onCheckedChange={(v) => void onToggleIsActive(v)} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="text-xs text-muted-foreground">{t.appointmentRecord}</div>
            <div className="mt-1 text-lg font-semibold">{detail.appointment?.length ?? 0}</div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg">{t.appointments}</CardTitle>
          <CardDescription>{t.serviceAppointmentsSubtitle}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-6 space-y-2">
              <Label>{t.searchLabel}</Label>
              <Input
                placeholder={t.serviceAppointmentsSearchPlaceholder}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="rounded-2xl"
              />
            </div>

            <div className="md:col-span-6 grid gap-3 md:grid-cols-2">
              <div className="flex items-center justify-between rounded-2xl border p-4">
                <div className="space-y-1">
                  <div className="text-sm font-medium">{t.onlySellAddedTitle}</div>
                  <div className="text-xs text-muted-foreground">{t.onlySellAddedDesc}</div>
                </div>
                <Switch
                  checked={onlySellAdded}
                  onCheckedChange={(v) => {
                    setOnlySellAdded(v);
                    if (v) setOnlySellNotAdded(false);
                  }}
                />
              </div>

              <div className="flex items-center justify-between rounded-2xl border p-4">
                <div className="space-y-1">
                  <div className="text-sm font-medium">{t.onlySellNotAddedTitle}</div>
                  <div className="text-xs text-muted-foreground">{t.onlySellNotAddedDesc}</div>
                </div>
                <Switch
                  checked={onlySellNotAdded}
                  onCheckedChange={(v) => {
                    setOnlySellNotAdded(v);
                    if (v) setOnlySellAdded(false);
                  }}
                />
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-muted-foreground">{t.kpiRecords}</div>
              <div className="mt-1 text-lg font-semibold">{kpis.total}</div>
            </div>
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-muted-foreground">{t.withSell}</div>
              <div className="mt-1 text-lg font-semibold">{kpis.sellAdded}</div>
            </div>
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-muted-foreground">{t.withoutSell}</div>
              <div className="mt-1 text-lg font-semibold">{kpis.sellNotAdded}</div>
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
                <Button
                  variant="outline"
                  className="rounded-2xl"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  {t.previous}
                </Button>

                <div className="min-w-24 rounded-2xl border px-3 py-2 text-center text-sm">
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
                <Button variant="outline" className="rounded-2xl" disabled={safePage >= totalPages} onClick={() => setPage(totalPages)}>
                  {t.last}
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.appointmentCol}</TableHead>
                  <TableHead>{t.customerCol}</TableHead>
                  <TableHead className="w-48">{t.dateCol}</TableHead>
                  <TableHead className="w-32 text-right">{t.sellCol}</TableHead>
                  <TableHead className="w-32 text-right"></TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paged.map((x) => (
                  <TableRow key={x.key}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span>{x.title}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {x.customerName} {x.customerSurname}
                        </span>
                        <Button asChild variant="link" className="h-auto justify-start px-0 text-xs">
                          <Link href={`/customers/detail?key=${x.customerKey}`}>{t.customerDetail}</Link>
                        </Button>
                      </div>
                    </TableCell>

                    <TableCell>{fmtDateTimeTR(x.appointmentDate)}</TableCell>

                    <TableCell className="text-right">
                      {x.isAddedSell ? <Badge>{t.yes}</Badge> : <Badge variant="secondary">{t.no}</Badge>}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button asChild variant="outline" className="rounded-2xl">
                        <Link href={`/appointments/detail?key=${x.key}`}>{t.detail}</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                {paged.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center text-sm text-muted-foreground">
                      {t.noMatchingRecords}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={amountDialogOpen} onOpenChange={setAmountDialogOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle>{t.updatePrice}</DialogTitle>
            <DialogDescription>{t.serviceAmountDialogDesc}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t.current}</Label>
              <div className="rounded-2xl border px-3 py-2 text-sm">{fmtMoneyTRY(detail.amount)}</div>
            </div>

            <div className="space-y-2">
              <Label>{t.newPrice}</Label>
              <Input inputMode="decimal" value={amountStr} onChange={(e) => setAmountStr(e.target.value)} className="rounded-2xl" />
              {!canSaveAmount && <p className="text-xs text-destructive">{t.valPriceNonNegative}</p>}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-2xl" disabled={saving} onClick={() => setAmountDialogOpen(false)}>
              {t.cancel}
            </Button>
            <Button className="rounded-2xl" disabled={!canSaveAmount || saving} onClick={() => void onUpdateAmount()}>
              {saving ? t.saving : t.save}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle>{t.serviceUpdateTitle}</DialogTitle>
            <DialogDescription>{t.serviceUpdateDesc}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t.serviceName}</Label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="rounded-2xl" />
              {!editName.trim() && <p className="text-xs text-destructive">{t.valServiceNameRequired}</p>}
            </div>

            <div className="space-y-2">
              <Label>{t.note}</Label>
              <Input value={editNote} onChange={(e) => setEditNote(e.target.value)} className="rounded-2xl" />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-2xl" disabled={saving} onClick={() => setEditDialogOpen(false)}>
              {t.cancel}
            </Button>
            <Button className="rounded-2xl" disabled={!canSaveEdit || saving} onClick={() => void onUpdateService()}>
              {saving ? t.saving : t.save}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
