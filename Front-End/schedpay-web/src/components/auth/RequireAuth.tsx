/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";

type AuthState =
  | { status: "checking" }
  | { status: "authorized" }
  | { status: "unauthorized" };

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({ status: "checking" });

  useEffect(() => {
    const ok = authService.isLoggedIn();

    if (!ok) {
      setState({ status: "unauthorized" });
      router.replace("/auth/login");
      return;
    }

    setState({ status: "authorized" });
  }, [router]);

  if (state.status === "checking") return null;
  if (state.status === "unauthorized") return null;

  return <>{children}</>;
}
