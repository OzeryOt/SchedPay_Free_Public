import { ApiConfig } from "@/config/apiConfig";
import {i18n} from "@/config/language/i18n";
import { getStoredLanguage } from "@/config/language/language";
import { authService } from "@/services/auth.service";

export type RetryPolicy = { count: number; delayMs: number };

export type RequestParameters = {
  controller?: string;
  action?: string;
  baseUrl?: string;
  fullEndPoint?: string;
  params?: Record<string, string | number | boolean | null | undefined>;
  headers?: Record<string, string>;
  loginHeader?: boolean;
  timeoutMs?: number;
  retry?: RetryPolicy;
  cacheKey?: string;
  withCredentials?: boolean;
  signal?: AbortSignal;
};

export type ApiErrorCode =
  | "NETWORK"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMIT"
  | "SERVER"
  | "TIMEOUT"
  | "HTTP"
  | "UNKNOWN";

export class ApiError extends Error {
  constructor(
    public code: ApiErrorCode,
    message: string,
    public status: number,
    public raw: unknown
  ) {
    super(message);
  }
}

type CacheEntry = { expiresAt: number; value: unknown };
const cache = new Map<string, CacheEntry>();

function buildUrl(rp: Partial<RequestParameters>, key?: string) {
  let url = rp.fullEndPoint ? rp.fullEndPoint : urlFromController(rp);
  const qp = buildQueryParams(rp.params);
  if (qp) url += (url.includes("?") ? "&" : "?") + qp;
  if (key) url += (url.includes("?") ? "&" : "?") + key;
  return url;
}

function urlFromController(rp: Partial<RequestParameters>) {
  const base = (rp.baseUrl ?? ApiConfig.baseUrl).replace(/\/+$/, "");
  if (!base) throw new Error("API baseUrl tanımlı değil.");

  const controller = (rp.controller ?? "").replace(/^\/+|\/+$/g, "");
  const action = (rp.action ?? "").replace(/^\/+|\/+$/g, "");
  let out = `${base}/${controller}`;
  if (action) out += `/${action}`;
  return out;
}

function buildQueryParams(params?: RequestParameters["params"]) {
  if (!params) return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === null || v === undefined) continue;
    sp.set(k, String(v));
  }
  return sp.toString();
}

function buildHeaders(rp: Partial<RequestParameters>) {
  const lang = getStoredLanguage();
  const h: Record<string, string> = {
    "Content-Type": "application/json",
    "Accept-Language": lang,
    ...(rp.headers ?? {})
  };

  if (rp.loginHeader) {
    const t = authService.getToken();
    if (t) h.Authorization = `Bearer ${t}`;
  }
  return h;
}

function getCache<T>(key?: string): T | undefined {
  if (!key) return undefined;
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return undefined;
  }
  return entry.value as T;
}

function setCache<T>(key: string, value: T, ttlMs: number) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

function mergeSignals(a?: AbortSignal, b?: AbortSignal) {
  if (!a && !b) return undefined;
  if (a && !b) return a;
  if (!a && b) return b;

  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  a!.addEventListener("abort", onAbort, { once: true });
  b!.addEventListener("abort", onAbort, { once: true });
  return ctrl.signal;
}

// --- Error Mapping with i18n
function mapError(err: unknown): ApiError {
  const lang = getStoredLanguage();
  const t = i18n[lang] || i18n["tr-TR"];

  if (err instanceof ApiError) return err;
  if (err instanceof DOMException && err.name === "AbortError") {
    return new ApiError("TIMEOUT", t.timeoutMessage || "İstek zaman aşımına uğradı.", 408, err);
  }
  if (err instanceof TypeError) {
    return new ApiError("NETWORK", t.networkErrorMessage || "Sunucuya ulaşılamadı.", 0, err);
  }
  return new ApiError("UNKNOWN", t.unknownErrorMessage || "Beklenmeyen hata.", 0, err);
}

function mapHttpStatus(status: number, body: unknown): ApiError {
  const lang = getStoredLanguage();
  const t = i18n[lang] || i18n["tr-TR"];

  if (status === 401) return new ApiError("UNAUTHORIZED", t.unauthorized || "Oturum süresi doldu ya da Oturum bulunamadı.", status, body);
  if (status === 403) return new ApiError("FORBIDDEN", t.forbidden || "Bu işlem için yetkiniz yok.", status, body);
  if (status === 404) return new ApiError("NOT_FOUND", t.notFound || "Kaynak bulunamadı.", status, body);
  if (status === 409) return new ApiError("CONFLICT", t.conflict || "Çakışma oluştu.", status, body);
  if (status === 429) return new ApiError("RATE_LIMIT", t.rateLimit || "Çok fazla istek.", status, body);
  if (status >= 500) return new ApiError("SERVER", t.serverError || "Sunucu hatası.", status, body);

  const message =
    typeof body === "object" && body !== null && "message" in body
      ? String((body as { message?: unknown }).message)
      : t.httpError || "İstek başarısız.";
  return new ApiError("HTTP", message, status, body);
}

async function request<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  rp: Partial<RequestParameters>,
  body?: unknown,
  key?: string
): Promise<T> {
  const timeoutMs = rp.timeoutMs ?? 20000;
  const retry = rp.retry ?? { count: 0, delayMs: 0 };
  const withCredentials = rp.withCredentials ?? false;

  const url = buildUrl(rp, key);
  const headers = buildHeaders(rp);
  const cacheKey = rp.cacheKey;
  const cached = getCache<T>(cacheKey);
  if (method === "GET" && cached !== undefined) return cached;

  let lastErr: unknown;
  for (let attempt = 0; attempt <= retry.count; attempt++) {
    const timeoutCtrl = new AbortController();
    const timerId = setTimeout(() => timeoutCtrl.abort(), timeoutMs);

    try {
      const signal = mergeSignals(rp.signal, timeoutCtrl.signal);
      const res = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: withCredentials ? "include" : "same-origin",
        signal,
        cache: "no-store"
      });
      clearTimeout(timerId);

      if (!res.ok) {
        let payload: unknown = null;
        try { payload = await res.json(); } catch {}
        throw mapHttpStatus(res.status, payload);
      }

      const data = (await res.json()) as T;
      if (method === "GET" && cacheKey) setCache(cacheKey, data, 60_000);
      return data;
    } catch (e: unknown) {
      clearTimeout(timerId);
      lastErr = e;
      const apiErr = mapError(e);
      const retryable = ["NETWORK", "TIMEOUT", "SERVER", "RATE_LIMIT"].includes(apiErr.code);
      if (!retryable || attempt === retry.count) throw apiErr;
      await sleep(retry.delayMs * Math.max(1, attempt + 1));
    }
  }

  throw mapError(lastErr);
}

export const apiClient = {
  get<T>(rp: Partial<RequestParameters>, key?: string) { return request<T>("GET", rp, undefined, key); },
  post<T>(rp: Partial<RequestParameters>, body: unknown, key?: string) { return request<T>("POST", rp, body, key); },
  put<T>(rp: Partial<RequestParameters>, body: unknown, key?: string) { return request<T>("PUT", rp, body, key); },
  delete<T>(rp: Partial<RequestParameters>, key?: string) { return request<T>("DELETE", rp, undefined, key); },
  createAbortController() { return new AbortController(); },
  invalidate(cacheKey: string) { cache.delete(cacheKey); }
};
