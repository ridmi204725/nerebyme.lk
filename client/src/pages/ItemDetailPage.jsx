import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaShareAlt, FaPhoneAlt, FaMapMarkerAlt, FaClock, FaImage, FaStar, FaWhatsapp } from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import useLang from '../utils/useLang';
import HoursBadge from '../components/HoursBadge';
import AgeGate, { isAgeVerified } from '../components/AgeGate';
import ReviewSection from '../components/ReviewSection';
import { dayLabel } from '../components/OpeningHoursEditor';
import { Section, MapPreview, SocialLinks, VisitorPosts, Lightbox } from '../components/DetailParts';
import PhotoSlideshow, { ClearImage } from '../components/PhotoSlideshow';
import { FacilityList, LinkButton } from '../components/FacilityIcons';
import {
  CATEGORY_CONFIG, categoryFromItem, formatFieldValue, fieldVisible, subLabel, pick,
  getFieldRaw, isEmptyValue, optionLabel, classLabel, formatRange
} from '../utils/categoryConfig';
import { mediaUrl, guessMediaType } from '../utils/media';
import { fmtTime, hasHours } from '../utils/hours';

const LINK_BUTTON_LABELS = {
  bookingUrl: { en: 'Book online', si: 'මාර්ගගතව වෙන්කරන්න', ta: 'ஆன்லைனில் முன்பதிவு செய்' },
  ticketLink: { en: 'Buy tickets', si: 'ටිකට් මිලදී ගන්න', ta: 'டிக்கெட் வாங்க' },
  offerLink: { en: 'View offer', si: 'දීමනාව බලන්න', ta: 'சலுகையைப் பார்க்க' },
  default: { en: 'Open link', si: 'සබැඳිය විවෘත කරන්න', ta: 'இணைப்பைத் திற' }
};

const urlOf = (x) => (typeof x === 'string' ? x : x?.url || x?.image || x?.imageUrl || '');

// all menu / package pictures of an item (new + legacy fields), without duplicates
const collectMenu = (item) => {
  const out = []; const seen = new Set();
  const add = (x, title = '') => { const url = urlOf(x); if (url && !seen.has(url)) { seen.add(url); out.push({ type: 'image', url, caption: title || x?.title || '' }); } };
  (Array.isArray(item.menuImages) ? item.menuImages : []).forEach((m) => add(m));
  if (typeof item.menu === 'string') add(item.menu);
  else if (Array.isArray(item.menu)) item.menu.forEach((m) => add(m));
  (item.packageImages || []).forEach((m) => add(m));
  return out;
};

const collectGallery = (item) => {
  const out = []; const seen = new Set();
  (item.placeMedia || []).forEach((m) => { const url = urlOf(m); if (url && !seen.has(url)) { seen.add(url); out.push({ type: m?.type || guessMediaType(url), url, caption: m?.caption || '' }); } });
  (Array.isArray(item.images) ? item.images : []).forEach((entry) => { const url = urlOf(entry); if (url && !seen.has(url)) { seen.add(url); out.push({ type: entry?.type || guessMediaType(url), url, caption: entry?.caption || '' }); } });
  return out;
};

export default function ItemDetailPage({ categoryId }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { ui, language, L } = useLang();
  const [item, setItem] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [state, setState] = useState('loading');
  const [ageOk, setAgeOk] = useState(isAgeVerified());
  const [copied, setCopied] = useState(false);
  const [viewer, setViewer] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    axios.get(`${API_BASE_URL}/api/items/${id}`, { headers: localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {} })
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        if (!data) { setState('notfound'); return; }
        setItem(data);
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setState('ok');
      })
      .catch((err) => { if (!cancelled) setState(err.response?.status === 404 ? 'notfound' : 'error'); });
    window.scrollTo(0, 0);
    return () => { cancelled = true; };
  }, [id]);

  const config = useMemo(() => (item ? (categoryFromItem(item) || CATEGORY_CONFIG[categoryId]) : CATEGORY_CONFIG[categoryId]), [item, categoryId]);
  const menu = useMemo(() => (item ? collectMenu(item) : []), [item]);
  const gallery = useMemo(() => (item ? collectGallery(item) : []), [item]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: item?.name, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    } catch (e) { /* cancelled */ }
  };

  if (state === 'loading') return <div className="nb-page flex items-center justify-center" style={{ '--nb-accent': config?.accent }}><p className="nb-muted">{ui.loading}</p></div>;
  if (state !== 'ok' || !item || !config) {
    return (
      <div className="nb-page flex flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-lg font-bold">{state === 'error' ? ui.loadFailed : ui.notFound}</p>
        <button className="nb-btn nb-btn-primary" onClick={() => navigate('/home')}>{ui.backHome}</button>
      </div>
    );
  }

  if (config.ageRestricted && !ageOk) {
    return (
      <div className="nb-page p-6 pt-16" style={{ '--nb-accent': config.accent }}>
        <AgeGate onVerified={() => setAgeOk(true)} onBack={() => navigate(-1)} />
      </div>
    );
  }

  const heroImg = urlOf(item.image) || gallery.find((m) => m.type === 'image')?.url || '';
  // every other photo of the place (the title image itself is not repeated) -> slideshow
  const heroPhotos = [
    ...(heroImg ? [{ type: 'image', url: heroImg, caption: '' }] : []),
    ...gallery.filter((m) => m.type === 'image' && m.url !== heroImg)
  ];
  const openViewer = (p, i, list) => setViewer({ ...p, list, index: i });
  const heroButtons = (
    <div className="absolute top-3 left-3 right-3 z-10 flex justify-between pointer-events-none">
      <button type="button" onClick={() => navigate(-1)} className="pointer-events-auto w-11 h-11 rounded-full bg-black/60 text-white flex items-center justify-center backdrop-blur" aria-label="back"><FaArrowLeft /></button>
      <button type="button" onClick={share} className="pointer-events-auto h-11 px-4 rounded-full bg-black/60 text-white flex items-center gap-2 backdrop-blur text-sm font-semibold"><FaShareAlt /> {copied ? ui.copied : ui.share}</button>
    </div>
  );
  const reviewCountHero = reviews.length;
  const avgHero = reviewCountHero ? reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviewCountHero : 0;
  // name + key details shown ON the photo
  const heroInfo = (
    <div className="nb-hero-over">
      <div className="flex flex-wrap gap-2 mb-2">
        <span className="nb-badge" style={{ background: config.accent, color: '#fff' }}>{config.emoji} {L(config.title)}</span>
        {item.subCategory && <span className="nb-badge nb-badge-glass">{subLabel(config, item.subCategory, language)}</span>}
        <HoursBadge hours={item.openingHours || {}} />
      </div>
      <h1 className="text-3xl md:text-5xl font-black leading-tight">{item.name}</h1>
      <p className="mt-1 text-sm md:text-base flex items-center gap-2 flex-wrap">
        <FaMapMarkerAlt /> {[item.location, item.district].filter(Boolean).join(', ')}
        {reviewCountHero > 0 && <span className="flex items-center gap-1 ml-2"><FaStar className="nb-star" /> {avgHero.toFixed(1)} ({reviewCountHero})</span>}
      </p>
    </div>
  );
  const facts = config.fields
    .filter((f) => fieldVisible(f, item))
    .map((f) => {
      const base = { key: f.key, label: L(f.label), type: f.type, value: formatFieldValue(item, f, language) };
      if (f.type === 'multi') {
        // keep each value separate so every facility can get its own icon
        const raw = getFieldRaw(item, f);
        const list = isEmptyValue(raw) ? [] : (Array.isArray(raw) ? raw : String(raw).split(',').map((x) => x.trim()).filter(Boolean));
        base.items = list.map((v) => ({ value: v, label: optionLabel(f.options || [], v, language) }));
      }
      if (f.type === 'url') base.url = getFieldRaw(item, f);
      if (f.type === 'classes') {
        const raw = getFieldRaw(item, f);
        base.rows = (Array.isArray(raw) ? raw : []).map((c) => ({
          name: classLabel(c.name, language),
          price: formatRange(c.min, c.max, f.unit, language).replace(/ · .*$/, ''),
          seats: c.seats
        }));
        base.unit = L(f.unit);
      }
      return base;
    })
    .filter((x) => x.value);
  if (item.hotelType && item.hotelTier) {
    facts.unshift({ key: 'hotelClass', label: ui.hotelTier, value: `${subLabel(null, item.hotelType, language)} · ${subLabel(null, item.hotelTier, language)}` });
  }

  const hours = item.openingHours || {};
  const reviewCount = reviews.length;
  const avg = reviewCount ? reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviewCount : 0;
  const phone = String(item.contact || '').replace(/[^\d+]/g, '');
  const about = item.aboutUs || item.description || '';

  return (
    <div className="nb-page pb-24" style={{ '--nb-accent': config.accent }}>
      {/* Hero: one big slideshow with ALL photos (title image first); the name and details sit on the photo */}
      <div className="nb-hero2">
        {heroPhotos.length > 0 ? (
          <PhotoSlideshow photos={heroPhotos} interval={4500} thumbs fill height="clamp(18rem, 62vh, 36rem)" onOpen={openViewer}
            overlay={<>{heroButtons}{heroInfo}</>} />
        ) : (
          <div className="nb-ss-frame" style={{ '--ss-h': 'clamp(16rem, 44vh, 26rem)' }}>
            <div className="w-full h-full flex items-center justify-center text-5xl nb-muted"><FaImage /></div>
            {heroButtons}
            {heroInfo}
          </div>
        )}
      </div>
      <Lightbox media={viewer} onClose={() => setViewer(null)} />

      <div className="max-w-6xl mx-auto px-3 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {facts.length > 0 && (
            <Section title={ui.keyFacts}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {facts.map((f) => {
                  const wide = (f.type === 'multi' && f.items?.length) || f.type === 'url' || (f.type === 'classes' && f.rows?.length);
                  return (
                    <div key={f.key} className={`nb-fact flex-col ${wide ? 'sm:col-span-2' : ''}`} style={{ display: 'block' }}>
                      <p className="nb-muted text-[11px] font-bold uppercase tracking-wide">{f.label}</p>
                      {f.type === 'classes' && f.rows?.length > 0 ? (
                        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {f.rows.map((r, i) => (
                            <div key={i} className="nb-class-row">
                              <span className="nb-class-name">{r.name}</span>
                              <span className="nb-class-price">{r.price}</span>
                              {r.seats ? <span className="nb-class-seats">{Number(r.seats).toLocaleString('en-US')} {L({ en: 'seats', si: 'ආසන', ta: 'இருக்கைகள்' })}</span> : null}
                            </div>
                          ))}
                          <p className="nb-muted text-[11px] sm:col-span-2">{f.unit}</p>
                        </div>
                      ) : f.type === 'multi' && f.items?.length > 0 ? (
                        <div className="mt-2"><FacilityList items={f.items} /></div>
                      ) : f.type === 'url' ? (
                        <div className="mt-2">
                          <LinkButton url={f.url} label={L(LINK_BUTTON_LABELS[f.key] || LINK_BUTTON_LABELS.default)} />
                        </div>
                      ) : (
                        <p className="font-bold mt-0.5 break-words">{f.value}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          {about && <Section title={L(config.aboutTitle)}><p className="leading-relaxed whitespace-pre-line">{about}</p></Section>}

          {item.terms || item.details?.terms ? (
            <Section title={L({ en: 'Terms & conditions', si: 'කොන්දේසි', ta: 'விதிமுறைகள்' })}><p className="text-sm whitespace-pre-line nb-muted">{item.details?.terms || item.terms}</p></Section>
          ) : null}

          {menu.length > 0 && (
            <Section title={L(config.menuTitle)}>
              <PhotoSlideshow photos={menu} interval={6000} thumbs height="clamp(16rem, 56vh, 32rem)" onOpen={openViewer} />
            </Section>
          )}

          <Section title={ui.gallery}>
            {gallery.length > 0
              ? <PhotoSlideshow photos={gallery} interval={5000} thumbs height="clamp(15rem, 52vh, 30rem)" onOpen={openViewer} />
              : <p className="nb-muted text-sm">{ui.galleryEmpty}</p>}
          </Section>

          {(item.visitorPosts || []).length > 0 && (
            <Section title={ui.visitorPosts}>
              <p className="nb-muted text-xs mb-3">{ui.visitorPostsHint}</p>
              <VisitorPosts posts={item.visitorPosts} />
            </Section>
          )}

          <ReviewSection itemId={item._id} reviews={reviews} onReviews={setReviews} title={`${ui.guestNotes} · ${L(config.reviewTitle)}`} />
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24 self-start">
          <Section title={ui.quickInfo}>
            <div className="space-y-3 text-sm">
              {item.contact && (
                <div className="flex items-center gap-3">
                  <FaPhoneAlt className="nb-accent" />
                  <a href={`tel:${phone}`} className="font-semibold">{item.contact}</a>
                  {phone && <a href={`https://wa.me/${phone.replace('+', '')}`} target="_blank" rel="noreferrer" className="ml-auto nb-chip" style={{ fontSize: '.7rem' }}><FaWhatsapp /> WhatsApp</a>}
                </div>
              )}
              <div className="flex items-start gap-3"><FaMapMarkerAlt className="nb-accent mt-1" /><span>{[item.address, item.location, item.district].filter(Boolean).join(', ')}</span></div>

              {!config.hideHours && (
                <div className="flex items-start gap-3">
                  <FaClock className="nb-accent mt-1" />
                  <div className="flex-1">
                    {!hasHours(hours) && <span className="nb-muted">{ui.hoursNotSet}</span>}
                    {hours.mode === '24h' && <span className="font-semibold">{ui.open24h}</span>}
                    {hours.mode === 'daily' && hours.open && <span className="font-semibold">{fmtTime(hours.open)} – {fmtTime(hours.close)}</span>}
                    {hours.mode === 'custom' && (hours.days || []).length > 0 && (
                      <ul className="space-y-0.5">
                        {hours.days.map((d) => (
                          <li key={d.day} className="flex justify-between gap-4 text-xs">
                            <span className="font-semibold">{dayLabel(d.day, language)}</span>
                            <span className="nb-muted">{d.closed ? ui.closedDay : `${fmtTime(d.open)} – ${fmtTime(d.close)}`}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {hours.note && <p className="nb-muted text-xs mt-1">{hours.note}</p>}
                    <div className="mt-2"><HoursBadge hours={hours} /></div>
                  </div>
                </div>
              )}
            </div>
          </Section>

          {Object.values(item.socialLinks || {}).some(Boolean) && (
            <Section title={ui.onlineLinks}><SocialLinks links={item.socialLinks} /></Section>
          )}

          <Section title={ui.locationLabel}><MapPreview item={item} /></Section>
        </aside>
      </div>
    </div>
  );
}
