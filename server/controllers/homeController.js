import Item from '../models/Item.js';
import { normalizeCategory } from '../constants/categories.js';

// Public, lightweight data for the Home page: REAL photos of real approved listings (no duplicates),
// real listing counts per category and today's real offers.
const CATEGORIES = ['food-hub', 'hotels', 'dayout', 'travel', 'movie-theater', 'functions', 'club', 'offers'];
const isPhoto = (u) => typeof u === 'string' && u.trim().length > 4 && !/\.(mp4|webm|mov|m4v)(\?|$)/i.test(u) && !/(youtu\.?be|vimeo|facebook\.com\/.*video)/i.test(u);
const photosOf = (it) => [
  it.image,
  ...(Array.isArray(it.images) ? it.images : []),
  ...(Array.isArray(it.placeMedia) ? it.placeMedia.filter((m) => m && m.type !== 'video').map((m) => m.url) : [])
].filter(isPhoto).map((u) => u.trim());

const today = () => new Date().toISOString().slice(0, 10);
const pickDate = (it, key) => String((it.details && it.details[key]) || it[key] || '').slice(0, 10);

let cache = { at: 0, data: null };

export const getShowcase = async (req, res) => {
  try {
    if (cache.data && Date.now() - cache.at < 60 * 1000) return res.status(200).json(cache.data);

    const items = await Item.find({ isApproved: true })
      .select('category name title image images placeMedia details district location validFrom validTo createdAt')
      .sort({ createdAt: -1 })
      .limit(800)
      .lean();

    const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    const queues = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
    const seen = new Set();
    const offers = [];
    const t = today();

    for (const it of items) {
      const cat = normalizeCategory(it.category);
      if (!(cat in counts)) continue;
      counts[cat] += 1;
      const name = it.name || it.title || '';

      for (const url of photosOf(it)) {
        const key = url.split('?')[0].toLowerCase();
        if (seen.has(key)) continue;          // never show the same picture twice
        seen.add(key);
        queues[cat].push({ url, name, id: String(it._id), category: cat, district: it.district || '' });
      }

      if (cat === 'offers') {
        const from = pickDate(it, 'validFrom');
        const to = pickDate(it, 'validTo');
        if ((!from || from <= t) && (!to || to >= t)) {
          const d = it.details || {};
          offers.push({
            id: String(it._id), name, image: photosOf(it)[0] || '',
            discount: d.discount || it.discount || '', partner: d.partner || '', validTo: to, district: it.district || ''
          });
        }
      }
    }

    // round-robin over the categories so the slideshow mixes food, hotels, travel, movies ...
    const images = [];
    let added = true;
    while (added) {
      added = false;
      for (const c of CATEGORIES) {
        const next = queues[c].shift();
        if (next) { images.push(next); added = true; }
      }
    }
    // the first real photo of each category (for the service cards)
    const byCategory = {};
    for (const img of images) if (!byCategory[img.category]) byCategory[img.category] = img;

    const data = { success: true, images: images.slice(0, 60), byCategory, counts, offers: offers.slice(0, 8), offersCount: offers.length };
    cache = { at: Date.now(), data };
    return res.status(200).json(data);
  } catch (error) {
    console.error('Showcase error:', error.message);
    return res.status(200).json({ success: false, images: [], byCategory: {}, counts: {}, offers: [], offersCount: 0 });
  }
};
