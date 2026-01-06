"use client";

import * as React from "react";
import {SubmitHandler, useForm} from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, User as UserIcon, Mail, Lock, IdCard, KeyRound } from "lucide-react";

import { apiClient, ApiError } from "@/config/apiClient";
import { SuccessModel } from "@/models/api-response/successModel";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const nameRegex = /^[A-Za-zÇĞİÖŞÜçğıöşü\s]+$/;

type FormValues = {
  secretPass: string;
  name: string;
  surname: string;
  username: string;
  email: string;
  password: string;
};

export default function PrivateUserCreatePage() {
  const { lang } = useLanguageContext();
  const t = React.useMemo(() => i18n[lang], [lang]);

  const schema = React.useMemo(
    () =>
      z.object({
        secretPass: z.string().trim().min(1, t.secretPassRequired),
        name: z.string().trim().min(1, t.userCreateValNameRequired).regex(nameRegex, t.userCreateValNameRegex),
        surname: z.string().trim().min(1, t.userCreateValSurnameRequired).regex(nameRegex, t.userCreateValSurnameRegex),
        username: z
          .string()
          .trim()
          .min(3, t.userCreateValUsernameMin)
          .max(50, t.userCreateValUsernameMax)
          .regex(/^[a-zA-Z0-9._-]+$/, t.userCreateValUsernameRegex),
        email: z.string().trim().min(1, t.userCreateValEmailRequired).email(t.userCreateValEmailInvalid),
        password: z.string().min(8, t.userCreateValPasswordMin),
      }),
    [t]
  );

  const [saving, setSaving] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showSecretPass, setShowSecretPass] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { secretPass: "", name: "", surname: "", username: "", email: "", password: "" },
    mode: "onChange",
  });

  const onSave: SubmitHandler<FormValues> = async (values) => {
    setFormError(null);

    const payload = {
      name: values.name.trim(),
      surname: values.surname.trim(),
      username: values.username.trim(),
      email: values.email.trim(),
      password: values.password,
    };

    const ac = apiClient.createAbortController();
    setSaving(true);
    try {
      const res = await apiClient.post<SuccessModel>(
        {
          controller: "PrivateUser",
          action: "Create",
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
          headers: {
            "Content-Type": "application/json",
            "x-secret-pass": values.secretPass.trim(),
          },
        },
        payload
      );

      toast.success(res.message || t.userCreateSuccess);
      form.reset({ secretPass: "", name: "", surname: "", username: "", email: "", password: "" });
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof ApiError ? e.message : t.userCreateErrorGeneric;
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "h-10 rounded-2xl bg-background/60 border-border/60 " +
    "focus-visible:ring-2 focus-visible:ring-ring/60 " +
    "dark:bg-background/40 dark:border-border/50";

  const FieldError = ({ msg }: { msg?: string }) => {
    if (!msg) return null;
    return <p className="mt-1 text-xs text-destructive">{msg}</p>;
  };

  return (
    <div className="mx-auto w-full max-w-3xl p-4 md:p-8">
      <Card className={cn("rounded-3xl border", "bg-background/55 backdrop-blur-xl", "shadow-sm shadow-black/5 dark:shadow-black/30")}>
        <CardHeader className="space-y-2">
          <CardTitle className="text-xl tracking-tight">{t.userCreateTitle}</CardTitle>
          <CardDescription className="text-sm">{t.userCreateSubtitle}</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={form.handleSubmit(onSave)} className="space-y-6">
            {formError && (
              <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {formError}
              </div>
            )}

            <div className="space-y-2">
              <Label className="inline-flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-muted-foreground" />
                {t.secretPassTitle}
              </Label>
              <div className="relative">
                <Input
                  type={showSecretPass ? "text" : "password"}
                  {...form.register("secretPass")}
                  placeholder={t.secretPassPlaceholder}
                  className={cn(inputCls, "pr-10", form.formState.errors.password && "border-destructive")}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowSecretPass((v) => !v)}
                  aria-label={showSecretPass ? t.userCreateHidePassword : t.userCreateShowPassword}
                >
                  {showSecretPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              <FieldError msg={form.formState.errors.secretPass?.message} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="inline-flex items-center gap-2">
                  <UserIcon className="h-4 w-4 text-muted-foreground" />
                  {t.userCreateNameLabel}
                </Label>
                <Input
                  {...form.register("name")}
                  placeholder={t.userCreateNamePlaceholder}
                  className={cn(inputCls, form.formState.errors.name && "border-destructive")}
                  autoComplete="off"
                />
                <FieldError msg={form.formState.errors.name?.message} />
              </div>

              <div className="space-y-2">
                <Label className="inline-flex items-center gap-2">
                  <UserIcon className="h-4 w-4 text-muted-foreground" />
                  {t.userCreateSurnameLabel}
                </Label>
                <Input
                  {...form.register("surname")}
                  placeholder={t.userCreateSurnamePlaceholder}
                  className={cn(inputCls, form.formState.errors.surname && "border-destructive")}
                  autoComplete="off"
                />
                <FieldError msg={form.formState.errors.surname?.message} />
              </div>

              <div className="space-y-2">
                <Label className="inline-flex items-center gap-2">
                  <IdCard className="h-4 w-4 text-muted-foreground" />
                  {t.userCreateUsernameLabel}
                </Label>
                <Input
                  {...form.register("username")}
                  placeholder={t.userCreateUsernamePlaceholder}
                  className={cn(inputCls, form.formState.errors.username && "border-destructive")}
                  autoComplete="username"
                />
                <FieldError msg={form.formState.errors.username?.message} />
              </div>

              <div className="space-y-2">
                <Label className="inline-flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  {t.userCreateEmailLabel}
                </Label>
                <Input
                  type="email"
                  {...form.register("email")}
                  placeholder={t.userCreateEmailPlaceholder}
                  className={cn(inputCls, form.formState.errors.email && "border-destructive")}
                  autoComplete="email"
                />
                <FieldError msg={form.formState.errors.email?.message} />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="inline-flex items-center gap-2">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                  {t.userCreatePasswordLabel}
                </Label>

                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    {...form.register("password")}
                    placeholder={t.userCreatePasswordPlaceholder}
                    className={cn(inputCls, "pr-10", form.formState.errors.password && "border-destructive")}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? t.userCreateHidePassword : t.userCreateShowPassword}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>

                <FieldError msg={form.formState.errors.password?.message} />
                <div className="text-xs text-muted-foreground">{t.userCreatePasswordHint}</div>
              </div>
            </div>

            <Separator className="bg-border/60" />

            <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
              <Button
                type="button"
                variant="outline"
                className="rounded-2xl border-border/60 bg-background/60 hover:bg-accent/40"
                disabled={saving}
                onClick={() => form.reset({ secretPass: "", name: "", surname: "", username: "", email: "", password: "" })}
              >
                {t.commonClear}
              </Button>

              <Button type="submit" className="rounded-2xl" disabled={!form.formState.isValid || saving}>
                {saving ? t.commonSaving : t.commonSave}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
