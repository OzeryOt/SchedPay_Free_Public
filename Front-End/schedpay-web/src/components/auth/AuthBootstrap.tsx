"use client";

import { useEffect } from "react";
import { authService } from "@/services/auth.service";

export function AuthBootstrap() {
  useEffect(() => {
    authService.initFromStorage();
  }, []);

  return null;
}
