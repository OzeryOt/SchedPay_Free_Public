"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";

export default function AuthWatcher() {
  const router = useRouter();

  useEffect(() => {
    const expireDate = authService.getExpireDate();
    if (!expireDate) return;

    const timeout = expireDate.getTime() - Date.now();

    if (timeout <= 0) {
      authService.logout();
      router.replace("/auth/login");
      return;
    }

    const timer = setTimeout(() => {
      authService.logout();
      router.replace("/auth/login");
    }, timeout);

    return () => clearTimeout(timer);
  }, [router]);

  return null;
}
