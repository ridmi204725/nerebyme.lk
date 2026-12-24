import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from './api';

// Real photos / counts / today's offers from the server (cached for a few minutes).
const EMPTY = { images: [], byCategory: {}, counts: {}, offers: [], offersCount: 0 };
let memory = null;

// Optional photos the owner drops into client/src/assets/home/<category>/ (see README.txt there)
const localFiles = import.meta.glob('../assets/home/**/*.{jpg,jpeg,png,webp,avif}', { eager: true, query: '?url', import: 'default' });
const FOLDER_TO_CATEGORY = { 'food-hub': 'food-hub', food: 'food-hub', hotels: 'hotels', dayout: 'dayout', travel: 'travel', 'movie-theater': 'movie-theater', movies: 'movie-theater', functions: 'functions', club: 'club', clubs: 'club', offers: 'offers' };
export const LOCAL_PHOTOS = Object.entries(localFiles).map(([path, url]) => {
  const folder = path.split('/assets/home/')[1]?.split('/')[0] || '';
  return { url, name: '', id: '', category: FOLDER_TO_CATEGORY[folder] || '', local: true };
}).filter((p) => p.category);

export default function useShowcase() {
  const [data, setData] = useState(memory || EMPTY);
  const [loading, setLoading] = useState(!memory);

  useEffect(() => {
    let cancelled = false;
    if (memory && Date.now() - memory.at < 5 * 60 * 1000) { setLoading(false); return undefined; }
    axios.get(`${API_BASE_URL}/api/home/showcase`, { timeout: 15000 })
      .then((res) => {
        const d = { ...EMPTY, ...(res.data || {}), at: Date.now() };
        memory = d;
        if (!cancelled) setData(d);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // real listing photos first, then the owner's own photos; every picture only once
  const seen = new Set();
  const images = [...(data.images || []), ...LOCAL_PHOTOS].filter((p) => {
    const key = String(p.url).split('?')[0].toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const byCategory = { ...Object.fromEntries(LOCAL_PHOTOS.map((p) => [p.category, p]).reverse()), ...(data.byCategory || {}) };
  return { loading, images, byCategory, counts: data.counts || {}, offers: data.offers || [], offersCount: data.offersCount || 0 };
}
