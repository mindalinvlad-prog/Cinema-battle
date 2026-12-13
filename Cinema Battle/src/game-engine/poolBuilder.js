import { resolveLocalizedItem } from "../localization-engine/resolver.js";

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function matchesAny(itemValues = [], selectedValues = []) {
  if (!Array.isArray(selectedValues) || selectedValues.length === 0) return true;
  if (!Array.isArray(itemValues) || itemValues.length === 0) return false;
  return itemValues.some((val) => selectedValues.includes(val));
}

export function buildPool({
  items = [],
  filters = {},
  excludeIds = [],
  requiredCount = 10,
  lang = "ru"
}) {
  const { types = [], studios = [], genres = [], franchises = [] } = filters;
  const excludedSet = new Set(excludeIds);

  const filtered = items.filter((item) => {
    if (!item || excludedSet.has(item.id)) return false;

    if (Array.isArray(types) && types.length > 0 && !types.includes(item.type)) {
      return false;
    }
    if (!matchesAny(item.studios, studios)) return false;
    if (!matchesAny(item.genres, genres)) return false;
    if (!matchesAny(item.franchises, franchises)) return false;

    return true;
  });

  const matchedCount = filtered.length;
  const canStart = matchedCount >= requiredCount;
  const deck = shuffleArray(filtered)
    .slice(0, requiredCount)
    .map((item) => resolveLocalizedItem(item, lang));

  return {
    matchedCount,
    canStart,
    deck
  };
}