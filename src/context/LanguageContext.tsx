import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { UiLanguage } from "../types/app";

const STORAGE_KEY = "apelingo-ui-lang";

type LanguageContextValue = {
  lang: UiLanguage;
  setLang: (lang: UiLanguage) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readSavedLanguage(): UiLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ta" || saved === "en") return saved;
  } catch {
    // Private browsing can block localStorage. Default to English.
  }
  return "en";
}

/**
 * Holds the Tamil / English UI toggle.
 * This is only the *interface* language. Board language is stored on each board later.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<UiLanguage>(readSavedLanguage);

  useEffect(() => {
    document.documentElement.lang = lang === "ta" ? "ta" : "en";
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore if storage is blocked.
    }
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang: (next: UiLanguage) => setLangState(next),
    }),
    [lang],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return ctx;
}
