"use client";

import * as React from "react";
import { z } from "zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { apiClient, ApiError } from "@/config/apiClient";
import { SuccessModel } from "@/models/api-response/successModel";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

import { User, Phone, Mail, Building2, AlertTriangle } from "lucide-react";

const turkishNameRegex = /^[A-Za-zÇĞİÖŞÜçğıöşü\s]+$/;
const phoneRegex = /^5\d{9}$/;

type Dict = (typeof i18n)[keyof typeof i18n];

function makeSchema(t: Dict) {
  return z
    .object({
      name: z.string().trim().min(1, t.valNameRequired).regex(turkishNameRegex, t.valNameRegex),
      surname: z.string().trim().min(1, t.valSurnameRequired).regex(turkishNameRegex, t.valSurnameRegex),
      phone: z.string().trim().min(1, t.valPhoneRequired).regex(phoneRegex, t.valPhoneRegex),
      email: z
        .string()
        .trim()
        .optional()
        .or(z.literal(""))
        .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), t.valEmailInvalid),
      isCompany: z.boolean(),
      companyName: z
        .string()
        .trim()
        .optional()
        .or(z.literal(""))
        .refine((v) => !v || turkishNameRegex.test(v), t.valCompanyNameRegex),
    })
    .superRefine((val, ctx) => {
      if (val.isCompany && (!val.companyName || val.companyName.trim().length === 0)) {
        ctx.addIssue({ code: "custom", path: ["companyName"], message: t.valCompanyNameRequired });
      }
    });
}

type FormValues = z.infer<ReturnType<typeof makeSchema>>;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

function FieldLabel({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mb-1 inline-flex items-center gap-2">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-xs text-muted-foreground">{children}</span>
    </div>
  );
}

const inputCls =
  "h-10 rounded-2xl bg-background/60 border-border/60 focus-visible:ring-2 focus-visible:ring-ring/60 " +
  "dark:bg-background/40 dark:border-border/50";

export default function NewCustomerPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const schema = React.useMemo(() => makeSchema(t), [t]);

  const [saving, setSaving] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      surname: "",
      phone: "",
      email: "",
      isCompany: false,
      companyName: "",
    },
    mode: "onChange",
  });

  const isCompany = form.watch("isCompany");

  const onSave: SubmitHandler<FormValues> = async (values) => {
    setFormError(null);

    const payload = {
      name: values.name.trim(),
      surname: values.surname.trim(),
      phone: values.phone.trim(),
      email: (values.email ?? "").trim(),
      isCompany: values.isCompany,
      companyName: values.isCompany ? (values.companyName ?? "").trim() : "",
    };

    const ac = apiClient.createAbortController();
    setSaving(true);
    try {
      const res = await apiClient.post<SuccessModel>(
        {
          controller: "Customer",
          action: "Create",
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        },
        payload
      );

      toast.success(res.message);

      form.reset({
        name: "",
        surname: "",
        phone: "",
        email: "",
        isCompany: false,
        companyName: "",
      });
      setFormError(null);
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;

      const msg = e instanceof ApiError ? e.message : t.customerCreateErrorGeneric;
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl p-4 md:p-8">
      <Card
        className={cn(
          "rounded-3xl border",
          "bg-background/55 backdrop-blur-xl",
          "shadow-sm shadow-black/5 dark:shadow-black/30"
        )}
      >
        <CardHeader className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="text-xl tracking-tight">{t.customerCreateTitle}</CardTitle>
              <CardDescription className="text-sm">{t.customerCreateSubtitle}</CardDescription>
            </div>

            <div className="hidden md:block rounded-2xl border bg-background/40 px-3 py-2 text-xs text-muted-foreground">
              {t.customers}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={form.handleSubmit(onSave)} className="space-y-6">
            {formError && (
              <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3 text-sm">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" />
                  <div className="text-destructive">{formError}</div>
                </div>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <FieldLabel icon={<User className="h-4 w-4" />}>{t.customerCreateNameLabel}</FieldLabel>
                <Input
                  placeholder={t.customerCreateNamePlaceholder}
                  {...form.register("name")}
                  className={cn(inputCls, form.formState.errors.name && "border-destructive")}
                  autoComplete="off"
                />
                <FieldError message={form.formState.errors.name?.message} />
              </div>

              <div className="space-y-2">
                <FieldLabel icon={<User className="h-4 w-4" />}>{t.customerCreateSurnameLabel}</FieldLabel>
                <Input
                  placeholder={t.customerCreateSurnamePlaceholder}
                  {...form.register("surname")}
                  className={cn(inputCls, form.formState.errors.surname && "border-destructive")}
                  autoComplete="off"
                />
                <FieldError message={form.formState.errors.surname?.message} />
              </div>

              <div className="space-y-2">
                <FieldLabel icon={<Phone className="h-4 w-4" />}>{t.customerCreatePhoneLabel}</FieldLabel>
                <Input
                  inputMode="numeric"
                  placeholder={t.customerCreatePhonePlaceholder}
                  {...form.register("phone")}
                  onChange={(e) => {
                    const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    form.setValue("phone", onlyDigits, { shouldValidate: true, shouldDirty: true });
                  }}
                  value={form.watch("phone") ?? ""}
                  className={cn(inputCls, form.formState.errors.phone && "border-destructive")}
                  autoComplete="off"
                />
                <FieldError message={form.formState.errors.phone?.message} />
              </div>

              <div className="space-y-2">
                <FieldLabel icon={<Mail className="h-4 w-4" />}>{t.customerCreateEmailLabel}</FieldLabel>
                <Input
                  type="email"
                  placeholder={t.customerCreateEmailPlaceholder}
                  {...form.register("email")}
                  className={cn(inputCls, form.formState.errors.email && "border-destructive")}
                  autoComplete="off"
                />
                <FieldError message={form.formState.errors.email?.message} />
              </div>
            </div>

            <Separator className="bg-border/60" />

            <div
              className={cn(
                "flex items-center justify-between gap-3 rounded-2xl border p-4",
                "bg-background/40 border-border/60",
                "shadow-sm shadow-black/5 dark:shadow-black/30"
              )}
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-medium">{t.customerCreateCompanyToggleTitle}</p>
                </div>
                <p className="text-xs text-muted-foreground">{t.customerCreateCompanyToggleDesc}</p>
              </div>

              <Switch
                checked={!!isCompany}
                onCheckedChange={(v) => {
                  form.setValue("isCompany", v, { shouldValidate: true, shouldDirty: true });
                  if (!v) form.setValue("companyName", "", { shouldValidate: true, shouldDirty: true });
                }}
              />
            </div>

            {isCompany && (
              <div className="space-y-2">
                <FieldLabel icon={<Building2 className="h-4 w-4" />}>{t.customerCreateCompanyNameLabel}</FieldLabel>
                <Input
                  placeholder={t.customerCreateCompanyNamePlaceholder}
                  {...form.register("companyName")}
                  className={cn(inputCls, form.formState.errors.companyName && "border-destructive")}
                  autoComplete="off"
                />
                <FieldError message={form.formState.errors.companyName?.message} />
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
              <Button
                type="button"
                variant="outline"
                className={cn("rounded-2xl border-border/60 bg-background/60 hover:bg-accent/40")}
                disabled={saving}
                onClick={() => {
                  setFormError(null);
                  form.reset({
                    name: "",
                    surname: "",
                    phone: "",
                    email: "",
                    isCompany: false,
                    companyName: "",
                  });
                }}
              >
                {t.customerCreateCancel}
              </Button>

              <Button type="submit" className="rounded-2xl" disabled={!form.formState.isValid || saving}>
                {saving ? t.customerCreateSaving : t.customerCreateSave}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
