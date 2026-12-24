import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaTimes, FaMapSigns } from 'react-icons/fa';
import useLang from '../utils/useLang';
import { tr } from '../utils/categoryConfig';

// ─────────────────────────────────────────────────────────────────────────────
// Interactive "spotlight" tour. It walks the user through the real pages: for every
// step it navigates to the right page, scrolls to the element, highlights it and
// explains it in a bubble that points at it. The user can skip at any time.
// Shown automatically to a brand-new user (once per account) and can be restarted from
// the Tutorial page / assistant with:  window.dispatchEvent(new Event('nearbyme:start-tour'))
// ─────────────────────────────────────────────────────────────────────────────

export const START_TOUR_EVENT = 'nearbyme:start-tour';
export const startGuidedTour = () => window.dispatchEvent(new Event(START_TOUR_EVENT));

const STEPS = [
  { route: '/home', selector: null,
    title: tr('Welcome to nearbyme.lk 👋', 'nearbyme.lk වෙත සාදරයෙන් පිළිගනිමු 👋', 'nearbyme.lk க்கு வரவேற்கிறோம் 👋'),
    text: tr('Let us show you around in one minute. We will visit the real pages and point at everything you need.',
      'විනාඩියක් ඇතුළත ඔබට සියල්ල පෙන්වමු. අපි සැබෑ පිටු වලට ගොස් ඔබට අවශ්‍ය සෑම දෙයක්ම පෙන්වා දෙන්නෙමු.',
      'ஒரு நிமிடத்தில் அனைத்தையும் காட்டுகிறோம். உண்மையான பக்கங்களுக்குச் சென்று தேவையானவற்றைச் சுட்டிக்காட்டுவோம்.') },
  { route: '/home', selector: '[data-tour="menu"]', placement: 'bottom',
    title: tr('Main menu', 'ප්‍රධාන මෙනුව', 'முதன்மை மெனு'),
    text: tr('Open this menu to reach every category, Offers, Play & Earn, the Tutorial, FAQ and more.',
      'සියලු ප්‍රවර්ග, දීමනා, Play & Earn, නිබන්ධනය, FAQ ඇතුළු සියල්ලට යාමට මෙම මෙනුව විවෘත කරන්න.',
      'அனைத்துப் பிரிவுகள், சலுகைகள், Play & Earn, பயிற்சி, FAQ ஆகியவற்றுக்குச் செல்ல இந்த மெனுவைத் திறக்கவும்.') },
  { route: '/home', selector: '[data-tour="lang"]', placement: 'bottom',
    title: tr('Choose your language', 'ඔබේ භාෂාව තෝරන්න', 'உங்கள் மொழியைத் தேர்ந்தெடுங்கள்'),
    text: tr('Switch between English, Sinhala and Tamil any time. The whole app and the assistant follow your choice.',
      'ඕනෑම වේලාවක English, සිංහල සහ தமிழ் අතර මාරු වන්න. මුළු යෙදුමම සහ සහායකයාත් ඔබේ තේරීම අනුගමනය කරයි.',
      'எப்போது வேண்டுமானாலும் English, சிங்களம், தமிழ் இடையே மாறலாம். முழுச் செயலியும் உதவியாளரும் உங்கள் தேர்வைப் பின்பற்றும்.') },
  { route: '/home', selector: '[data-tour="theme"]', placement: 'bottom',
    title: tr('Pick a colour theme', 'වර්ණ තේමාවක් තෝරන්න', 'வண்ணத் தீமைத் தேர்ந்தெடுங்கள்'),
    text: tr('Tap the palette and choose a colour — the whole app gets a soft shade of it.',
      'වර්ණ පැලට් එක ඔබා වර්ණයක් තෝරන්න — මුළු යෙදුමටම ඒ වර්ණයේ මෘදු සෙවණැල්ලක් ලැබේ.',
      'வண்ணத் தட்டைத் தொட்டு ஒரு நிறத்தைத் தேர்ந்தெடுங்கள் — முழுச் செயலிக்கும் அதன் மென்மையான நிழல் கிடைக்கும்.') },
  { route: '/home', selector: '[data-tour="mode"]', placement: 'bottom',
    title: tr('Dark or light mode', 'අඳුරු හෝ ආලෝක මොඩ්', 'இருண்ட அல்லது ஒளி பயன்முறை'),
    text: tr('Use this switch for dark or light mode, whichever is easier on your eyes.',
      'ඔබේ ඇසට පහසු අඳුරු හෝ ආලෝක මොඩ් එක තේරීමට මෙම ස්විචය භාවිතා කරන්න.',
      'உங்கள் கண்களுக்கு வசதியான இருண்ட அல்லது ஒளி பயன்முறையைத் தேர்ந்தெடுக்க இந்த சுவிட்சைப் பயன்படுத்துங்கள்.') },
  { route: '/home', selector: '[data-tour="services"]', placement: 'top',
    title: tr('Categories', 'ප්‍රවර්ග', 'பிரிவுகள்'),
    text: tr('Food Hub, Hotels, Dayout, Travel, Movie Theaters, Functions & Events, Clubs and Offers — tap a card to explore it.',
      'ආහාර, හෝටල්, Dayout, සංචාර, සිනමාහල්, උත්සව, ක්ලබ් සහ දීමනා — ගවේෂණය කිරීමට කාඩ්පතක් ඔබන්න.',
      'உணவு, ஹோட்டல்கள், Dayout, பயணம், திரையரங்குகள், விழாக்கள், கிளப்புகள், சலுகைகள் — ஆராய அட்டையைத் தொடவும்.') },
  { route: '/food-hub', selector: '[data-tour="search"]', placement: 'bottom',
    title: tr('Search', 'සෙවුම', 'தேடல்'),
    text: tr('Type a name, city or type of food here. Every category page has its own search box.',
      'නමක්, නගරයක් හෝ ආහාර වර්ගයක් මෙහි ටයිප් කරන්න. සෑම ප්‍රවර්ග පිටුවකටම තමන්ගේම සෙවුම් කොටුවක් ඇත.',
      'பெயர், நகரம் அல்லது உணவு வகையை இங்கே தட்டச்சு செய்யுங்கள். ஒவ்வொரு பிரிவிற்கும் தனி தேடல் பெட்டி உண்டு.') },
  { route: '/food-hub', selector: '[data-tour="location"]', placement: 'bottom',
    title: tr('Find places near you', 'ඔබ අසල ස්ථාන සොයන්න', 'உங்களுக்கு அருகிலுள்ள இடங்களைக் கண்டறியுங்கள்'),
    text: tr('Choose your district and city to see only the places of that location.',
      'ඔබේ දිස්ත්‍රික්කය සහ නගරය තෝරා ඒ ස්ථානයේ තැන් පමණක් බලන්න.',
      'உங்கள் மாவட்டம், நகரத்தைத் தேர்ந்தெடுத்து அந்த இடத்தின் இடங்களை மட்டும் பாருங்கள்.') },
  { route: '/food-hub', selector: '[data-tour="add"]', placement: 'bottom',
    title: tr('Add a place', 'ස්ථානයක් එක් කරන්න', 'ஓர் இடத்தைச் சேர்க்கவும்'),
    text: tr('Know a great place? Add it here. When the admin approves it, it appears for everyone and you get +1 point.',
      'හොඳ ස්ථානයක් දන්නවාද? මෙතැනින් එක් කරන්න. පරිපාලක අනුමත කළ පසු එය සැමට පෙනෙන අතර ඔබට ලකුණු +1 ක් ලැබේ.',
      'நல்ல இடம் தெரியுமா? இங்கே சேர்க்கவும். நிர்வாகி அங்கீகரித்ததும் அது அனைவருக்கும் தெரியும்; உங்களுக்கு +1 புள்ளி கிடைக்கும்.') },
  { route: '/food-hub', selector: '[data-tour="play"]', placement: 'bottom',
    title: tr('Play & Earn', 'Play & Earn', 'Play & Earn'),
    text: tr('Every category has its own puzzles and challenges. Solve one correctly and earn +1 point!',
      'සෑම ප්‍රවර්ගයකටම තමන්ගේම ප්‍රහේලිකා සහ අභියෝග ඇත. එකක් නිවැරදිව විසඳා ලකුණු +1 ක් උපයන්න!',
      'ஒவ்வொரு பிரிவிற்கும் தனித்தனி புதிர்கள், சவால்கள் உண்டு. ஒன்றைச் சரியாகத் தீர்த்து +1 புள்ளி பெறுங்கள்!') },
  { route: '/food-hub', selector: '[data-tour="points"]', placement: 'left',
    title: tr('Your points', 'ඔබේ ලකුණු', 'உங்கள் புள்ளிகள்'),
    text: tr('Here you can see your points and how to earn more: add places and solve puzzles.',
      'මෙහි ඔබේ ලකුණු සහ තවත් උපයන හැටි පෙනේ: ස්ථාන එක් කිරීම සහ ප්‍රහේලිකා විසඳීම.',
      'இங்கே உங்கள் புள்ளிகளையும் மேலும் பெறும் வழிகளையும் காணலாம்: இடங்களைச் சேர்த்தல், புதிர்களைத் தீர்த்தல்.') },
  { route: '/food-hub', selector: '[data-tour="account"]', placement: 'bottom',
    title: tr('Your account', 'ඔබේ ගිණුම', 'உங்கள் கணக்கு'),
    text: tr('Open Account Settings to edit your profile — and to apply to become a Seller. The admin reviews your request.',
      'ඔබේ පැතිකඩ සංස්කරණයට Account Settings විවෘත කරන්න — එහිදීම Seller කෙනෙක් වීමට අයදුම් කළ හැක. පරිපාලක ඔබේ ඉල්ලීම සමාලෝචනය කරයි.',
      'சுயவிவரத்தைத் திருத்த Account Settings ஐத் திறக்கவும் — அங்கேயே Seller ஆக விண்ணப்பிக்கலாம். நிர்வாகி உங்கள் கோரிக்கையை ஆய்வு செய்வார்.') },
  { route: '/food-hub', selector: '[data-tour="bot"]', placement: 'left',
    title: tr('Your friendly assistant 🤖', 'ඔබේ මිත්‍රශීලී සහායකයා 🤖', 'உங்கள் நட்பு உதவியாளர் 🤖'),
    text: tr('Stuck? Ask the assistant anything in English, Sinhala or Tamil. It is always here, top right.',
      'අපහසුද? සහායකයාගෙන් English, සිංහල හෝ தமிழ் වලින් ඕනෑම දෙයක් අසන්න. එය සැමවිටම මෙහි, ඉහළ දකුණේ සිටී.',
      'சிக்கலா? உதவியாளரிடம் English, சிங்களம் அல்லது தமிழில் எதையும் கேளுங்கள். அது எப்போதும் மேல் வலதுபுறத்தில் இருக்கும்.') },
  { route: '/home', selector: null, last: true,
    title: tr("You're all set! 🎉", 'ඔබ සූදානම්! 🎉', 'நீங்கள் தயார்! 🎉'),
    text: tr('Enjoy exploring Sri Lanka. You can replay this tour any time from the Tutorial page.',
      'ශ්‍රී ලංකාව ගවේෂණය කිරීම භුක්ති විඳින්න. මෙම ඉඟි චාරිකාව ඕනෑම වේලාවක නිබන්ධන පිටුවෙන් නැවත බලන්න.',
      'இலங்கையை ஆராய்ந்து மகிழுங்கள். இந்தச் சுற்றுப்பயணத்தைப் பயிற்சிப் பக்கத்தில் எப்போது வேண்டுமானாலும் மீண்டும் பார்க்கலாம்.') }
];

const UI = {
  next: tr('Next', 'ඊළඟ', 'அடுத்து'),
  back: tr('Back', 'ආපසු', 'பின்'),
  finish: tr('Finish', 'අවසන්', 'முடி'),
  skip: tr('Skip tour', 'මඟ හරින්න', 'தவிர்'),
  inviteTitle: tr('Welcome! Take a quick tour?', 'සාදරයෙන් පිළිගනිමු! කෙටි චාරිකාවක් බලමුද?', 'வரவேற்கிறோம்! சிறு சுற்றுப்பயணம் பார்க்கலாமா?'),
  inviteText: tr('We will show you where everything is, step by step, on the real pages. It takes about a minute.',
    'සියල්ල තියෙන තැන් සැබෑ පිටු වල පියවරෙන් පියවර පෙන්වන්නෙමු. විනාඩියක් පමණ ගත වේ.',
    'எல்லாம் எங்கே உள்ளது என்பதை உண்மையான பக்கங்களில் படிப்படியாகக் காட்டுவோம். ஒரு நிமிடம் ஆகும்.'),
  start: tr('Start the tour', 'චාරිකාව අරඹන්න', 'சுற்றுப்பயணத்தைத் தொடங்கு'),
  later: tr('Skip for now', 'දැනට මඟ හරින්න', 'இப்போது வேண்டாம்')
};

const findVisible = (selector) => {
  if (!selector) return null;
  const list = Array.from(document.querySelectorAll(selector));
  return list.find((el) => {
    const r = el.getBoundingClientRect();
    const cs = window.getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
  }) || null;
};

export default function GuidedTour() {
  const { L } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const [phase, setPhase] = useState('idle'); // idle | invite | tour
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [target, setTarget] = useState(null);   // {top,left,width,height} or null (centered)
  const [pop, setPop] = useState({ top: 0, left: 0, place: 'center', arrow: 0 });
  const popRef = useRef(null);

  const email = (localStorage.getItem('userEmail') || '').toLowerCase();
  const seenKey = `nearbyme_tutorial_seen_${email}`;
  const step = STEPS[index];

  const markSeen = useCallback(() => { if (email) localStorage.setItem(seenKey, 'true'); }, [email, seenKey]);
  const close = useCallback((goHome = false) => {
    markSeen(); setPhase('idle'); setTarget(null); setReady(false);
    if (goHome) navigate('/home');
  }, [markSeen, navigate]);

  // show automatically to a brand-new user (once per account)
  useEffect(() => {
    if (localStorage.getItem('token') && email && localStorage.getItem(seenKey) !== 'true') {
      const id = setTimeout(() => setPhase((p) => (p === 'idle' ? 'invite' : p)), 900);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [email, seenKey]);

  // can be restarted from anywhere
  useEffect(() => {
    const start = () => { setIndex(0); setReady(false); setPhase('tour'); };
    window.addEventListener(START_TOUR_EVENT, start);
    return () => window.removeEventListener(START_TOUR_EVENT, start);
  }, []);

  // go to the right page and wait for the element of the current step
  useEffect(() => {
    if (phase !== 'tour') return undefined;
    setReady(false); setTarget(null);
    if (location.pathname !== step.route) navigate(step.route);
    let tries = 0; let stopped = false;
    const poll = () => {
      if (stopped) return;
      if (window.location.pathname !== step.route) { tries += 1; if (tries < 60) { setTimeout(poll, 100); return; } }
      const el = findVisible(step.selector);
      if (el || !step.selector || tries >= 40) {
        if (el) el.scrollIntoView({ block: 'center', inline: 'nearest' });
        setTimeout(() => !stopped && setReady(true), el ? 350 : 0);
      } else { tries += 1; setTimeout(poll, 100); }
    };
    const t = setTimeout(poll, 150);
    return () => { stopped = true; clearTimeout(t); };
  }, [phase, index]); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the highlight glued to the element (handles scroll, resize, animations)
  useEffect(() => {
    if (phase !== 'tour' || !ready) return undefined;
    const update = () => {
      const el = findVisible(step.selector);
      const pad = 8;
      let t = null;
      if (el) {
        const r = el.getBoundingClientRect();
        t = { top: r.top - pad, left: r.left - pad, width: r.width + pad * 2, height: r.height + pad * 2 };
      }
      setTarget((prev) => (prev && t && prev.top === t.top && prev.left === t.left && prev.width === t.width && prev.height === t.height ? prev : t));

      const vw = window.innerWidth; const vh = window.innerHeight;
      const w = popRef.current?.offsetWidth || Math.min(352, vw - 24);
      const h = popRef.current?.offsetHeight || 190;
      let next;
      if (!t) {
        next = { top: Math.max(12, (vh - h) / 2), left: Math.max(12, (vw - w) / 2), place: 'center', arrow: 0 };
      } else {
        const gap = 16; const m = 12;
        const room = { bottom: vh - (t.top + t.height), top: t.top, right: vw - (t.left + t.width), left: t.left };
        const order = [step.placement, 'bottom', 'top', 'right', 'left'].filter(Boolean);
        const need = (p) => (p === 'bottom' || p === 'top' ? h + gap + m : w + gap + m);
        let place = order.find((p) => room[p] >= need(p)) || 'bottom';
        let top; let left;
        if (place === 'bottom') { top = t.top + t.height + gap; left = t.left + t.width / 2 - w / 2; }
        else if (place === 'top') { top = t.top - h - gap; left = t.left + t.width / 2 - w / 2; }
        else if (place === 'right') { left = t.left + t.width + gap; top = t.top + t.height / 2 - h / 2; }
        else { left = t.left - w - gap; top = t.top + t.height / 2 - h / 2; }
        left = Math.min(Math.max(m, left), vw - w - m);
        top = Math.min(Math.max(m, top), vh - h - m);
        const arrow = (place === 'bottom' || place === 'top')
          ? Math.min(Math.max(22, t.left + t.width / 2 - left), w - 22)
          : Math.min(Math.max(22, t.top + t.height / 2 - top), h - 22);
        next = { top, left, place, arrow };
      }
      setPop((prev) => (prev.top === next.top && prev.left === next.left && prev.place === next.place && prev.arrow === next.arrow ? prev : next));
    };
    update();
    const id = setInterval(update, 120);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => { clearInterval(id); window.removeEventListener('resize', update); window.removeEventListener('scroll', update, true); };
  }, [phase, ready, index]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = useCallback(() => {
    if (index >= STEPS.length - 1) { close(true); return; }
    setIndex(index + 1);
  }, [index, close]);
  const back = useCallback(() => { if (index > 0) setIndex(index - 1); }, [index]);

  useEffect(() => {
    if (phase === 'idle') return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') close(false);
      if (phase === 'tour' && e.key === 'ArrowRight') next();
      if (phase === 'tour' && e.key === 'ArrowLeft') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, next, back, close]);

  if (phase === 'idle') return null;

  if (phase === 'invite') {
    return (
      <div className="nb-tour-invite-wrap" role="dialog" aria-modal="true">
        <div className="nb-tour-invite">
          <div className="nb-tour-invite-icon"><FaMapSigns /></div>
          <h2>{L(UI.inviteTitle)}</h2>
          <p>{L(UI.inviteText)}</p>
          <div className="nb-tour-invite-actions">
            <button type="button" className="nb-tour-btn-ghost" onClick={() => close(false)}>{L(UI.later)}</button>
            <button type="button" className="nb-tour-btn" onClick={() => { setIndex(0); setReady(false); setPhase('tour'); }}>{L(UI.start)}</button>
          </div>
        </div>
      </div>
    );
  }

  const isLast = index === STEPS.length - 1;
  return (
    <div className="nb-tour-root" role="dialog" aria-modal="true">
      {/* click shield + spotlight */}
      <div className="nb-tour-shield" />
      {ready && target && (
        <div className="nb-tour-spot" style={{ top: target.top, left: target.left, width: target.width, height: target.height }} />
      )}
      {ready && !target && <div className="nb-tour-dim" />}

      {ready && (
        <div ref={popRef} className="nb-tour-pop" data-place={pop.place} style={{ top: pop.top, left: pop.left }}>
          {pop.place !== 'center' && (
            <span className="nb-tour-arrow" data-place={pop.place}
              style={(pop.place === 'top' || pop.place === 'bottom') ? { left: pop.arrow } : { top: pop.arrow }} />
          )}
          <button type="button" className="nb-tour-x" onClick={() => close(false)} aria-label={L(UI.skip)}><FaTimes /></button>
          <h3>{L(step.title)}</h3>
          <p>{L(step.text)}</p>
          <div className="nb-tour-foot">
            <div className="nb-tour-dots">
              {STEPS.map((_, i) => <span key={i} data-on={i <= index} />)}
            </div>
            <div className="nb-tour-actions">
              {!isLast && <button type="button" className="nb-tour-link" onClick={() => close(false)}>{L(UI.skip)}</button>}
              {index > 0 && <button type="button" className="nb-tour-link" onClick={back}>{L(UI.back)}</button>}
              <button type="button" className="nb-tour-btn" onClick={next}>{L(isLast ? UI.finish : UI.next)}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
