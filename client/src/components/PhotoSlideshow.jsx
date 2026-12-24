import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaExpand, FaPause, FaPlay, FaCamera, FaVideo } from 'react-icons/fa';
import { mediaUrl, parseVideoLink } from '../utils/media';
import useLang from '../utils/useLang';
import { useResilientImage, ImagePlaceholder } from './SafeImage';

// A photo that is always shown COMPLETE (never cropped): the picture is fitted inside the frame and a
// blurred copy of itself fills the empty space, so it looks full and sharp on every screen size.
// Works for uploaded files and pasted links (Google Drive, Dropbox, imgur ... are converted), and shows a
// neat placeholder instead of a broken-image icon if a link is dead.
export function ClearImage({ src, alt = '', className = '', priority = false, cover = false }) {
  const { url, failed, onError } = useResilientImage(src);
  if (failed) return <div className={`nb-clear-img ${className}`}><ImagePlaceholder label={alt} /></div>;
  return (
    <div className={`nb-clear-img ${cover ? 'is-cover' : ''} ${className}`}>
      {!cover && <div className="nb-clear-img-bg" style={{ backgroundImage: `url("${url}")` }} />}
      <img src={url} alt={alt} loading={priority ? 'eager' : 'lazy'} draggable={false} onError={onError} referrerPolicy="no-referrer" />
    </div>
  );
}

const isVideo = (p) => p?.type === 'video';

// A video inside a slide: YouTube / Vimeo / Facebook embeds or an uploaded file
function VideoSlide({ item, active }) {
  const parsed = parseVideoLink(item.url);
  if (!active) return <div className="nb-slide-videoholder"><FaPlay /></div>; // only the visible slide loads a player
  if (parsed.embed && parsed.kind !== 'file') {
    return <iframe className="nb-slide-iframe" src={parsed.embed} title={item.caption || 'video'} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />;
  }
  if (parsed.kind === 'file') return <video className="nb-slide-video" src={mediaUrl(item.url)} controls playsInline preload="metadata" />;
  return (
    <a className="nb-slide-videoholder" href={item.url} target="_blank" rel="noreferrer"><FaPlay /> {parsed.platform}</a>
  );
}

// Small picture for the thumbnail strip (video -> YouTube thumbnail or a play tile)
function Thumb({ p }) {
  const { url, failed, onError } = useResilientImage(isVideo(p) ? '' : p.url);
  if (isVideo(p)) {
    const yt = String(p.url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/i);
    return yt
      ? <img src={`https://img.youtube.com/vi/${yt[1]}/mqdefault.jpg`} alt="" loading="lazy" draggable={false} />
      : <span className="nb-ss-thumb-video"><FaPlay /></span>;
  }
  if (failed) return <ImagePlaceholder />;
  return <img src={url} alt="" loading="lazy" draggable={false} onError={onError} referrerPolicy="no-referrer" />;
}

// Auto-playing SLIDING slideshow (pauses on hover / touch / while a video is shown; arrows, dots,
// swipe, thumbnails, click a photo to enlarge). Photos and videos can be mixed.
export default function PhotoSlideshow({ photos = [], interval = 4200, onOpen, thumbs = false, overlay = null, height = '', fill = false }) {
  const { L } = useLang();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const touchX = useRef(null);
  const thumbsRef = useRef(null);
  const count = photos.length;
  const currentIsVideo = isVideo(photos[index]);

  const goTo = useCallback((n, d) => {
    setDir(d);
    setIndex(((n % count) + count) % count);
  }, [count]);
  const next = useCallback(() => goTo(index + 1, 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1, -1), [goTo, index]);
  const jump = (n) => goTo(n, n >= index ? 1 : -1);

  // keep the index valid if the list changes
  useEffect(() => { if (index >= count) setIndex(0); }, [count, index]);

  // autoplay (never while a video is on screen)
  useEffect(() => {
    if (count < 2 || paused || userPaused || currentIsVideo) return undefined;
    const id = setInterval(() => { setDir(1); setIndex((i) => (i + 1) % count); }, interval);
    return () => clearInterval(id);
  }, [count, paused, userPaused, interval, currentIsVideo]);

  // do not rotate while the browser tab is hidden
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // keep the active thumbnail centred (scrolls only the thumbnail strip, never the page)
  useEffect(() => {
    const box = thumbsRef.current;
    const el = box?.children?.[index];
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [index]);

  if (!count) return null;

  // position of slide i relative to the visible one: 0 = shown, -1 = just left, +1 = just right
  const offsetOf = (i) => {
    const d = (i - index + count) % count;
    if (d === 0) return 0;
    if (count === 2) return dir >= 0 ? 1 : -1;
    return d <= count / 2 ? d : d - count;
  };

  const onKey = (e) => {
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  };
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; setPaused(true); };
  const onTouchEnd = (e) => {
    if (touchX.current !== null) {
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) (dx < 0 ? next() : prev());
    }
    touchX.current = null;
    setPaused(false);
  };

  const photoCount = photos.filter((p) => !isVideo(p)).length;

  return (
    <div className="nb-ss" data-fill={fill} style={height ? { '--ss-h': height } : undefined}>
      <div className="nb-ss-frame">
        <div
          className="nb-slides"
          tabIndex={0}
          onKeyDown={onKey}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          aria-roledescription="carousel"
        >
          {photos.map((p, i) => {
            const off = offsetOf(i);
            const near = Math.abs(off) <= 1;
            const active = off === 0;
            const common = {
              className: 'nb-slide',
              'data-active': active,
              'data-near': near,
              style: { '--off': off },
              'aria-hidden': !active
            };
            return isVideo(p) ? (
              <div key={`${p.url}-${i}`} {...common}>
                {near && <VideoSlide item={p} active={active} />}
                {p.caption && <span className="nb-slide-caption">{p.caption}</span>}
              </div>
            ) : (
              <button key={`${p.url}-${i}`} type="button" {...common} tabIndex={active ? 0 : -1} onClick={() => onOpen && onOpen(p, i, photos)}>
                {near && <ClearImage src={p.url} alt={p.caption || ''} priority={i === 0} cover={fill} />}
                {p.caption && !fill && <span className="nb-slide-caption">{p.caption}</span>}
              </button>
            );
          })}

          <span className="nb-slide-badge">{currentIsVideo ? <FaVideo /> : <FaCamera />} {index + 1} / {count}</span>
          {!currentIsVideo && onOpen && <span className="nb-slide-zoom"><FaExpand /></span>}

          {count > 1 && (
            <>
              <button type="button" className="nb-slide-arrow nb-slide-prev" onClick={prev} aria-label="previous"><FaChevronLeft /></button>
              <button type="button" className="nb-slide-arrow nb-slide-next" onClick={next} aria-label="next"><FaChevronRight /></button>
              <button type="button" className="nb-slide-play" onClick={() => setUserPaused(!userPaused)} aria-label={userPaused ? L({ en: 'Play slideshow', si: 'ස්ලයිඩ් ෂෝව ධාවනය', ta: 'ஸ்லைடு ஷோவை இயக்கு' }) : L({ en: 'Pause slideshow', si: 'ස්ලයිඩ් ෂෝව නවත්වන්න', ta: 'ஸ்லைடு ஷோவை நிறுத்து' })}>
                {userPaused ? <FaPlay /> : <FaPause />}
              </button>
              <div className="nb-slide-dots">
                {photos.slice(0, 12).map((_, i) => (
                  <button key={i} type="button" data-active={i === index} onClick={() => jump(i)} aria-label={`slide ${i + 1}`} />
                ))}
              </div>
              {!userPaused && !paused && !currentIsVideo && <span className="nb-slide-progress" key={index} style={{ animationDuration: `${interval}ms` }} />}
            </>
          )}
        </div>
        {overlay}
      </div>

      {thumbs && count > 1 && (
        <div className="nb-ss-thumbs" ref={thumbsRef}>
          {photos.map((p, i) => (
            <button key={`${p.url}-t${i}`} type="button" data-active={i === index} onClick={() => jump(i)} aria-label={`slide ${i + 1}`}>
              <Thumb p={p} />
            </button>
          ))}
        </div>
      )}
      {photoCount === 0 && null}
    </div>
  );
}
