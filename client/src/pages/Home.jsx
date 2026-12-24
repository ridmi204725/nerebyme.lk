<<<<<<< HEAD
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
=======
import React, { useState, useEffect, useRef, useCallback } from 'react';
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
import './Home.css';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FaUtensils, FaPlane, FaFilm, FaGift,
<<<<<<< HEAD
  FaArrowRight, FaFire, FaHotel, FaGlassMartiniAlt
=======
  FaArrowRight, FaFire, FaHotel
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
} from 'react-icons/fa';
import { GiSunrise } from 'react-icons/gi';
import { MdFestival } from 'react-icons/md';

<<<<<<< HEAD
import SafeImage from '../components/SafeImage';
import useShowcase from '../utils/useShowcase';
import { CATEGORY_CONFIG } from '../utils/categoryConfig';
=======
// Images
import foodHubImg from '../assets/card_food_hub.png';
import dayoutImg from '../assets/card_dayout.png';
import travelImg from '../assets/card_travel.png';
import moviesImg from '../assets/card_movies.png';
import functionsImg from '../assets/card_functions.png';
import offerImg from '../assets/offer.jpg';

>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
import TypewriterText from '../components/TypewriterText';
import MoodSelector from '../components/MoodSelector';
import StatsCounter from '../components/StatsCounter';
import DealsBanner from '../components/DealsBanner';

const SERVICES = [
  {
    id: 'food-hub',
    label: 'FOOD HUB',
    subtitle: 'Taste the best cuisines',
    icon: <FaUtensils />,
<<<<<<< HEAD
=======
    img: foodHubImg,
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    gradient: 'linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)',
    glow: '0 0 40px rgba(255,107,53,0.6)',
    tag: 'HOT',
    tagColor: '#FF6B35',
<<<<<<< HEAD
    countLabel: 'Restaurants',
=======
    count: '200+ Restaurants',
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    path: '/food-hub'
  },
  {
    id: 'hotels',
    label: 'HOTELS',
    subtitle: 'Luxury stays & experiences',
    icon: <FaHotel />,
<<<<<<< HEAD
=======
    img: 'https://i.pinimg.com/1200x/a1/79/3f/a1793fe559bc34115f4f18e4890c32a6.jpg',
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    glow: '0 0 40px rgba(102,126,234,0.6)',
    tag: 'LUXURY',
    tagColor: '#667eea',
<<<<<<< HEAD
    countLabel: 'Hotels',
=======
    count: '100+ Hotels',
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    path: '/hotels'
  },
  {
    id: 'dayout',
    label: 'DAYOUT',
    subtitle: 'Plan your perfect day',
    icon: <GiSunrise />,
<<<<<<< HEAD
=======
    img: dayoutImg,
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    gradient: 'linear-gradient(135deg, #00B4DB 0%, #0083B0 100%)',
    glow: '0 0 40px rgba(0,180,219,0.6)',
    tag: 'NEW',
    tagColor: '#00B4DB',
<<<<<<< HEAD
    countLabel: 'Activities',
=======
    count: '50+ Activities',
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    path: '/dayout'
  },
  {
    id: 'travel',
    label: 'TRAVEL',
    subtitle: 'Explore Sri Lanka',
    icon: <FaPlane />,
<<<<<<< HEAD
=======
    img: travelImg,
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    gradient: 'linear-gradient(135deg, #56ab2f 0%, #a8e063 100%)',
    glow: '0 0 40px rgba(86,171,47,0.6)',
    tag: 'TOP',
    tagColor: '#56ab2f',
<<<<<<< HEAD
    countLabel: 'Destinations',
=======
    count: '100+ Destinations',
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    path: '/travel'
  },
  {
    id: 'movie-theater',
    label: 'MOVIE THEATERS',
    subtitle: 'Cinematic experiences',
    icon: <FaFilm />,
<<<<<<< HEAD
=======
    img: moviesImg,
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    gradient: 'linear-gradient(135deg, #7B2FF7 0%, #F107A3 100%)',
    glow: '0 0 40px rgba(123,47,247,0.6)',
    tag: 'NOW',
    tagColor: '#7B2FF7',
<<<<<<< HEAD
    countLabel: 'Theaters',
=======
    count: '20+ Theaters',
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    path: '/movie-theaters'
  },
  {
    id: 'functions',
    label: 'FUNCTIONS',
    subtitle: 'Book premium venues',
    icon: <MdFestival />,
<<<<<<< HEAD
=======
    img: functionsImg,
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    gradient: 'linear-gradient(135deg, #f5af19 0%, #f12711 100%)',
    glow: '0 0 40px rgba(245,175,25,0.6)',
    tag: 'VIP',
    tagColor: '#f5af19',
<<<<<<< HEAD
    countLabel: 'Venues',
    path: '/functions'
  },
  {
    id: 'club',
    label: 'CLUBS',
    subtitle: 'Nightlife & live music (18+)',
    icon: <FaGlassMartiniAlt />,
    gradient: 'linear-gradient(135deg, #d946ef 0%, #6d28d9 100%)',
    glow: '0 0 40px rgba(217,70,239,0.6)',
    tag: '18+',
    tagColor: '#d946ef',
    countLabel: 'Venues',
    path: '/clubs'
  },
  {
=======
    count: '30+ Venues',
    path: '/functions'
  },
  {
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    id: 'offers',
    label: 'OFFERS',
    subtitle: 'Exclusive deals for you',
    icon: <FaGift />,
<<<<<<< HEAD
=======
    img: offerImg,
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    gradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    glow: '0 0 40px rgba(229,57,53,0.6)',
    tag: 'SALE',
    tagColor: '#e53935',
<<<<<<< HEAD
    countLabel: 'Deals',
=======
    count: '500+ Deals',
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    isOffers: true,
    path: '/offers'
  },
];

<<<<<<< HEAD
const MIN_SLIDES = 15;
const MAX_SLIDES = 30;

// Detail page of a listing (same routes the category pages use)
const detailPathFor = (category, id) => `${CATEGORY_CONFIG[category]?.detailPath || '/place'}/${id}`;
=======
const HERO_SLIDES = [travelImg, dayoutImg, foodHubImg, moviesImg];
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108

function useTilt() {
  const ref = useRef(null);
  const handleMouseMove = useCallback((e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rx = ((y - cy) / cy) * -10;
    const ry = ((x - cx) / cx) * 10;
    el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.04,1.04,1.04)`;
  }, []);
  const handleMouseLeave = useCallback(() => {
    if (ref.current) {
      ref.current.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale3d(1,1,1)';
    }
  }, []);
  return { ref, handleMouseMove, handleMouseLeave };
}

<<<<<<< HEAD
const ServiceCard = ({ service, index, photo, count }) => {
=======
const ServiceCard = ({ service, index }) => {
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
  const { ref, handleMouseMove, handleMouseLeave } = useTilt();
  const [ripples, setRipples] = useState([]);
  const navigate = useNavigate();

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples(prev => [...prev, { x, y, id }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 800);
    navigate(service.path);
  };

  return (
      <motion.div
          variants={{
            hidden: { opacity: 0, y: 60, scale: 0.9 },
            visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, delay: index * 0.1 } }
          }}
          initial="hidden"
          animate="visible"
          className="service-card-wrapper"
          style={{ '--glow': service.glow }}
      >
        <div ref={ref} className="service-card" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} onClick={handleClick} style={{ '--card-gradient': service.gradient }}>
          {ripples.map(r => <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} />)}
<<<<<<< HEAD
          {photo ? (
              <div className="card-img-wrap">
                <SafeImage src={photo.url} alt={photo.name || service.label} className="card-img" loading="lazy" />
                <div className="card-img-overlay" />
              </div>
          ) : (
              <div className="card-poster-bg" style={{ background: service.gradient }}>
                <span className="card-poster-icon">{service.icon}</span>
                <div className="card-img-overlay" />
=======
          {service.img ? (
              <div className="card-img-wrap">
                <img src={service.img} alt={service.label} className="card-img" />
                <div className="card-img-overlay" />
              </div>
          ) : (
              <div className="card-offers-bg">
                <div className="offers-percent"><span>UP</span><span className="big-pct">60%</span><span>OFF</span></div>
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
              </div>
          )}
          <div className="card-tag" style={{ '--tag-c': service.tagColor }}>{service.tag}</div>
          <div className="card-content">
            <div className="card-icon-wrap">{service.icon}</div>
            <div className="card-text">
              <h3 className="card-title">{service.label}</h3>
              <p className="card-subtitle">{service.subtitle}</p>
              <div className="card-meta">
<<<<<<< HEAD
                <span className="card-count">{count > 0 ? `${count} ${service.countLabel}` : 'Be the first to add'}</span>
=======
                <span className="card-count">{service.count}</span>
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
                <span className="card-arrow"><FaArrowRight /></span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
  );
};

const Home = () => {
<<<<<<< HEAD
  const navigate = useNavigate();
=======
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
  const [currentSlide, setCurrentSlide] = useState(0);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 400], [0, -80]);
  const [mode, setMode] = useState(localStorage.getItem('mode') || 'dark');
<<<<<<< HEAD
  const showcase = useShowcase();
=======
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108

  useEffect(() => {
    const handleStorageChange = () => {
      const currentMode = localStorage.getItem('mode');
      if (currentMode) setMode(currentMode);
    };
    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(() => {
      const storedMode = localStorage.getItem('mode');
      if (storedMode && storedMode !== mode) {
        setMode(storedMode);
      }
    }, 500);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [mode]);

  const isDark = mode === 'dark';

  useEffect(() => {
    localStorage.setItem('homeVisited', 'true');
  }, []);

<<<<<<< HEAD
  // Hero slides = REAL photos of our listings (every category, no repeats). If there are fewer than 15
  // real photos, designed category posters fill the gap so the slideshow always has 15+ slides.
  const slides = useMemo(() => {
    const real = showcase.images.slice(0, MAX_SLIDES).map((p) => ({ kind: 'photo', ...p }));
    const list = [...real];
    let i = 0;
    while (list.length < MIN_SLIDES) {
      const svc = SERVICES[i % SERVICES.length];
      list.push({ kind: 'poster', category: svc.id, key: `poster-${i}` });
      i += 1;
    }
    return list;
  }, [showcase.images]);

  useEffect(() => { setCurrentSlide((s) => (s >= slides.length ? 0 : s)); }, [slides.length]);
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide(s => (s + 1) % slides.length);
    }, 3800);
    return () => clearInterval(slideInterval);
  }, [slides.length]);

  const slide = slides[currentSlide] || slides[0];
  const slideService = SERVICES.find((s) => s.id === slide?.category);
  const openSlide = () => {
    if (slide?.kind === 'photo' && slide.id) navigate(detailPathFor(slide.category, slide.id));
    else if (slideService) navigate(slideService.path);
  };

  // each card gets its OWN real photo (never the same picture twice)
  const usedUrls = new Set();
  const cardPhotos = {};
  SERVICES.forEach((s) => {
    const p = showcase.byCategory[s.id === 'offers' ? 'offers' : s.id];
    if (p && !usedUrls.has(p.url)) { usedUrls.add(p.url); cardPhotos[s.id] = p; }
  });
=======
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide(s => (s + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(slideInterval);
  }, []);
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108

  return (
      <div className={`hd-main-content-inner ${isDark ? 'hd-dark' : 'hd-light'}`}>
        <motion.div className="hd-hero" style={{ y: heroY }}>
          <div className="hd-hero-inner">
            <motion.div className="hd-hero-content" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8 }}>
              <div className="hd-hero-tag"><FaFire /> &nbsp;Sri Lanka's #1 Lifestyle Platform</div>
              <h1 className="hd-hero-title">Discover Unforgettable<br /><TypewriterText /></h1>
<<<<<<< HEAD
              <p className="hd-hero-sub">
                Foods, travel, movie theaters, clubs, functions &amp; events, dayouts, weddings and travel areas &mdash;
                everything you need to enjoy your life, all in one place. Sri Lanka's #1 lifestyle platform.
              </p>
            </motion.div>

            <motion.div className="hd-hero-slideshow" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4, duration: 0.8 }}>
              <AnimatePresence mode="sync">
                {slide?.kind === 'photo' ? (
                  <motion.button
                    type="button" key={`p-${slide.url}`} onClick={openSlide}
                    initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
                    className="hd-hero-slide-btn" aria-label={slide.name || 'Open'}>
                    <SafeImage src={slide.url} alt={slide.name || ''} className="hd-hero-slide-img" />
                  </motion.button>
                ) : (
                  <motion.button
                    type="button" key={slide?.key || 'poster'} onClick={openSlide}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
                    className="hd-hero-slide-btn hd-hero-poster" style={{ background: slideService?.gradient }}>
                    <span className="hd-hero-poster-icon">{slideService?.icon}</span>
                  </motion.button>
                )}
              </AnimatePresence>
              <div className="hd-slide-overlay" />
              <div className="hd-slide-caption">
                <span className="hd-slide-caption-cat">{slideService?.label}</span>
                {slide?.kind === 'photo' && slide.name && <strong>{slide.name}</strong>}
              </div>
              <div className="hd-slide-progress" aria-hidden="true">
                <span style={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }} />
              </div>
              <div className="hd-slide-counter">{currentSlide + 1} / {slides.length}</div>
              <div className="hd-slide-nav">
                <button type="button" aria-label="Previous" onClick={() => setCurrentSlide((s) => (s - 1 + slides.length) % slides.length)}>&#8249;</button>
                <button type="button" aria-label="Next" onClick={() => setCurrentSlide((s) => (s + 1) % slides.length)}>&#8250;</button>
=======
              <p className="hd-hero-sub">Food, travel, movies, events - all in one place. Your next adventure begins here.</p>
            </motion.div>

            <motion.div className="hd-hero-slideshow" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4, duration: 0.8 }}>
              <AnimatePresence mode="wait">
                <motion.img key={currentSlide} src={HERO_SLIDES[currentSlide]} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} className="hd-hero-slide-img" alt="Highlight" />
              </AnimatePresence>
              <div className="hd-slide-overlay" />
              <div className="hd-slide-indicators">
                {HERO_SLIDES.map((_, idx) => (
                    <button
                        key={idx}
                        className={`hd-slide-dot ${currentSlide === idx ? 'active' : ''}`}
                        onClick={() => setCurrentSlide(idx)}
                        aria-label={`Go to slide ${idx + 1}`}
                    />
                ))}
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
              </div>
            </motion.div>
          </div>
        </motion.div>

        <section className="hd-section">
          <div className="hd-section-header">
            <h2 className="hd-section-title">Our Services</h2>
            <p className="hd-section-sub">Everything you love, right at your fingertips</p>
          </div>
<<<<<<< HEAD
          <div className="hd-grid" data-tour="services">
            {SERVICES.map((s, i) => (
                <ServiceCard key={s.id} service={s} index={i} photo={cardPhotos[s.id]}
                  count={s.id === 'offers' ? showcase.offersCount : (showcase.counts[s.id] || 0)} />
=======
          <div className="hd-grid">
            {SERVICES.map((s, i) => (
                <ServiceCard key={s.id} service={s} index={i} />
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
            ))}
          </div>
        </section>

<<<<<<< HEAD
        <MoodSelector isDark={isDark} counts={showcase.counts} />
        <DealsBanner isDark={isDark} offers={showcase.offers} offersCount={showcase.offersCount} />
=======
        <MoodSelector isDark={isDark} />
        <DealsBanner isDark={isDark} />
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
        <StatsCounter isDark={isDark} />
      </div>
  );
};

<<<<<<< HEAD
export default Home;
=======
export default Home;
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
