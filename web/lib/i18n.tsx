"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { HE } from "./he";

export type Lang = "en" | "he";
const KEY = "gl.lang";
type Params = Record<string, string | number>;

function detect(): Lang {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "en" || saved === "he") return saved;
  } catch { /* ignore */ }
  return typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("he") ? "he" : "en";
}

/** English source text is the key. Hebrew comes from the dictionary, anything missing stays English. {name} placeholders are filled from params. */
export function translate(lang: Lang, text: string, params?: Params): string {
  let out = lang === "he" ? HE[text] ?? text : text;
  if (params) for (const [k, v] of Object.entries(params)) out = out.split(`{${k}}`).join(String(v));
  return out;
}

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (text: string, params?: Params) => string };
const I18n = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (text, params) => translate("en", text, params) });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => setLangState(detect()), []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { window.localStorage.setItem(KEY, l); } catch { /* ignore */ }
  }, []);
  const value = useMemo<Ctx>(() => ({ lang, setLang, t: (text, params) => translate(lang, text, params) }), [lang, setLang]);
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export const useI18n = () => useContext(I18n);
export const useT = () => useContext(I18n).t;
export const isRtl = (lang: Lang) => lang === "he";
