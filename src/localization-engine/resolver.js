import { FALLBACK_CHAIN } from "./i18n.js";

export function resolveLocalizedItem(item, lang) {
  const order = [lang, ...FALLBACK_CHAIN];
  const i18nMap = item?.i18n || {};

  let picked = null;
  for (const code of order) {
    if (i18nMap[code] && i18nMap[code].title) {
      picked = i18nMap[code];
      break;
    }
  }

  const enEntry = i18nMap.en || {};
  const ruEntry = i18nMap.ru || {};

  return {
    id: item.id,
    type: item.type,
    studios: item.studios || [],
    genres: item.genres || [],
    franchises: item.franchises || [],
    year: item.year ?? null,
    difficulty: item.difficulty ?? 1,
    clues: item.clues || {},
    title: picked?.title || item.id,
    aliases: Array.isArray(picked?.aliases) ? picked.aliases : [],
    hints:
      (Array.isArray(picked?.hints) && picked.hints.length > 0 && picked.hints) ||
      (Array.isArray(enEntry.hints) && enEntry.hints.length > 0 && enEntry.hints) ||
      (Array.isArray(ruEntry.hints) && ruEntry.hints) ||
      []
  };
}