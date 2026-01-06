"use client";

import * as React from "react";
import { toast } from "sonner";

import { apiClient, ApiError } from "@/config/apiClient";
import { SuccessModel } from "@/models/api-response/successModel";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type ProfileDraft = {
  name: string;
  surname: string;
  phone: string;
  email: string;
};

type SettingsTab = "profile" | "password" | "backup";

const isSettingsTab = (v: string): v is SettingsTab => v === "profile" || v === "password" || v === "backup";

export default function SettingsPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const [activeTab, setActiveTab] = React.useState<SettingsTab>("profile");

  const [profile, setProfile] = React.useState<ProfileDraft>({
    name: "",
    surname: "",
    phone: "",
    email: "",
  });

  const [pwd, setPwd] = React.useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [savingProfile, setSavingProfile] = React.useState(false);
  const [savingPassword, setSavingPassword] = React.useState(false);
  const [backingUp, setBackingUp] = React.useState(false);

  const profileErrors = React.useMemo(() => {
    const e: Partial<Record<keyof ProfileDraft, string>> = {};
    const trNameRegex = /^[A-Za-zÇĞİÖŞÜçğıöşü\s]+$/;

    if (!profile.name.trim()) e.name = t.settingsValNameRequired;
    else if (!trNameRegex.test(profile.name.trim())) e.name = t.settingsValNameRegex;

    if (!profile.surname.trim()) e.surname = t.settingsValSurnameRequired;
    else if (!trNameRegex.test(profile.surname.trim())) e.surname = t.settingsValSurnameRegex;

    if (profile.phone.trim()) {
      const phoneRegex = /^5\d{9}$/;
      if (!phoneRegex.test(profile.phone.trim())) e.phone = t.settingsValPhoneRegex;
    }

    if (profile.email.trim()) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim());
      if (!emailOk) e.email = t.settingsValEmailInvalid;
    }

    return e;
  }, [profile, t]);

  const canSaveProfile = Object.keys(profileErrors).length === 0;

  const passwordErrors = React.useMemo(() => {
    const e: Record<string, string> = {};

    if (!pwd.currentPassword.trim()) e.currentPassword = t.settingsValCurrentPasswordRequired;
    if (!pwd.newPassword.trim()) e.newPassword = t.settingsValNewPasswordRequired;
    if (!pwd.confirmPassword.trim()) e.confirmPassword = t.settingsValConfirmPasswordRequired;

    if (pwd.newPassword && pwd.newPassword.length < 8) e.newPassword = t.settingsValNewPasswordMin;

    if (pwd.newPassword && pwd.confirmPassword && pwd.newPassword !== pwd.confirmPassword) {
      e.confirmPassword = t.settingsValPasswordMismatch;
    }

    if (pwd.currentPassword && pwd.newPassword && pwd.currentPassword === pwd.newPassword) {
      e.newPassword = t.settingsValNewPasswordSameAsCurrent;
    }

    return e;
  }, [pwd, t]);

  const canSavePassword = Object.keys(passwordErrors).length === 0;

  const onSaveProfile = async () => {
    setSavingProfile(true);
    try {
      toast.message(t.settingsProfileToastBase);
    } finally {
      setSavingProfile(false);
    }
  };

  const onSavePassword = async () => {
    setSavingPassword(true);
    try {
      toast.message(t.settingsPasswordToastBase);
    } finally {
      setSavingPassword(false);
    }
  };

  const onBackup = async () => {
    const ac = apiClient.createAbortController();
    setBackingUp(true);
    try {
      const res = await apiClient.post<SuccessModel>(
        {
          controller: "System",
          action: "Backup",
          loginHeader: true,
          timeoutMs: 120000,
          retry: { count: 0, delayMs: 0 },
          signal: ac.signal,
        },
        {}
      );

      toast.success(res.message);
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof ApiError ? e.message : t.settingsBackupErrorGeneric;
      toast.error(msg);
    } finally {
      setBackingUp(false);
    }
  };

  const FieldError = ({ msg }: { msg?: string }) => {
    if (!msg) return null;
    return <p className="mt-1 text-xs text-destructive">{msg}</p>;
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-8">
      <Card className="rounded-2xl">
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl">{t.settingsTitle}</CardTitle>
            <CardDescription>{t.settingsSubtitle}</CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary">{t.settingsBeta}</Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <Tabs
            value={activeTab}
            onValueChange={(v) => {
              if (isSettingsTab(v)) setActiveTab(v);
            }}
          >
            <TabsList className="grid w-full grid-cols-3 rounded-2xl">
              <TabsTrigger value="profile" className="rounded-2xl">
                {t.settingsTabProfile}
              </TabsTrigger>
              <TabsTrigger value="password" className="rounded-2xl">
                {t.settingsTabPassword}
              </TabsTrigger>
              <TabsTrigger value="backup" className="rounded-2xl">
                {t.settingsTabBackup}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="mt-6">
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-lg">{t.settingsProfileTitle}</CardTitle>
                  <CardDescription>{t.settingsProfileSubtitle}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>{t.settingsProfileNameLabel}</Label>
                      <Input
                        value={profile.name}
                        onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                        className={cn(profileErrors.name && "border-destructive")}
                        autoComplete="off"
                      />
                      <FieldError msg={profileErrors.name} />
                    </div>

                    <div className="space-y-2">
                      <Label>{t.settingsProfileSurnameLabel}</Label>
                      <Input
                        value={profile.surname}
                        onChange={(e) => setProfile((p) => ({ ...p, surname: e.target.value }))}
                        className={cn(profileErrors.surname && "border-destructive")}
                        autoComplete="off"
                      />
                      <FieldError msg={profileErrors.surname} />
                    </div>

                    <div className="space-y-2">
                      <Label>{t.settingsProfilePhoneLabel}</Label>
                      <Input
                        inputMode="numeric"
                        placeholder={t.settingsProfilePhonePlaceholder}
                        value={profile.phone}
                        onChange={(e) => {
                          const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 10);
                          setProfile((p) => ({ ...p, phone: onlyDigits }));
                        }}
                        className={cn(profileErrors.phone && "border-destructive")}
                        autoComplete="off"
                      />
                      <FieldError msg={profileErrors.phone} />
                    </div>

                    <div className="space-y-2">
                      <Label>{t.settingsProfileEmailLabel}</Label>
                      <Input
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                        className={cn(profileErrors.email && "border-destructive")}
                        autoComplete="off"
                      />
                      <FieldError msg={profileErrors.email} />
                    </div>
                  </div>

                  <Separator />

                  <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-2xl"
                      disabled={savingProfile}
                      onClick={() => setProfile({ name: "", surname: "", phone: "", email: "" })}
                    >
                      {t.settingsClear}
                    </Button>
                    <Button
                      type="button"
                      className="rounded-2xl"
                      disabled={!canSaveProfile || savingProfile}
                      onClick={onSaveProfile}
                    >
                      {savingProfile ? t.settingsSaving : t.settingsSave}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="password" className="mt-6">
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-lg">{t.settingsPasswordTitle}</CardTitle>
                  <CardDescription>{t.settingsPasswordSubtitle}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2 md:col-span-2">
                      <Label>{t.settingsPasswordCurrentLabel}</Label>
                      <Input
                        type="password"
                        value={pwd.currentPassword}
                        onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))}
                        className={cn(passwordErrors.currentPassword && "border-destructive")}
                        autoComplete="current-password"
                      />
                      <FieldError msg={passwordErrors.currentPassword} />
                    </div>

                    <div className="space-y-2">
                      <Label>{t.settingsPasswordNewLabel}</Label>
                      <Input
                        type="password"
                        value={pwd.newPassword}
                        onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))}
                        className={cn(passwordErrors.newPassword && "border-destructive")}
                        autoComplete="new-password"
                      />
                      <FieldError msg={passwordErrors.newPassword} />
                    </div>

                    <div className="space-y-2">
                      <Label>{t.settingsPasswordConfirmLabel}</Label>
                      <Input
                        type="password"
                        value={pwd.confirmPassword}
                        onChange={(e) => setPwd((p) => ({ ...p, confirmPassword: e.target.value }))}
                        className={cn(passwordErrors.confirmPassword && "border-destructive")}
                        autoComplete="new-password"
                      />
                      <FieldError msg={passwordErrors.confirmPassword} />
                    </div>
                  </div>

                  <Separator />

                  <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-2xl"
                      disabled={savingPassword}
                      onClick={() => setPwd({ currentPassword: "", newPassword: "", confirmPassword: "" })}
                    >
                      {t.settingsClear}
                    </Button>
                    <Button
                      type="button"
                      className="rounded-2xl"
                      disabled={!canSavePassword || savingPassword}
                      onClick={onSavePassword}
                    >
                      {savingPassword ? t.settingsPasswordUpdating : t.settingsPasswordUpdate}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="backup" className="mt-6">
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-lg">{t.settingsBackupTitle}</CardTitle>
                  <CardDescription>{t.settingsBackupSubtitle}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="rounded-2xl border p-4">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div className="space-y-1">
                        <div className="text-sm font-medium">{t.settingsBackupManualTitle}</div>
                        <div className="text-xs text-muted-foreground">
                          {t.settingsBackupEndpointHint} <span className="font-mono">/System/Backup</span> (SuccessModel)
                        </div>
                      </div>

                      <Button type="button" className="rounded-2xl" disabled={backingUp} onClick={onBackup}>
                        {backingUp ? t.settingsBackupWorking : t.settingsBackupAction}
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="text-xs text-muted-foreground">{t.settingsBackupRoadmap}</div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
