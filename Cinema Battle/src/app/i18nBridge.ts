import { createI18n, SUPPORTED_LANGS } from "../localization-engine/i18n.js";
import type { I18nLike } from "../types/game";

function normalizeLang(lang?: string): string {
  if (lang && (SUPPORTED_LANGS as readonly string[]).includes(lang)) {
    return lang;
  }
  return "ru";
}

function getGlobalDictionaries(): Record<string, unknown> {
  const win = window as unknown as Record<string, unknown>;
  const raw =
    win.CB_DICTIONARIES ??
    win.I18N_DICTIONARIES ??
    win.DICTIONARIES ??
    {};
  return raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
}

export function createAppI18n(lang = "ru"): I18nLike {
  const safeLang = normalizeLang(lang);
  const dictionaries = getGlobalDictionaries();
  const instance = createI18n(dictionaries, safeLang);

  return {
    getLang: () => instance.getLang(),
    setLang: (nextLang: string) => instance.setLang(normalizeLang(nextLang)),
    t: (key: string, params?: Record<string, unknown>) => instance.t(key, params)
  };
}