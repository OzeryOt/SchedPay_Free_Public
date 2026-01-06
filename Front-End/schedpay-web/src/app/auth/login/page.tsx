"use client";

import {Button} from "@/components/ui/button";
import {apiClient, ApiError} from "@/config/apiClient";
import {SuccessModel} from "@/models/api-response/successModel";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {ArrowLeft, ArrowRight, Eye, EyeOff} from "lucide-react";

import { authService } from "@/services/auth.service";
import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

export default function LoginPage() {
  const router = useRouter();
  const { lang } = useLanguageContext();

  const t = useMemo(() => i18n[lang], [lang]);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);

  useEffect(() => {
    if (authService.isLoggedIn()) {
      toast.error(t.loginAlreadyLoggedIn);
      router.replace("/");
    }
  }, [router, t]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      toast.error(t.loginRequiredFields);
      return;
    }

    setLoading(true);
    try {
      await authService.login({ username: username.trim(), password });
      toast.success(t.loginSuccess);
      router.replace("/");
    } catch {
      toast.error(t.loginInvalidCredentials);
    } finally {
      setLoading(false);
    }
  };

  const handleTestApi = async () => {
    setTestLoading(true);
    const ac = apiClient.createAbortController();

    try {
      const json = await apiClient.get<SuccessModel>({
        controller: "Test",
        signal: ac.signal,
      })

      if (json.success) {
        const msg = json.message;
        toast.success(msg);
        setTestLoading(false);
        return;
      }
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;

      const msg = e instanceof ApiError ? e.message : t.dashboardLoadError;
      toast.error(msg);
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-slate-800 px-4">
      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur border border-slate-700 rounded-2xl shadow-2xl p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-white tracking-tight">
            {t.loginTitle}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {t.loginSubtitle}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              {t.loginUsernameLabel}
            </label>
            <input
              type="email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder={t.loginUsernamePlaceholder}
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              {t.loginPasswordLabel}
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 pr-10 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder={t.loginPasswordPlaceholder}
                autoComplete="current-password"
              />

              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200 focus:outline-none"
                aria-label={showPassword ? t.loginHidePassword : t.loginShowPassword}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-500 transition-colors px-4 py-2 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t.loginLoading : t.loginButton}
          </button>

          <button
            onClick={() => void handleTestApi()}
            disabled={testLoading}
            className="w-full flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-500 transition-colors px-4 py-2 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {testLoading ? t.loading : t.btnApiTest}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {t.loginFooterBrand}. {t.loginFooterRights}
        </div>

        <br/>

        <Button asChild
                className="w-full flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-500 transition-colors px-4 py-2 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed">
          <Link href="/private-users/create">
            {t.goCreatePrivateUser}
            <ArrowRight className="mr-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
