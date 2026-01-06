"use client";

import { useCallback, useState } from "react";
import { notifyError, notifySuccess } from "@/lib/notify";

type UseApiOptions = {
  successMessage?: string | ((data: unknown) => string);
  errorMessage?: string;
  toastOnSuccess?: boolean;
  toastOnError?: boolean;
};

export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async <T,>(
    fn: () => Promise<T>,
    opts?: UseApiOptions
  ): Promise<T | null> => {
    setLoading(true);
    setError(null);

    try {
      const data = await fn();

      if (opts?.toastOnSuccess) {
        const msg =
          typeof opts.successMessage === "function"
            ? opts.successMessage(data)
            : opts?.successMessage;

        if (msg) notifySuccess(msg);
      }

      return data;
    } catch (e: unknown) {
      const fallback = opts?.errorMessage ?? "İşlem başarısız.";
      setError(fallback);

      if (opts?.toastOnError !== false) {
        notifyError(e, fallback);
      }

      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, run };
}
