import "./globals.css";
import { ThemeProvider } from "@/components/app/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { AuthBootstrap } from "@/components/auth/AuthBootstrap";
import {LanguageProvider} from "@/config/language/language-context";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "SchedPay",
    template: "%s | SchedPay"
  },
  description: "SchedPay yönetim ve randevu sistemi",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body>
        <LanguageProvider>
          <ThemeProvider>
            <AuthBootstrap />
              {children}
            <Toaster richColors position="top-right" />
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
