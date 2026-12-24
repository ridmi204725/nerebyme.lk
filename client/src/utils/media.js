import axios from 'axios';
import { API_BASE_URL } from './api';

const isLocalHost = (host = '') => /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.|10\.)/.test(host);

// Turns whatever a person pasted into a link a browser can show as <img src>.
//  - Google Drive / Dropbox / imgur / Wikimedia "share" links -> direct image links
//  - <img src="..."> snippets -> the src
//  - http:// -> https:// (an https site can not show http images)
export const normalizeImageUrl = (raw) => {
  let u = String(raw || '').trim();
  if (!u) return '';
  const tag = u.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (tag) u = tag[1];
  u = u.replace(/\s+/g, (m, off) => (off === 0 || off === u.length - 1 ? '' : '%20'));
  if (/^(data:|blob:)/i.test(u)) return u;
  if (u.startsWith('//')) u = `https:${u}`;
  if (u.startsWith('/') || !/^https?:/i.test(u)) return u; // relative upload path -> handled by mediaUrl

  let host = '';
  try { host = new URL(u).hostname; } catch (e) { return u; }

  // Google Drive: file/d/ID, open?id=ID, uc?id=ID
  const drive = u.match(/drive\.google\.com\/file\/d\/([\w-]{10,})/i)
    || u.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*\bid=([\w-]{10,})/i)
    || u.match(/docs\.google\.com\/uc\?[^#]*\bid=([\w-]{10,})/i);
  if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w2000`;

  // Dropbox share link
  if (/(^|\.)dropbox\.com$/i.test(host)) {
    try { const d = new URL(u); d.searchParams.delete('dl'); d.searchParams.set('raw', '1'); return d.toString(); } catch (e) { return u; }
  }
  // imgur page link (imgur.com/abc123) -> direct image
  const imgur = u.match(/^https?:\/\/(?:www\.)?imgur\.com\/(?!a\/|gallery\/)([A-Za-z0-9]{5,8})(?:[?#].*)?$/i);
  if (imgur) return `https://i.imgur.com/${imgur[1]}.jpg`;
  // Wikimedia Commons file page
  const wiki = u.match(/commons\.wikimedia\.org\/wiki\/File:([^?#]+)/i);
  if (wiki) return `https://commons.wikimedia.org/wiki/Special:FilePath/${wiki[1]}?width=1600`;

  // https pages can not show http images (localhost / LAN is allowed by browsers)
  if (/^http:\/\//i.test(u) && !isLocalHost(host)) u = u.replace(/^http:/i, 'https:');
  return u;
};

// Other addresses to try when the first one fails to load (Google Drive has several)
export const imageFallbacks = (raw) => {
  const u = String(raw || '').trim();
  const m = u.match(/drive\.google\.com\/(?:file\/d\/|(?:open|uc|thumbnail)\?[^#]*\bid=)([\w-]{10,})/i);
  if (m) {
    return [
      `https://lh3.googleusercontent.com/d/${m[1]}=w2000`,
      `https://drive.google.com/uc?export=view&id=${m[1]}`
    ];
  }
  return [];
};

// "/uploads/x.jpg" (stored by the server) -> absolute URL. Pasted links are cleaned up as well.
export const mediaUrl = (url) => {
  if (!url) return '';
  const clean = normalizeImageUrl(url);
  if (/^(https?:|data:|blob:)/i.test(clean)) return clean;
  return `${API_BASE_URL}${clean.startsWith('/') ? '' : '/'}${clean}`;
};

// Does this address really load as a picture? (used to warn when a pasted link is not an image)
export const testImageLoads = (url, timeout = 12000) => new Promise((resolve) => {
  const img = new Image();
  const done = (ok) => { img.onload = null; img.onerror = null; resolve(ok); };
  const timer = setTimeout(() => done(false), timeout);
  img.onload = () => { clearTimeout(timer); done(true); };
  img.onerror = () => { clearTimeout(timer); done(false); };
  img.referrerPolicy = 'no-referrer';
  img.src = url;
});

export const isVideoFile = (url = '') => /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url);

// -> { kind: 'youtube'|'vimeo'|'file'|'facebook'|'instagram'|'tiktok'|'link', embed?, platform }
export const parseVideoLink = (url = '') => {
  const u = String(url).trim();
  let m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/i);
  if (m) return { kind: 'youtube', platform: 'YouTube', embed: `https://www.youtube.com/embed/${m[1]}` };
  m = u.match(/vimeo\.com\/(\d+)/i);
  if (m) return { kind: 'vimeo', platform: 'Vimeo', embed: `https://player.vimeo.com/video/${m[1]}` };
  if (isVideoFile(u)) return { kind: 'file', platform: 'Video', embed: mediaUrl(u) };
  if (/facebook\.com|fb\.watch/i.test(u)) return { kind: 'facebook', platform: 'Facebook', embed: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false` };
  if (/instagram\.com/i.test(u)) return { kind: 'instagram', platform: 'Instagram' };
  if (/tiktok\.com/i.test(u)) return { kind: 'tiktok', platform: 'TikTok' };
  return { kind: 'link', platform: 'Link' };
};

export const guessMediaType = (url = '') => (isVideoFile(url) || /youtube\.com|youtu\.be|vimeo\.com/i.test(url) ? 'video' : 'image');

// Upload files to the server. Returns [{ type, url }]
export const uploadFiles = async (files) => {
  const token = localStorage.getItem('token');
  const fd = new FormData();
  Array.from(files).forEach((f) => fd.append('files', f));
  const res = await axios.post(`${API_BASE_URL}/api/uploads`, fd, { headers: { Authorization: `Bearer ${token || ''}` } });
  return res.data?.data || [];
};

// Google Maps: accept share link or <iframe> embed code -> embeddable URL
export const mapEmbedUrl = (item) => {
  const raw = (item?.mapUrl || '').trim();
  if (raw.includes('<iframe')) return raw.match(/src="([^"]+)"/)?.[1] || '';
  if (/google\.[^/]+\/maps\/embed/i.test(raw)) return raw;
  const q = raw && !/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)/i.test(raw) && /[?&]q=([^&]+)/.test(raw)
    ? decodeURIComponent(raw.match(/[?&]q=([^&]+)/)[1])
    : `${item?.name || ''} ${item?.location || ''} ${item?.district || ''} Sri Lanka`;
  return `https://maps.google.com/maps?q=${encodeURIComponent(q.trim())}&output=embed`;
};

export const mapOpenUrl = (item) => {
  const raw = (item?.mapUrl || '').trim();
  if (raw && !raw.includes('<iframe') && /^https?:/i.test(raw)) return raw;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item?.name || ''} ${item?.location || ''} ${item?.district || ''}`)}`;
};

// The picture to use for a card / thumbnail. Falls back to the gallery, menu or old `images`
// fields so a place with no "title image" still shows one of its own photos.
const firstUrl = (x) => (typeof x === 'string' ? x : x?.url || x?.image || x?.imageUrl || x?.src || '');
export const getItemImage = (item) => {
  if (!item) return '';
  const own = firstUrl(item.image) || firstUrl(item.photo) || firstUrl(item.thumbnail);
  if (own) return own;
  const gallery = (Array.isArray(item.placeMedia) ? item.placeMedia : []).find((m) => m && m.type !== 'video' && firstUrl(m));
  if (gallery) return firstUrl(gallery);
  const legacy = Array.isArray(item.images) ? item.images.map(firstUrl).find(Boolean) : '';
  if (legacy) return legacy;
  const menu = Array.isArray(item.menuImages) ? item.menuImages.map(firstUrl).find(Boolean) : '';
  if (menu) return menu;
  const pk = Array.isArray(item.packageImages) ? item.packageImages.map(firstUrl).find(Boolean) : '';
  return pk || '';
};
