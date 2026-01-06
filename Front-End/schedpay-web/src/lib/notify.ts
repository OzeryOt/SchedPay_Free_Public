import { toast } from "sonner";
import { ApiError } from "@/config/apiClient";

export function notifySuccess(message: string) {
  toast.success(message);
}

export function notifyError(err: unknown, fallback = "İşlem başarısız.") {
  if (err instanceof ApiError) {
    toast.error(err.message);
    return;
  }

  if (err instanceof Error) {
    toast.error(err.message || fallback);
    return;
  }

  toast.error(fallback);
}
