// server/utils/itemPayload.js
// Cleans the data that comes from the user form / admin editor before it is saved.
import { normalizeCategory } from '../constants/categories.js';

const str = (v, max = 2000) => String(v ?? '').trim().slice(0, max);

// Cleans a pasted address instead of silently dropping it:
//  <img src="..."> snippet -> the src, "//host/x" -> https, "drive.google.com/..." -> https://...
export const cleanUrl = (value) => {
  let v = String(value || '').trim();
  const tag = v.match(/<(?:img|iframe|video|source)[^>]+src=["']([^"']+)["']/i);
  if (tag) v = tag[1];
  if (v.startsWith('//')) v = `https:${v}`;
  else if (!/^(https?:|data:|blob:|\/)/i.test(v) && /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(v)) v = `https://${v}`;
  return v;
};

const isSafeUrl = (value) => {
  const v = String(value || '').trim();
  return /^https?:\/\//i.test(v) || /^\/uploads\//.test(v) || /^data:image\//i.test(v);
};

const guessMediaType = (url = '', fallback = 'image') => {
  const u = String(url).split('?')[0].toLowerCase();
  if (/\.(mp4|webm|mov|m4v|ogg)$/.test(u)) return 'video';
  if (/youtube\.com|youtu\.be|vimeo\.com/.test(u)) return 'video';
  if (/\.(jpg|jpeg|png|gif|webp|avif|svg)$/.test(u)) return 'image';
  return fallback;
};

export const cleanMediaList = (list, max = 40) => {
  if (!Array.isArray(list)) return [];
  return list
    .map((m) => {
      if (typeof m === 'string') return { type: guessMediaType(cleanUrl(m)), url: cleanUrl(m), caption: '' };
      return {
        type: m?.type === 'video' ? 'video' : (m?.type === 'image' ? 'image' : guessMediaType(cleanUrl(m?.url))),
        url: cleanUrl(str(m?.url, 4096)).slice(0, 2048),
        caption: str(m?.caption, 200)
      };
    })
    .filter((m) => m.url && (isSafeUrl(m.url)))
    .slice(0, max);
};

export const cleanMenuImages = (list, max = 30) => {
  if (!Array.isArray(list)) return [];
  return list
    .map((m) => (typeof m === 'string' ? { url: cleanUrl(m), title: '' } : { url: cleanUrl(str(m?.url || m?.image, 4096)).slice(0, 2048), title: str(m?.title, 120) }))
    .filter((m) => m.url && isSafeUrl(m.url))
    .slice(0, max);
};

export const cleanVisitorPosts = (list, max = 20) => {
  if (!Array.isArray(list)) return [];
  return list
    .map((p) => (typeof p === 'string' ? { url: cleanUrl(p), platform: '', title: '' } : { url: cleanUrl(str(p?.url, 4096)).slice(0, 2048), platform: str(p?.platform, 40), title: str(p?.title, 160) }))
    .filter((p) => /^https?:\/\//i.test(p.url))
    .slice(0, max);
};

export const cleanSocialLinks = (links) => {
  if (!links || typeof links !== 'object' || Array.isArray(links)) return {};
  const out = {};
  for (const key of ['website', 'facebook', 'instagram', 'tiktok', 'youtube', 'whatsapp', 'tripadvisor', 'other']) {
    const v = str(links[key], 500);
    if (v) out[key] = v;
  }
  return out;
};

const TIME_RX = /^([01]?\d|2[0-3]):[0-5]\d$/;
const cleanTime = (v) => (TIME_RX.test(String(v || '').trim()) ? String(v).trim() : '');

export const cleanOpeningHours = (hours) => {
  if (!hours || typeof hours !== 'object' || Array.isArray(hours)) return {};
  const mode = ['daily', 'custom', '24h'].includes(hours.mode) ? hours.mode : 'daily';
  const out = { mode, open: cleanTime(hours.open), close: cleanTime(hours.close), note: str(hours.note, 200) };
  if (Array.isArray(hours.days)) {
    out.days = hours.days.slice(0, 7).map((d) => ({
      day: str(d?.day, 12),
      closed: Boolean(d?.closed),
      open: cleanTime(d?.open),
      close: cleanTime(d?.close)
    }));
  }
  return out;
};

const numStr = (v) => String(v ?? '').replace(/[^0-9]/g, '').slice(0, 9);

// Cinema ticket classes: [{ name, min, max, seats }] (max 8 rows)
export const cleanTicketClasses = (rows) => (Array.isArray(rows) ? rows : [])
  .map((r) => ({ name: str(r?.name, 40), min: numStr(r?.min), max: numStr(r?.max), seats: numStr(r?.seats) }))
  .filter((r) => r.name && (r.min || r.max))
  .slice(0, 8);

export const cleanDetails = (details) => {
  if (!details || typeof details !== 'object' || Array.isArray(details)) return {};
  const out = {};
  for (const [k, v] of Object.entries(details)) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]{0,40}$/.test(k)) continue;
    if (k === 'ticketClasses') { const rows = cleanTicketClasses(v); if (rows.length) out[k] = rows; continue; }
    if (Array.isArray(v)) out[k] = v.map((x) => str(x, 120)).filter(Boolean).slice(0, 40);
    else if (typeof v === 'boolean') out[k] = v;
    else if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (v !== null && v !== undefined) out[k] = str(v, 1000);
  }
  return out;
};

export const MAX_USER_MEDIA = 5;

// Keys the client may never set directly.
const PROTECTED_KEYS = ['_id', '__v', 'createdAt', 'updatedAt', 'createdBy', 'reviews', 'reviewsCount', 'searchCount', 'pointsAwarded'];

export const sanitizeItemPayload = (body = {}, { allowAdminFields = false } = {}) => {
  const data = { ...body };
  PROTECTED_KEYS.forEach((k) => delete data[k]);
  if (!allowAdminFields) {
    delete data.isApproved;
    delete data.status;
    delete data.rating;
    delete data.packageImages;
  }

  if (data.category !== undefined) data.category = normalizeCategory(data.category);
  if (data.socialLinks !== undefined) data.socialLinks = cleanSocialLinks(data.socialLinks);
  if (data.openingHours !== undefined) data.openingHours = cleanOpeningHours(data.openingHours);
  // normal users / sellers: at most 5 photos (or videos) per list; admins keep the larger limit
  const mediaMax = allowAdminFields ? 40 : MAX_USER_MEDIA;
  if (data.placeMedia !== undefined) data.placeMedia = cleanMediaList(data.placeMedia, mediaMax);
  if (data.menuImages !== undefined) data.menuImages = cleanMenuImages(data.menuImages, mediaMax);
  if (data.visitorPosts !== undefined) data.visitorPosts = cleanVisitorPosts(data.visitorPosts);
  if (data.details !== undefined) data.details = cleanDetails(data.details);

  ['name', 'title', 'location', 'district', 'subCategory', 'contact', 'address', 'mapUrl'].forEach((k) => {
    if (data[k] !== undefined) data[k] = str(data[k], k === 'mapUrl' ? 2048 : 300);
  });
  ['aboutUs', 'description'].forEach((k) => {
    if (data[k] !== undefined) data[k] = str(data[k], 5000);
  });
  if (data.image !== undefined) data.image = cleanUrl(str(data.image, 4096)).slice(0, 2048);

  // Keep a flat copy of the most useful category fields so old queries / cards still work.
  if (data.details && typeof data.details === 'object') {
    const d = data.details;
    if (d.cuisineType && !data.cuisineType) data.cuisineType = d.cuisineType;
    if (d.capacity && !data.capacity && Number(d.capacity)) data.capacity = Number(d.capacity);
  }
  return data;
};
