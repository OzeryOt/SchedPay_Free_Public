export type Language = "en-EN" | "tr-TR";
const LANG_KEY = "app_language";

export function getStoredLanguage(): Language {
  if (typeof window === "undefined") return "en-EN";
  const stored = localStorage.getItem("app_language") as Language | null;
  return stored ?? "en-EN";
}

export function setStoredLanguage(lang: Language) {
  localStorage.setItem(LANG_KEY, lang);
}

import { useState, useEffect } from "react";

export function useLanguage(defaultLang: Language = "en-EN") {
  const [lang, setLang] = useState<Language>(() => getStoredLanguage());

  useEffect(() => {
    setStoredLanguage(lang);
  }, [lang]);

  return { lang, setLang };
}
