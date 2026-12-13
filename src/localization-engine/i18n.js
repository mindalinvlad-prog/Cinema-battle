export const SUPPORTED_LANGS = ["ru", "uk", "pl", "en", "de", "fr", "es"];
export const FALLBACK_CHAIN = ["en", "ru"];

function getByPath(obj, path) {
  if (!obj || typeof obj !== "object") return undefined;
  return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

function interpolate(str, params) {
  if (typeof str !== "string" || !params) return str;
  return str.replace(/\{(\w+)\}/g, (_, key) => (params[key] !== undefined ? String(params[key]) : `{${key}}`));
}

export function createI18n(dictionaries = {}, initialLang = "ru") {
  let currentLang = SUPPORTED_LANGS.includes(initialLang) ? initialLang : "ru";

  function getLang() {
    return currentLang;
  }

  function setLang(nextLang) {
    if (SUPPORTED_LANGS.includes(nextLang)) {
      currentLang = nextLang;
    }
    return currentLang;
  }

  function t(key, params) {
    const activeDict = dictionaries[currentLang] || {};
    const fallbackEn = dictionaries.en || {};
    const fallbackRu = dictionaries.ru || {};

    let value = getByPath(activeDict, key);
    if (value === undefined) value = getByPath(fallbackEn, key);
    if (value === undefined) value = getByPath(fallbackRu, key);
    if (value === undefined) return key;

    return interpolate(value, params);
  }

  return {
    getLang,
    setLang,
    t
  };
}