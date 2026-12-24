import React, { useEffect, useState } from 'react';
import { FaPlay, FaTimes, FaExternalLinkAlt, FaFacebook, FaInstagram, FaYoutube, FaWhatsapp, FaGlobe, FaTripadvisor, FaLink, FaStar, FaMusic, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import useLang from '../utils/useLang';
import { mediaUrl, parseVideoLink, mapEmbedUrl, mapOpenUrl } from '../utils/media';
import SafeImage from './SafeImage';

export const Section = ({ title, children, right }) => (
  <section className="nb-surface p-5 md:p-6">
    <div className="flex items-center justify-between gap-3 mb-3">
      <h2 className="nb-section-title" style={{ marginBottom: 0 }}>{title}</h2>
      {right}
    </div>
    {children}
  </section>
);

// ── Lightbox for photos / videos ─────────────────────────────────────────────
export function Lightbox({ media, onClose }) {
  const [i, setI] = useState(0);
  const list = media?.list && media.list.length > 1 ? media.list : null;

  useEffect(() => { setI(media?.index || 0); }, [media]);
  useEffect(() => {
    if (!media) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (list && e.key === 'ArrowRight') setI((v) => (v + 1) % list.length);
      if (list && e.key === 'ArrowLeft') setI((v) => (v - 1 + list.length) % list.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [media, list, onClose]);

  if (!media) return null;
  const cur = list ? list[i] : media;
  const isYoutube = /youtube|youtu\.be|vimeo/i.test(cur.url);
  const parsed = isYoutube ? parseVideoLink(cur.url) : null;
  return (
    <div className="nb-lightbox" onClick={onClose}>
      <button type="button" className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center" onClick={onClose}><FaTimes /></button>
      {list && (
        <>
          <button type="button" className="nb-lb-arrow nb-lb-prev" onClick={(e) => { e.stopPropagation(); setI((i - 1 + list.length) % list.length); }} aria-label="previous"><FaChevronLeft /></button>
          <button type="button" className="nb-lb-arrow nb-lb-next" onClick={(e) => { e.stopPropagation(); setI((i + 1) % list.length); }} aria-label="next"><FaChevronRight /></button>
          <span className="nb-lb-count">{i + 1} / {list.length}</span>
        </>
      )}
      <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center justify-center">
        {cur.type === 'video'
          ? (parsed?.embed
            ? <iframe src={parsed.embed} title="video" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            : <video src={mediaUrl(cur.url)} controls autoPlay />)
          : <SafeImage src={cur.url} alt={cur.caption || ''} />}
        {cur.caption && <p className="nb-lb-caption">{cur.caption}</p>}
      </div>
    </div>
  );
}

// Grid of photos + videos
export function MediaGrid({ media = [], emptyText }) {
  const [open, setOpen] = useState(null);
  if (!media.length) return <p className="nb-muted text-sm">{emptyText}</p>;
  return (
    <>
      <div className="nb-media-grid">
        {media.map((m, i) => (
          <button type="button" key={`${m.url}-${i}`} className="nb-media-tile" onClick={() => setOpen(m)}>
            {m.type === 'video'
              ? (/youtube|youtu\.be|vimeo/i.test(m.url)
                ? <div className="w-full h-full flex items-center justify-center text-3xl nb-accent"><FaPlay /></div>
                : <video src={mediaUrl(m.url)} muted preload="metadata" />)
              : <SafeImage src={m.url} alt={m.caption || ''} loading="lazy" />}
            {m.type === 'video' && <span className="nb-media-badge">▶ VIDEO</span>}
          </button>
        ))}
      </div>
      <Lightbox media={open} onClose={() => setOpen(null)} />
    </>
  );
}

// ── Google Map preview ───────────────────────────────────────────────────────
export function MapPreview({ item }) {
  const { ui } = useLang();
  const src = mapEmbedUrl(item);
  return (
    <div>
      <div className="rounded-2xl overflow-hidden border" style={{ borderColor: 'var(--app-border)' }}>
        <iframe title="map" src={src} width="100%" height="240" style={{ border: 0, display: 'block' }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>
      <a href={mapOpenUrl(item)} target="_blank" rel="noreferrer" className="nb-btn nb-btn-ghost mt-3 w-full">
        <FaExternalLinkAlt /> {ui.getDirections}
      </a>
    </div>
  );
}

// ── Website / social links ───────────────────────────────────────────────────
const SOCIAL_ICONS = {
  website: FaGlobe, facebook: FaFacebook, instagram: FaInstagram, tiktok: FaMusic,
  youtube: FaYoutube, whatsapp: FaWhatsapp, tripadvisor: FaTripadvisor, other: FaLink
};
const SOCIAL_NAMES = { website: 'Website', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', whatsapp: 'WhatsApp', tripadvisor: 'TripAdvisor', other: 'Link' };

export function SocialLinks({ links = {} }) {
  const entries = Object.entries(links).filter(([, v]) => v);
  if (!entries.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {entries.map(([key, url]) => {
        const Icon = SOCIAL_ICONS[key] || FaLink;
        const href = /^https?:/i.test(url) ? url : `https://${url}`;
        return (
          <a key={key} href={href} target="_blank" rel="noreferrer" className="nb-chip"><Icon /> {SOCIAL_NAMES[key] || key}</a>
        );
      })}
    </div>
  );
}

// ── Visitor posts / preview videos ───────────────────────────────────────────
export function VisitorPosts({ posts = [] }) {
  const { ui } = useLang();
  if (!posts.length) return null;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {posts.map((p, i) => {
        const info = parseVideoLink(p.url);
        return (
          <div key={`${p.url}-${i}`} className="rounded-2xl overflow-hidden border" style={{ borderColor: 'var(--app-border)', background: 'var(--app-bg)' }}>
            {info.embed ? (
              info.kind === 'file'
                ? <video src={info.embed} controls preload="metadata" style={{ width: '100%', aspectRatio: '16/9', background: '#000' }} />
                : <iframe src={info.embed} title={p.title || info.platform} style={{ width: '100%', aspectRatio: '16/9', border: 0 }} allowFullScreen loading="lazy" />
            ) : (
              <a href={p.url} target="_blank" rel="noreferrer" className="flex flex-col items-center justify-center gap-2 py-10 nb-accent">
                <FaPlay className="text-3xl" /><span className="text-sm font-bold">{ui.watchVideo}</span>
              </a>
            )}
            <div className="p-3 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold truncate">{p.title || info.platform}</span>
              <a href={p.url} target="_blank" rel="noreferrer" className="nb-chip" style={{ fontSize: '.7rem' }}><FaExternalLinkAlt /> {ui.watchOn} {info.platform}</a>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export const Stars = ({ value = 0, size = '' }) => (
  <span className={`inline-flex gap-0.5 ${size}`}>
    {[1, 2, 3, 4, 5].map((n) => <FaStar key={n} className={n <= Math.round(value) ? 'nb-star' : 'nb-muted'} style={n <= Math.round(value) ? undefined : { opacity: .35 }} />)}
  </span>
);
