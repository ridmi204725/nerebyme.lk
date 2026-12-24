import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../utils/api';

const localPoints = () => Number(localStorage.getItem(`userPoints_${localStorage.getItem('userEmail')}`) || 0);

// Points are stored on the server (+1 per added item). The breakdown (items added,
// approved, pending) is calculated separately from the user's real items.
export default function usePoints() {
  const [summary, setSummary] = useState({ points: localPoints(), itemsAdded: 0, approved: 0, pending: 0, rejected: 0, byCategory: {} });
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) { setSummary((s) => ({ ...s, points: localPoints() })); return; }
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/seller/points`, { headers: { Authorization: `Bearer ${token}` } });
      const data = res.data?.data;
      if (data) {
        setSummary(data);
        const email = localStorage.getItem('userEmail');
        if (email) localStorage.setItem(`userPoints_${email}`, String(data.points));
        window.dispatchEvent(new Event('pointsUpdate'));
      }
    } catch (e) {
      /* keep the cached value */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const onUpdate = () => setSummary((s) => ({ ...s, points: localPoints() }));
    window.addEventListener('pointsUpdate', onUpdate);
    return () => window.removeEventListener('pointsUpdate', onUpdate);
  }, [refresh]);

  return { ...summary, loading, refresh };
}
