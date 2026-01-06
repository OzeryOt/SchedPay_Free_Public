"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

import { apiClient, ApiError } from "@/config/apiClient";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import { RefreshCcw, ArrowLeft, Mail, Phone, CalendarClock, ClipboardList } from "lucide-react";

type CustomerAppointmentDto = {
  key: string;
  title: string;
  appointmentDate: string;
  isAddedSale: boolean;
  serviceCount: number;
  totalServiceCount: number;
};

type CustomerDetailDto = {
  key: string;
  name: string;
  surname: string;
  phone: string;
  email: string;
  address: string | null;
  totalAppointment: number;
  totalService: number;
  createdDate: string;
  appointments: CustomerAppointmentDto[];
};

function fmtDateTimeTR(iso: string) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

function fmtDateTR(iso: string) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" }).format(d);
}

function SkeletonBlock() {
  return (
    <div className="grid gap-3">
      <div className="h-10 w-full rounded-2xl bg-muted/40" />
      <div className="h-28 w-full rounded-2xl bg-muted/40" />
      <div className="h-40 w-full rounded-2xl bg-muted/40" />
    </div>
  );
}

export default function CustomerDetailPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const searchParams = useSearchParams();
  const router = useRouter();
  const key = searchParams.get("key");

  React.useEffect(() => {
    if (!key) {
      toast.error(t.customerDetailInvalidLink);
      router.push("/customers/list");
    }
  }, [key, router, t.customerDetailInvalidLink]);

  const [loading, setLoading] = React.useState(true);
  const [detail, setDetail] = React.useState<CustomerDetailDto | null>(null);

  const load = React.useCallback(async () => {
    if (!key) return;

    setLoading(true);
    try {
      const ac = apiClient.createAbortController();

      const res = await apiClient.get<CustomerDetailDto>({
        controller: "Customer",
        action: "Detail",
        params: { key },
        loginHeader: true,
        timeoutMs: 20000,
        retry: { count: 1, delayMs: 600 },
        signal: ac.signal,
      });

      setDetail(res);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : t.customerDetailLoadError;
      toast.error(msg);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [key, t.customerDetailLoadError]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl p-4 md:p-8">
        <Card className={cn("rounded-3xl border", "bg-background/55 backdrop-blur-xl")}>
          <CardHeader>
            <CardTitle className="text-xl">{t.customerDetailTitle}</CardTitle>
            <CardDescription>{t.customerDetailLoading}</CardDescription>
          </CardHeader>
          <CardContent>
            <SkeletonBlock />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="mx-auto w-full max-w-5xl p-4 md:p-8">
        <Card className={cn("rounded-3xl border", "bg-background/55 backdrop-blur-xl")}>
          <CardHeader>
            <CardTitle className="text-xl">{t.customerDetailTitle}</CardTitle>
            <CardDescription>{t.customerDetailNotFound}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="outline"
              className={cn("rounded-2xl", "border-border/60 bg-background/60 hover:bg-accent/40")}
              onClick={() => void load()}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              {t.refresh}
            </Button>

            <Button asChild className="rounded-2xl">
              <Link href="/customers/list">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t.customersBackToList}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const fullName = `${detail.name} ${detail.surname}`.trim();
  const emailText = detail.email?.trim() ? detail.email : t.customerDetailNoEmail;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-8">
      <Card className={cn("rounded-3xl border", "bg-background/55 backdrop-blur-xl")}>
        <CardHeader className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl">{fullName}</CardTitle>

            <CardDescription className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-medium">
                <Phone className="h-4 w-4 text-muted-foreground" />
                {detail.phone}
              </span>

              <span className="text-muted-foreground">•</span>

              <span className="inline-flex items-center gap-1">
                <Mail className="h-4 w-4 text-muted-foreground" />
                {emailText}
              </span>

              <span className="text-muted-foreground">•</span>

              <span className="inline-flex items-center gap-1">
                <CalendarClock className="h-4 w-4 text-muted-foreground" />
                {t.customerDetailCreatedAt.replace("{date}", fmtDateTR(detail.createdDate))}
              </span>
            </CardDescription>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="outline"
              className={cn("rounded-2xl", "border-border/60 bg-background/60 hover:bg-accent/40")}
              onClick={() => void load()}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              {t.refresh}
            </Button>

            <Button asChild className="rounded-2xl">
              <Link href="/customers/list">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t.customersBackToList}
              </Link>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div
              className={cn(
                "rounded-2xl border p-4",
                "bg-background/40",
                "border-border/60",
                "shadow-sm shadow-black/5 dark:shadow-black/30"
              )}
            >
              <div className="text-xs text-muted-foreground">{t.customerDetailTotalAppointments}</div>
              <div className="mt-1 text-lg font-semibold">{detail.totalAppointment}</div>
            </div>

            <div
              className={cn(
                "rounded-2xl border p-4",
                "bg-background/40",
                "border-border/60",
                "shadow-sm shadow-black/5 dark:shadow-black/30"
              )}
            >
              <div className="text-xs text-muted-foreground">{t.customerDetailTotalServices}</div>
              <div className="mt-1 text-lg font-semibold">{detail.totalService}</div>
            </div>
          </div>

          <Separator />

          {/* Appointments */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-sm font-medium">
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
                {t.customerDetailAppointmentsTitle}
              </div>

              <div className="text-xs text-muted-foreground">
                {t.customerDetailRecords.replace("{count}", String(detail.appointments.length))}
              </div>
            </div>

            <div className="rounded-2xl border border-border/60 bg-background/40">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.customerDetailColTitle}</TableHead>
                    <TableHead className="w-52.5">{t.customerDetailColDate}</TableHead>
                    <TableHead className="w-37.5 text-right">{t.customerDetailColServices}</TableHead>
                    <TableHead className="w-35 text-right">{t.customerDetailColSale}</TableHead>
                    <TableHead className="w-35 text-right"></TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {detail.appointments.map((a) => (
                    <TableRow key={a.key} className="hover:bg-accent/20">
                      <TableCell className="font-medium">{a.title}</TableCell>
                      <TableCell>{fmtDateTimeTR(a.appointmentDate)}</TableCell>

                      <TableCell className="text-right">
                        <span className="font-medium">{a.serviceCount}</span>
                        <span className="text-muted-foreground"> / {a.totalServiceCount}</span>
                      </TableCell>

                      <TableCell className="text-right">
                        {a.isAddedSale ? (
                          <Badge
                            className={cn(
                              "border",
                              "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
                              "dark:bg-emerald-400/10 dark:text-emerald-200 dark:border-emerald-400/20"
                            )}
                          >
                            {t.customerDetailSaleYes}
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="rounded-xl">
                            {t.customerDetailSaleNo}
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          asChild
                          variant="outline"
                          className={cn("rounded-2xl", "border-border/60 bg-background/60 hover:bg-accent/40")}
                        >
                          <Link href={`/appointments/detail?key=${a.key}`}>{t.detail}</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}

                  {detail.appointments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                        {t.customerDetailNoAppointments}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
