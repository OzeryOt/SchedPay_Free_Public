"use client";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";
import Link from "next/link";
import * as React from "react";
import { z } from "zod";
import { useForm, type SubmitHandler, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { cn } from "@/lib/utils";
import { apiClient, ApiError } from "@/config/apiClient";
import { SuccessModel } from "@/models/api-response/successModel";
import { useSearchParams, useRouter } from "next/navigation";
import { CalendarDays, CheckCircle2, Clock3, CreditCard, RefreshCcw, Plus } from "lucide-react";

type AppointmentServiceDto = {
  serviceKey: string;
  serviceName: string;
  count: number;
  unitPrice: number;
  totalPrice: number;
};

type AppointmentDetailDto = {
  key: string;
  title: string;
  customerKey: string;
  customerName: string;
  customerSurname: string;
  appointmentDate: string;
  note: string;
  isAddedSell: boolean;
  services: AppointmentServiceDto[];
};

type SaleInstallmentDto = {
  installmentKey: string;
  installmentNo: number;
  amount: number;
  payableDate: string;
  paymentDate: string | null;
  isPaid: boolean;
};

type SaleDetailWithAppoDto = {
  key: string;
  customerKey: string;
  customerName: string;
  customerSurname: string;
  appointmentKey: string;
  appointmentTitle: string;
  firstPayment: number;
  totalAmount: number;
  systemTotalAmount: number;
  installmentCount: number;
  paidInstallmentCount: number;
  installments: SaleInstallmentDto[];
};

type SaleCreateRequest = {
  appointmentKey: string;
  firstPayment: number;
  totalAmount: number;
  installmentDetails?: { amount: number; dueDate: string }[];
};

function fmtMoneyTRY(n: number) {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(n);
}

function fmtDateTimeTR(iso: string) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

function fmtDateTR(iso: string) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" }).format(d);
}

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

export default function AppointmentDetailPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const searchParams = useSearchParams();
  const router = useRouter();
  const key = searchParams.get("key");

  React.useEffect(() => {
    if (!key) {
      toast.error(t.appointmentDetailInvalidLink);
      router.replace("/appointments/list");
    }
  }, [key, router, t.appointmentDetailInvalidLink]);

  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [sellDialogOpen, setSellDialogOpen] = React.useState(false);

  const [detail, setDetail] = React.useState<AppointmentDetailDto | null>(null);
  const [sale, setSale] = React.useState<SaleDetailWithAppoDto | null>(null);

  const servicesTotal = React.useMemo(() => {
    const list = detail?.services ?? [];
    return list.reduce((sum, x) => sum + (Number(x.totalPrice) || 0), 0);
  }, [detail]);

  const sellSchema = React.useMemo(
    () =>
      z
        .object({
          firstPayment: z.coerce.number().min(0, lang === "tr-TR" ? "İlk ödeme 0 veya daha büyük olmalı." : "First payment must be 0 or greater."),
          totalAmount: z.coerce.number().min(0.01, lang === "tr-TR" ? "Toplam tutar 0'dan büyük olmalı." : "Total amount must be greater than 0."),
          installmentDetails: z
            .array(
              z.object({
                amount: z.coerce.number().positive(lang === "tr-TR" ? "Tutar 0'dan büyük olmalı." : "Amount must be greater than 0."),
                dueDate: z.string().min(1, lang === "tr-TR" ? "Vade tarihi zorunlu." : "Due date is required."),
              })
            )
            .optional(),
        })
        .superRefine((val, ctx) => {
          const installments = val.installmentDetails ?? [];
          const sumInstallments = installments.reduce((s, x) => s + (Number(x.amount) || 0), 0);

          const expected = round2(Number(val.totalAmount || 0));
          const actual = round2(Number(val.firstPayment || 0) + sumInstallments);

          if (expected !== actual) {
            ctx.addIssue({
              code: "custom",
              path: ["totalAmount"],
              message: lang === "tr-TR" ? "Tutar sistem toplamına eşit değil!" : "Amounts must match the system total!",
            });
          }

          for (let i = 0; i < installments.length; i++) {
            const a = Number(installments[i]?.amount || 0);
            if (a <= 0) {
              ctx.addIssue({
                code: "custom",
                path: ["installmentDetails", i, "amount"],
                message: lang === "tr-TR" ? "Tutar 0'dan büyük olmalı." : "Amount must be greater than 0.",
              });
            }
          }

          for (let i = 1; i < installments.length; i++) {
            const prev = new Date(installments[i - 1].dueDate).getTime();
            const curr = new Date(installments[i].dueDate).getTime();
            if (!Number.isNaN(prev) && !Number.isNaN(curr) && curr < prev) {
              ctx.addIssue({
                code: "custom",
                path: ["installmentDetails", i, "dueDate"],
                message: lang === "tr-TR" ? "Vade tarihleri artan sırada olmalı." : "Due dates must be in ascending order.",
              });
            }
          }
        }),
    [lang]
  );

  type SellFormValues = z.input<typeof sellSchema>;

  const sellForm = useForm<SellFormValues>({
    resolver: zodResolver(sellSchema),
    defaultValues: {
      firstPayment: 0,
      totalAmount: 0,
      installmentDetails: [],
    },
    mode: "onChange",
  });

  const installmentsFA = useFieldArray({
    control: sellForm.control,
    name: "installmentDetails",
  });

  const watchedTotal = Number(sellForm.watch("totalAmount") || 0);
  const watchedFirst = Number(sellForm.watch("firstPayment") || 0);
  const watchedInst = sellForm.watch("installmentDetails") ?? [];
  const sumInst = watchedInst.reduce((s, x) => s + (Number(x?.amount) || 0), 0);
  const diff = round2(watchedFirst + sumInst - watchedTotal);

  const load = React.useCallback(async () => {
    if (!key) return;

    setLoading(true);
    try {
      const ac = apiClient.createAbortController();

      const appo = await apiClient.get<AppointmentDetailDto>({
        controller: "Appointment",
        action: "Detail",
        params: { key },
        loginHeader: true,
        timeoutMs: 20000,
        retry: { count: 1, delayMs: 600 },
        signal: ac.signal,
      });

      setDetail(appo);

      if (appo.isAddedSell) {
        const saleDetail = await apiClient.get<SaleDetailWithAppoDto>({
          controller: "Sale",
          action: "DetailWithAppo",
          params: { key: appo.key },
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        });
        setSale(saleDetail);
      } else {
        setSale(null);
      }

      const total = servicesTotal > 0 ? round2(servicesTotal) : 0;

      sellForm.reset({
        firstPayment: 0,
        totalAmount: total,
        installmentDetails: [],
      });
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : t.appointmentDetailFetchError;
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [key, sellForm, servicesTotal, t.appointmentDetailFetchError]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const payInstallment = async (installmentKey: string): Promise<void> => {
    const ac = apiClient.createAbortController();
    setSaving(true);

    try {
      const res = await apiClient.put<SuccessModel>(
        {
          controller: "Installment",
          action: "PaidInstallment",
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
          params: { key: installmentKey },
        },
        {}
      );

      toast.success(res.message);
      await load();
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof ApiError ? e.message : (lang === "tr-TR" ? "Ödeme kayıt işlemi tamamlanamadı." : "Payment could not be recorded.");
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const onCreateSell: SubmitHandler<SellFormValues> = async (values) => {
    if (!detail) return;

    const list = values.installmentDetails ?? [];

    const payload: SaleCreateRequest = {
      appointmentKey: detail.key,
      firstPayment: Number(values.firstPayment),
      totalAmount: Number(values.totalAmount),
      ...(list.length > 0
        ? {
          installmentDetails: list.map((x) => ({
            amount: Number(x.amount),
            dueDate: new Date(x.dueDate).toISOString(),
          })),
        }
        : {}),
    };

    const ac = apiClient.createAbortController();
    setSaving(true);

    try {
      const res = await apiClient.post<SuccessModel>(
        {
          controller: "Sale",
          action: "Create",
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        },
        payload
      );

      toast.success(res.message);
      setSellDialogOpen(false);
      await load();
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof ApiError ? e.message : (lang === "tr-TR" ? "Satış eklenemedi." : "Sale could not be created.");
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl p-4 md:p-8">
        <Card className="rounded-3xl border bg-background/60 backdrop-blur-xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-xl">{t.appointmentDetailTitle}</CardTitle>
            <CardDescription>{t.appointmentDetailLoading}</CardDescription>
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
      <div className="mx-auto w-full max-w-5xl p-4 md:p-8">
        <Card className="rounded-3xl border bg-background/60 backdrop-blur-xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-xl">{t.appointmentDetailTitle}</CardTitle>
            <CardDescription>{t.appointmentDetailNotFound}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const fullName = `${detail.customerName} ${detail.customerSurname}`;
  const statusIcon = detail.isAddedSell ? CheckCircle2 : Clock3;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-8">
      <Card className="rounded-3xl border bg-background/60 backdrop-blur-xl">
        <CardHeader className="gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-xl tracking-tight">{detail.title}</CardTitle>

              <Badge
                variant={detail.isAddedSell ? "default" : "secondary"}
                className={cn(
                  "rounded-xl",
                  detail.isAddedSell
                    ? "bg-primary/15 text-primary border border-primary/25"
                    : "bg-muted text-foreground/80 border border-border"
                )}
              >
                <span className="inline-flex items-center gap-1">
                  {React.createElement(statusIcon, { className: "h-3.5 w-3.5" })}
                  {detail.isAddedSell ? t.appointmentDetailSellAdded : t.appointmentDetailNoSell}
                </span>
              </Badge>

              <Badge variant="secondary" className="rounded-xl bg-muted/60">
                <span className="inline-flex items-center gap-1 text-foreground/80">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {fmtDateTimeTR(detail.appointmentDate)}
                </span>
              </Badge>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {!detail.isAddedSell && (
              <Button className="rounded-2xl" onClick={() => setSellDialogOpen(true)}>
                <CreditCard className="mr-2 h-4 w-4" />
                {t.appointmentDetailAddSell}
              </Button>
            )}

            <Button variant="outline" className="rounded-2xl" onClick={load}>
              <RefreshCcw className="mr-2 h-4 w-4" />
              {t.appointmentDetailRefresh}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-12">
            <div className="rounded-2xl border bg-background/40 p-4 md:col-span-7">
              <div className="text-xs text-muted-foreground">{t.appointmentDetailCustomerLabel}</div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold">{fullName}</div>
                <Button asChild variant="outline" size="sm" className="rounded-2xl">
                  <Link href={`/customers/detail?key=${detail.customerKey}`}>{t.appointmentDetailCustomerDetail}</Link>
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border bg-background/40 p-4 md:col-span-5">
              <div className="text-xs text-muted-foreground">{t.appointmentDetailServiceTotal}</div>
              <div className="mt-1 text-lg font-semibold">{fmtMoneyTRY(servicesTotal)}</div>
              <div className="mt-2 text-xs text-muted-foreground">
                {t.appointmentDetailServicesTitle}: {detail.services.length} {t.appointmentDetailItems}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-background/40 p-4">
            <div className="text-sm font-medium">{t.appointmentDetailNote}</div>
            <Textarea value={detail.note ?? ""} readOnly className="mt-2 min-h-24 rounded-2xl bg-background/30" />
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">{t.appointmentDetailServicesTitle}</div>
              <div className="text-xs text-muted-foreground">
                {detail.services.length} {t.appointmentDetailItems}
              </div>
            </div>

            <div className="rounded-2xl border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>{t.appointmentDetailServiceCol}</TableHead>
                    <TableHead className="w-24 text-right">{t.appointmentDetailQtyCol}</TableHead>
                    <TableHead className="w-40 text-right">{t.appointmentDetailUnitCol}</TableHead>
                    <TableHead className="w-44 text-right">{t.appointmentDetailTotalCol}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.services.map((s) => (
                    <TableRow key={s.serviceKey} className="hover:bg-muted/30">
                      <TableCell className="font-medium">{s.serviceName}</TableCell>
                      <TableCell className="text-right">{s.count}</TableCell>
                      <TableCell className="text-right">{fmtMoneyTRY(s.unitPrice)}</TableCell>
                      <TableCell className="text-right">{fmtMoneyTRY(s.totalPrice)}</TableCell>
                    </TableRow>
                  ))}

                  <TableRow className="bg-muted/25">
                    <TableCell colSpan={3} className="text-right font-semibold">
                      {t.appointmentDetailGrandTotal}
                    </TableCell>
                    <TableCell className="text-right text-base font-semibold">{fmtMoneyTRY(servicesTotal)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {detail.isAddedSell && sale && (
        <Card className="rounded-3xl border bg-background/60 backdrop-blur-xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-lg">{t.appointmentDetailSaleTitle}</CardTitle>
            <CardDescription>
              {t.appointmentDetailSaleSummaryTotal}: {fmtMoneyTRY(sale.totalAmount)} • {t.appointmentDetailSaleSummaryFirstPayment}: {fmtMoneyTRY(sale.firstPayment)} •{" "}
              {t.appointmentDetailSaleSummaryInstallments}: {sale.paidInstallmentCount}/{sale.installmentCount}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="rounded-2xl border bg-background/40 p-4">
                <div className="text-xs text-muted-foreground">{t.appointmentDetailSystemTotal}</div>
                <div className="mt-1 text-sm font-semibold">{fmtMoneyTRY(sale.systemTotalAmount)}</div>
              </div>
              <div className="rounded-2xl border bg-background/40 p-4">
                <div className="text-xs text-muted-foreground">{t.appointmentDetailSaleTotal}</div>
                <div className="mt-1 text-sm font-semibold">{fmtMoneyTRY(sale.totalAmount)}</div>
              </div>
              <div className="rounded-2xl border bg-background/40 p-4">
                <div className="text-xs text-muted-foreground">{t.appointmentDetailRemainingInstallment}</div>
                <div className="mt-1 text-sm font-semibold">{sale.installmentCount - sale.paidInstallmentCount}</div>
              </div>
              <div className="rounded-2xl border bg-background/40 p-4">
                <div className="text-xs text-muted-foreground">{t.appointmentDetailState}</div>
                <div className="mt-1">
                  {sale.paidInstallmentCount === sale.installmentCount ? (
                    <Badge className="rounded-xl bg-primary/15 text-primary border border-primary/25">{t.appointmentDetailClosed}</Badge>
                  ) : (
                    <Badge variant="secondary" className="rounded-xl">{t.appointmentDetailOngoing}</Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="w-20">{t.appointmentDetailInstallmentNo}</TableHead>
                    <TableHead className="w-44 text-right">{t.appointmentDetailInstallmentAmount}</TableHead>
                    <TableHead className="w-52">{t.appointmentDetailInstallmentDue}</TableHead>
                    <TableHead className="w-52">{t.appointmentDetailInstallmentPayment}</TableHead>
                    <TableHead className="w-28 text-right">{t.appointmentDetailInstallmentStatus}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sale.installments.map((x) => (
                    <TableRow key={x.installmentKey} className="hover:bg-muted/30">
                      <TableCell className="font-medium">{x.installmentNo}</TableCell>
                      <TableCell className="text-right">{fmtMoneyTRY(x.amount)}</TableCell>
                      <TableCell>{fmtDateTR(x.payableDate)}</TableCell>
                      <TableCell>{x.paymentDate ? fmtDateTR(x.paymentDate) : "-"}</TableCell>
                      <TableCell className="text-right">
                        {x.isPaid ? (
                          <Badge className="rounded-xl bg-primary/15 text-primary border border-primary/25">{t.appointmentDetailPaid}</Badge>
                        ) : (
                          <Button variant="outline" className="rounded-2xl" onClick={() => payInstallment(x.installmentKey)} disabled={saving}>
                            {t.appointmentDetailPay}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={sellDialogOpen} onOpenChange={setSellDialogOpen}>
        <DialogContent
          className={cn(
            "w-[calc(100vw-2rem)] sm:w-full",
            "max-w-2xl rounded-3xl border bg-background/70 backdrop-blur-xl",
            "p-0 overflow-hidden"
          )}
        >
          <div className="p-3">
            <DialogHeader className="space-y-2">
              <DialogTitle className="text-lg">{t.appointmentDetailAddSellDialogTitle}</DialogTitle>
              <DialogDescription>{t.appointmentDetailAddSellDialogDesc}</DialogDescription>
            </DialogHeader>

            <form onSubmit={sellForm.handleSubmit(onCreateSell)} className="mt-5 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t.appointmentDetailTotalAmountLabel}</Label>
                  <Input
                    inputMode="decimal"
                    {...sellForm.register("totalAmount")}
                    className={cn("rounded-2xl", sellForm.formState.errors.totalAmount && "border-destructive")}
                  />
                  <FieldError message={sellForm.formState.errors.totalAmount?.message} />
                </div>

                <div className="space-y-2">
                  <Label>{t.appointmentDetailFirstPaymentLabel}</Label>
                  <Input
                    inputMode="decimal"
                    {...sellForm.register("firstPayment")}
                    className={cn("rounded-2xl", sellForm.formState.errors.firstPayment && "border-destructive")}
                  />
                  <FieldError message={sellForm.formState.errors.firstPayment?.message} />
                </div>
              </div>

              <div
                className={cn(
                  "rounded-2xl border p-3 text-sm",
                  diff === 0 ? "bg-primary/5 border-primary/15" : "bg-destructive/5 border-destructive/20"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">{t.appointmentDetailCheckTitle}</span>
                  <span className={cn(diff === 0 ? "text-primary" : "text-destructive font-medium")}>
                    {diff === 0 ? t.appointmentDetailAmountsMatch : `${t.appointmentDetailDiff}: ${fmtMoneyTRY(diff)}`}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-medium">{t.appointmentDetailInstallmentPlanTitle}</div>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-2xl"
                  onClick={() =>
                    installmentsFA.append({
                      amount: 0,
                      dueDate: new Date().toISOString().slice(0, 10),
                    })
                  }
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {t.appointmentDetailAddInstallment}
                </Button>
              </div>

              <div className="rounded-2xl border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead className="w-16">#</TableHead>
                      <TableHead className="w-44 text-right">{t.appointmentDetailInstallmentAmount}</TableHead>
                      <TableHead className="w-52">{t.appointmentDetailInstallmentDue}</TableHead>
                      <TableHead className="w-24 text-right"></TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {installmentsFA.fields.map((f, idx) => (
                      <TableRow key={f.id} className="hover:bg-muted/30">
                        <TableCell className="font-medium">{idx + 1}</TableCell>

                        <TableCell className="text-right">
                          <Input
                            inputMode="decimal"
                            {...sellForm.register(`installmentDetails.${idx}.amount` as const)}
                            className={cn(
                              "rounded-2xl text-right",
                              sellForm.formState.errors.installmentDetails?.[idx]?.amount && "border-destructive"
                            )}
                          />
                          <FieldError message={sellForm.formState.errors.installmentDetails?.[idx]?.amount?.message} />
                        </TableCell>

                        <TableCell>
                          <Input
                            type="date"
                            {...sellForm.register(`installmentDetails.${idx}.dueDate` as const)}
                            className={cn(
                              "rounded-2xl",
                              sellForm.formState.errors.installmentDetails?.[idx]?.dueDate && "border-destructive"
                            )}
                          />
                          <FieldError message={sellForm.formState.errors.installmentDetails?.[idx]?.dueDate?.message} />
                        </TableCell>

                        <TableCell className="text-right">
                          <Button type="button" variant="ghost" className="rounded-2xl" onClick={() => installmentsFA.remove(idx)}>
                            {t.appointmentDetailDelete}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}

                    {installmentsFA.fields.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} className="py-6 text-center text-sm text-muted-foreground">
                          {t.appointmentDetailInstallmentEmptyHint}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <DialogFooter className="gap-2 pt-2">
                <Button type="button" variant="outline" className="rounded-2xl" disabled={saving} onClick={() => setSellDialogOpen(false)}>
                  {t.appointmentDetailCancel}
                </Button>
                <Button type="submit" className="rounded-2xl" disabled={!sellForm.formState.isValid || saving}>
                  {saving ? t.appointmentDetailSaving : t.appointmentDetailCreateSell}
                </Button>
              </DialogFooter>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
