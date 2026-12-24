// server/constants/categories.js
// Single source of truth for every category stored in the Item collection.
// `aliases` keeps old records (e.g. "movie-theaters", "hotel", "offer") working.

export const CATEGORY_ALIASES = {
  'food-hub': ['food-hub', 'foodhub', 'food_hub', 'food'],
  hotels: ['hotels', 'hotel'],
  rooms: ['rooms', 'room'],
  dayout: ['dayout', 'dayouts'],
  travel: ['travel'],
  'movie-theater': ['movie-theater', 'movie-theaters', 'movies'],
  functions: ['functions', 'function'],
  offers: ['offers', 'offer'],
  club: ['club', 'clubs']
};

export const CANONICAL_CATEGORIES = Object.keys(CATEGORY_ALIASES);

export const normalizeCategory = (value = '') => {
  const v = String(value || '').trim().toLowerCase();
  if (!v) return '';
  for (const [canonical, aliases] of Object.entries(CATEGORY_ALIASES)) {
    if (aliases.includes(v)) return canonical;
  }
  return v;
};

// Returns the list of DB values that should be matched for a requested category.
export const categoryMatchValues = (value = '') => {
  const canonical = normalizeCategory(value);
  return CATEGORY_ALIASES[canonical] || (canonical ? [canonical] : []);
};

export const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
