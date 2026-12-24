import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaFilm, FaCalendarDay } from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import useLang from '../utils/useLang';
import { detailPathFor } from '../utils/categoryConfig';

// "Ad-like" strip with the things that change day to day:
//   movie theaters -> the films that are showing now
//   functions      -> upcoming events with their date
const today = () => new Date().toISOString().slice(0, 10);
const asList = (text) => String(text || '').split(/[,\n;|]+/).map((x) => x.trim()).filter(Boolean);
const num = (v) => Number(String(v ?? '').replace(/[^0-9.]/g, '')) || 0;
const priceFrom = (it) => num(it.details?.ticketPriceMin || it.details?.ticketPrice || it.ticketPrice || it.price);
const fmtPrice = (n) => (n ? `Rs. ${n.toLocaleString('en-US')}` : '');

const TXT = {
  movie: { en: 'Now showing today', si: 'අද දර්ශනය වන චිත්‍රපට', ta: 'இன்று திரையிடப்படும் படங்கள்' },
  event: { en: 'Events happening soon', si: 'ඉදිරියේ පැවැත්වෙන උත්සව', ta: 'விரைவில் நடைபெறும் நிகழ்வுகள்' },
  live: { en: 'LIVE', si: 'සජීවී', ta: 'நேரலை' },
  from: { en: 'from', si: 'සිට', ta: 'முதல்' },
  at: { en: 'at', si: 'හි', ta: 'இல்' }
};
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export default function DailyHighlights({ categoryId, accent }) {
  const navigate = useNavigate();
  const { L } = useLang();
  const [items, setItems] = useState([]);
  const box = useRef(null);

  useEffect(() => {
    let off = false;
    const params = categoryId === 'functions' ? { category: 'functions', functionType: 'event_tickets' } : { category: 'movie-theater' };
    axios.get(`${API_BASE_URL}/api/items`, { params })
      .then((r) => { if (!off) setItems(r.data?.data || []); })
      .catch(() => {});
    return () => { off = true; };
  }, [categoryId]);

  const cards = useMemo(() => {
    if (categoryId === 'movie-theater') {
      const byMovie = new Map();
      items.forEach((it) => {
        asList(it.currentlyScreening || it.details?.currentlyScreening).forEach((movie) => {
          const key = movie.toLowerCase();
          if (!byMovie.has(key)) byMovie.set(key, { title: movie, theaters: [], first: it, from: 0 });
          const entry = byMovie.get(key);
          entry.theaters.push(it.name || it.title);
          const p = priceFrom(it);
          if (p && (!entry.from || p < entry.from)) entry.from = p;
        });
      });
      return Array.from(byMovie.values()).slice(0, 12).map((m) => ({
        key: m.title, icon: '🎬', title: m.title,
        line: `${m.theaters.slice(0, 2).join(', ')}${m.theaters.length > 2 ? ` +${m.theaters.length - 2}` : ''}`,
        price: m.from, item: m.first
      }));
    }
    const t = today();
    return items
      .map((it) => ({ it, date: String(it.eventDate || it.details?.eventDate || '').slice(0, 10) }))
      .filter((x) => x.date && x.date >= t)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 12)
      .map(({ it, date }) => {
        const d = new Date(`${date}T00:00:00`);
        return { key: it._id, date: { day: d.getDate(), mon: MONTHS[d.getMonth()] }, icon: '🎉', title: it.name || it.title, line: [it.location, it.district].filter(Boolean).join(', '), price: priceFrom(it), item: it };
      });
  }, [items, categoryId]);

  if (!cards.length) return null;
  const scroll = (dir) => box.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  const isMovie = categoryId === 'movie-theater';

  return (
    <section className="nb-ad" style={{ '--ad-accent': accent }} aria-label={L(isMovie ? TXT.movie : TXT.event)}>
      <div className="nb-ad-head">
        <span className="nb-ad-live"><i /> {L(TXT.live)}</span>
        <h2>{isMovie ? <FaFilm /> : <FaCalendarDay />} {L(isMovie ? TXT.movie : TXT.event)}</h2>
        <div className="nb-ad-arrows">
          <button type="button" onClick={() => scroll(-1)} aria-label="previous"><FaChevronLeft /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="next"><FaChevronRight /></button>
        </div>
      </div>
      <div className="nb-ad-track" ref={box}>
        {cards.map((c) => (
          <button key={c.key} type="button" className="nb-ad-card" onClick={() => navigate(detailPathFor(c.item))}>
            {c.date ? <span className="nb-ad-date"><b>{c.date.day}</b>{c.date.mon}</span> : <span className="nb-ad-icon">{c.icon}</span>}
            <span className="nb-ad-body">
              <strong>{c.title}</strong>
              {c.line && <small>{isMovie ? `${L(TXT.at)} ` : ''}{c.line}</small>}
              {c.price > 0 && <em>{L(TXT.from)} {fmtPrice(c.price)}</em>}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
