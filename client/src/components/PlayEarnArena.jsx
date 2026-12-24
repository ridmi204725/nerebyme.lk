import React, { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { FaTimes, FaCoins, FaLightbulb, FaRedo, FaCheckCircle, FaStar, FaUndo } from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import useLang from '../utils/useLang';
import { CATEGORY_CONFIG, tr } from '../utils/categoryConfig';

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

const TXT = {
  title: tr('Play & Earn', 'Play & Earn', 'Play & Earn'),
  subtitle: tr('Solve the challenge correctly and earn +1 point.', 'අභියෝගය නිවැරදිව විසඳා ලකුණු +1 ක් උපයන්න.', 'சவாலைச் சரியாகத் தீர்த்து +1 புள்ளி பெறுங்கள்.'),
  today: tr('Earned today', 'අද උපයා ඇත', 'இன்று பெற்றவை'),
  answer: tr('Your answer', 'ඔබේ පිළිතුර', 'உங்கள் விடை'),
  submit: tr('Check answer', 'පිළිතුර පරීක්ෂා කරන්න', 'விடையைச் சரிபார்'),
  hint: tr('Show hint', 'ඉඟිය පෙන්වන්න', 'குறிப்பைக் காட்டு'),
  attempts: tr('attempts left', 'උත්සාහ ඉතිරියි', 'முயற்சிகள் மீதம்'),
  correct: tr('Correct! +1 point', 'නිවැරදියි! ලකුණු +1', 'சரி! +1 புள்ளி'),
  correctNoPts: tr('Correct! (daily point limit reached)', 'නිවැරදියි! (දෛනික ලකුණු සීමාව සම්පූර්ණයි)', 'சரி! (தினசரி புள்ளி வரம்பு முடிந்தது)'),
  wrong: tr('Not correct. Think again!', 'වැරදියි. නැවත සිතා බලන්න!', 'தவறு. மீண்டும் யோசியுங்கள்!'),
  failed: tr('No attempts left on this puzzle.', 'මෙම ප්‍රහේලිකාවට උත්සාහ ඉවරයි.', 'இந்தப் புதிருக்கு முயற்சிகள் இல்லை.'),
  next: tr('Next puzzle', 'ඊළඟ ප්‍රහේලිකාව', 'அடுத்த புதிர்'),
  newOne: tr('Try a new puzzle', 'අලුත් ප්‍රහේලිකාවක් උත්සාහ කරන්න', 'புதிய புதிரை முயற்சிக்கவும்'),
  loading: tr('Preparing your challenge…', 'ඔබේ අභියෝගය සකසමින්…', 'உங்கள் சவால் தயாராகிறது…'),
  close: tr('Close', 'වසන්න', 'மூடு'),
  ready: tr('I am ready — hide them', 'සූදානම් — සඟවන්න', 'தயார் — மறை'),
  memorise: tr('Memorise! Hiding in', 'මතක තබාගන්න! සැඟවීමට', 'நினைவில் வையுங்கள்! மறைய'),
  tapOrder: tr('Tap the symbols in the same order', 'සංකේත එකම අනුපිළිවෙලට ඔබන්න', 'குறியீடுகளை அதே வரிசையில் தட்டுங்கள்'),
  undo: tr('Undo', 'පසුබසින්න', 'செயல்தவிர்'),
  errorLoad: tr('Could not load the challenge. Please try again.', 'අභියෝගය පූරණය කළ නොහැකි විය. නැවත උත්සාහ කරන්න.', 'சவாலை ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.'),
  loginNeeded: tr('Please log in to play.', 'සෙල්ලම් කිරීමට ඇතුල් වන්න.', 'விளையாட உள்நுழையவும்.')
};

const setPoints = (points) => {
  if (points === undefined || points === null) return;
  const email = localStorage.getItem('userEmail');
  if (email) localStorage.setItem(`userPoints_${email}`, String(points));
  window.dispatchEvent(new Event('pointsUpdate'));
};

function MemoryGame({ payload, onSubmit, busy, L }) {
  const [phase, setPhase] = useState('show');
  const [left, setLeft] = useState(payload.showSeconds);
  const [picked, setPicked] = useState([]);

  useEffect(() => {
    if (phase !== 'show') return undefined;
    if (left <= 0) { setPhase('input'); return undefined; }
    const id = setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, left]);

  const full = picked.length === payload.sequence.length;
  return (
    <div className="text-center">
      {phase === 'show' ? (
        <>
          <p className="nb-muted text-sm mb-3">{L(TXT.memorise)} <b className="nb-accent">{left}</b>s</p>
          <div className="nb-pe-emojis">{payload.sequence.map((e, i) => <span key={i}>{e}</span>)}</div>
          <button type="button" className="nb-btn nb-btn-ghost mt-4" onClick={() => setPhase('input')}>{L(TXT.ready)}</button>
        </>
      ) : (
        <>
          <p className="nb-muted text-sm mb-3">{L(TXT.tapOrder)}</p>
          <div className="nb-pe-slots">
            {payload.sequence.map((_, i) => <span key={i} className="nb-pe-slot" data-filled={!!picked[i]}>{picked[i] || i + 1}</span>)}
          </div>
          <div className="nb-pe-emojis nb-pe-choices">
            {payload.choices.map((e) => (
              <button key={e} type="button" disabled={picked.includes(e) || full}
                onClick={() => setPicked((p) => [...p, e])}>{e}</button>
            ))}
          </div>
          <div className="flex justify-center gap-2 mt-4">
            <button type="button" className="nb-btn nb-btn-ghost" disabled={!picked.length} onClick={() => setPicked((p) => p.slice(0, -1))}><FaUndo /> {L(TXT.undo)}</button>
            <button type="button" className="nb-btn nb-btn-primary" disabled={!full || busy} onClick={() => onSubmit(picked.join(''))}>{L(TXT.submit)}</button>
          </div>
        </>
      )}
    </div>
  );
}

export default function PlayEarnArena({ categoryId, onClose }) {
  const { language, L } = useLang();
  const config = CATEGORY_CONFIG[categoryId] || {};
  const [puzzle, setPuzzle] = useState(null);
  const [state, setState] = useState('loading'); // loading | playing | correct | failed | capped | error | login
  const [message, setMessage] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(0);
  const [usage, setUsage] = useState({ solvedToday: 0, rewardCap: 3 });
  const [value, setValue] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [awarded, setAwarded] = useState(true);
  const [shake, setShake] = useState(false);
  const inputRef = useRef(null);

  const load = useCallback(async () => {
    if (!localStorage.getItem('token')) { setState('login'); return; }
    setState('loading'); setValue(''); setShowHint(false); setMessage('');
    try {
      const res = await axios.post(`${API_BASE_URL}/api/puzzles/new`, { category: categoryId }, { headers: authHeaders() });
      const d = res.data.data;
      setPuzzle(d); setAttemptsLeft(d.attemptsLeft); setUsage(d.usage); setState('playing');
    } catch (err) {
      const data = err.response?.data;
      if (err.response?.status === 429) { setUsage(data?.usage || usage); setMessage(data?.message || ''); setState('capped'); }
      else setState('error');
    }
  }, [categoryId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => { if (state === 'playing') inputRef.current?.focus(); }, [state, puzzle]);

  const submit = async (answer) => {
    const text = String(answer ?? value).trim();
    if (!text || busy || !puzzle) return;
    setBusy(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/puzzles/answer`, { id: puzzle.id, answer: text }, { headers: authHeaders() });
      const d = res.data;
      if (d.correct) {
        setAwarded(d.pointsAwarded > 0); setUsage(d.usage || usage); setPoints(d.points); setState('correct');
      } else {
        setAttemptsLeft(d.attemptsLeft); setValue('');
        setShake(true); setTimeout(() => setShake(false), 450);
        if (d.finished) setState('failed'); else setMessage(L(TXT.wrong));
      }
    } catch (err) {
      setState(err.response?.status === 410 ? 'failed' : 'error');
    } finally { setBusy(false); }
  };

  const p = puzzle?.payload;
  const capReached = usage.solvedToday >= usage.rewardCap;

  return (
    <div className="nb-modal-backdrop" onClick={onClose} style={{ '--nb-accent': config.accent }}>
      <div className="nb-modal nb-pe" style={{ maxWidth: '34rem' }} onClick={(e) => e.stopPropagation()}>
        <div className="nb-pe-head">
          <div>
            <div className="nb-pe-badge">🎮 {L(TXT.title)}</div>
            <h2 className="text-xl font-black mt-1">{config.emoji} {config.title ? L(config.title) : ''}</h2>
            <p className="nb-muted text-xs mt-0.5">{L(TXT.subtitle)}</p>
          </div>
          <button type="button" className="nb-pe-x" onClick={onClose} aria-label="close"><FaTimes /></button>
        </div>

        <div className="nb-pe-progress">
          <span className="nb-muted text-xs font-bold">{L(TXT.today)}</span>
          <span className="flex gap-1">
            {Array.from({ length: usage.rewardCap }).map((_, i) => <FaStar key={i} className={i < usage.solvedToday ? 'nb-star' : 'nb-muted'} style={i < usage.solvedToday ? undefined : { opacity: .3 }} />)}
          </span>
          <span className="text-xs font-extrabold">{usage.solvedToday}/{usage.rewardCap}</span>
        </div>

        <div className="nb-pe-body">
          {state === 'loading' && <p className="nb-muted text-center py-10">{L(TXT.loading)}</p>}
          {state === 'login' && <p className="text-center py-10 font-semibold">{L(TXT.loginNeeded)}</p>}
          {state === 'error' && (
            <div className="text-center py-8">
              <p className="mb-4">{L(TXT.errorLoad)}</p>
              <button type="button" className="nb-btn nb-btn-primary" onClick={load}><FaRedo /> {L(TXT.newOne)}</button>
            </div>
          )}
          {state === 'capped' && (
            <div className="text-center py-8">
              <div className="text-5xl mb-3">🏆</div>
              <p className="font-bold">{message}</p>
              <button type="button" className="nb-btn nb-btn-ghost mt-5" onClick={onClose}>{L(TXT.close)}</button>
            </div>
          )}

          {state === 'playing' && p && (
            <div className={shake ? 'nb-pe-shake' : ''}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-extrabold nb-accent">{L(p.title)}</h3>
                <span className="nb-chip nb-chip-static" style={{ fontSize: '.7rem' }}>{attemptsLeft} {L(TXT.attempts)}</span>
              </div>
              <p className="leading-relaxed mb-4">{L(p.question)}</p>

              {p.display && <div className="nb-pe-display">{p.display}</div>}
              {p.grid && (
                <div className="nb-pe-grid">
                  {p.grid.flat().map((v, i) => <span key={i} data-q={v === '?'}>{v}</span>)}
                </div>
              )}

              {p.input === 'memory' ? (
                <MemoryGame payload={p} busy={busy} onSubmit={submit} L={L} />
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-4 flex gap-2">
                  <input ref={inputRef} className="nb-input" style={{ textTransform: p.input === 'text' ? 'uppercase' : 'none' }}
                    inputMode={p.input === 'number' ? 'numeric' : 'text'} autoComplete="off" maxLength={40}
                    placeholder={L(TXT.answer)} value={value} onChange={(e) => setValue(e.target.value)} />
                  <button type="submit" className="nb-btn nb-btn-primary" disabled={busy || !value.trim()}>{L(TXT.submit)}</button>
                </form>
              )}

              {message && <p className="mt-3 text-sm font-semibold" style={{ color: '#f87171' }}>{message}</p>}
              <div className="mt-4">
                {showHint
                  ? <p className="nb-muted text-xs flex gap-2 items-start"><FaLightbulb className="nb-star mt-0.5" /> {L(p.hint)}</p>
                  : <button type="button" className="nb-chip" onClick={() => setShowHint(true)}><FaLightbulb /> {L(TXT.hint)}</button>}
              </div>
            </div>
          )}

          {state === 'correct' && (
            <div className="text-center py-6">
              <div className="nb-pe-win"><FaCheckCircle /></div>
              <p className="text-xl font-black mt-3 flex items-center justify-center gap-2">{awarded && <FaCoins className="nb-star" />} {L(awarded ? TXT.correct : TXT.correctNoPts)}</p>
              <div className="flex justify-center gap-2 mt-6">
                {!capReached && <button type="button" className="nb-btn nb-btn-primary" onClick={load}>{L(TXT.next)}</button>}
                <button type="button" className="nb-btn nb-btn-ghost" onClick={onClose}>{L(TXT.close)}</button>
              </div>
            </div>
          )}

          {state === 'failed' && (
            <div className="text-center py-8">
              <div className="text-5xl mb-3">😅</div>
              <p className="font-bold">{L(TXT.failed)}</p>
              <button type="button" className="nb-btn nb-btn-primary mt-5" onClick={load}><FaRedo /> {L(TXT.newOne)}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
