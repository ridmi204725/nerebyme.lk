import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaCoins, FaStar, FaPuzzlePiece } from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import useLang from '../utils/useLang';
import PlayEarnArena from '../components/PlayEarnArena';
import usePoints from '../hooks/usePoints';
import { CATEGORY_CONFIG, tr } from '../utils/categoryConfig';

// The 7 independent arenas (every category has its own puzzles and its own daily limit)
const ARENAS = ['food-hub', 'hotels', 'dayout', 'travel', 'movie-theater', 'functions', 'club'];

const TXT = {
  title: tr('Play & Earn', 'Play & Earn', 'Play & Earn'),
  sub: tr('Pick a category, solve its puzzles and earn +1 point for every correct answer. Each category has its own challenges!',
    'ප්‍රවර්ගයක් තෝරා එහි ප්‍රහේලිකා විසඳන්න; නිවැරදි පිළිතුරක් සඳහා ලකුණු +1 ක් උපයන්න. සෑම ප්‍රවර්ගයකටම තමන්ගේම අභියෝග ඇත!',
    'ஒரு பிரிவைத் தேர்ந்தெடுத்து அதன் புதிர்களைத் தீர்த்து ஒவ்வொரு சரியான விடைக்கும் +1 புள்ளி பெறுங்கள். ஒவ்வொரு பிரிவிற்கும் தனி சவால்கள்!'),
  play: tr('Play now', 'දැන් සෙල්ලම් කරන්න', 'இப்போது விளையாடு'),
  done: tr('Done for today', 'අද සම්පූර්ණයි', 'இன்றைக்கு முடிந்தது'),
  today: tr('today', 'අද', 'இன்று')
};

export default function PlayAndEarn() {
  const { L } = useLang();
  const { points } = usePoints();
  const [status, setStatus] = useState({});
  const [active, setActive] = useState(null);

  const loadStatus = () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    axios.get(`${API_BASE_URL}/api/puzzles/status`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setStatus(res.data?.data?.categories || {}))
      .catch(() => {});
  };
  useEffect(() => { loadStatus(); }, []);

  return (
    <div className="nb-page" style={{ '--nb-accent': 'var(--btn-color)' }}>
      <div className="max-w-5xl mx-auto px-4 pt-8 pb-24">
        <header className="flex flex-wrap items-start justify-between gap-5 mb-8">
          <div className="min-w-0 flex-1" style={{ minWidth: '16rem' }}>
            <div className="nb-pe-badge" style={{ display: 'inline-flex', gap: '.4rem', alignItems: 'center' }}><FaPuzzlePiece /> PUZZLES &amp; CHALLENGES</div>
            <h1 className="text-4xl md:text-5xl font-black mt-3 bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-400 bg-clip-text text-transparent">{L(TXT.title)}</h1>
            <p className="nb-muted mt-2 max-w-xl">{L(TXT.sub)}</p>
          </div>
          <div className="nb-points" style={{ maxWidth: '14rem' }}>
            <div className="nb-points-top">
              <div className="nb-points-badge"><FaCoins /></div>
              <div>
                <div className="nb-points-label">My points</div>
                <div className="nb-points-value">{points}<FaStar className="nb-points-star" /></div>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ARENAS.map((id) => {
            const cfg = CATEGORY_CONFIG[id];
            const st = status[id] || { solvedToday: 0, rewardCap: 3 };
            const finished = st.solvedToday >= st.rewardCap;
            return (
              <button key={id} type="button" className="nb-card nb-pe-card text-left p-5" style={{ '--nb-accent': cfg.accent }} onClick={() => setActive(id)}>
                <div className="nb-pe-card-emoji">{cfg.emoji}</div>
                <h3 className="text-lg font-extrabold mt-3">{L(cfg.title)}</h3>
                <div className="flex items-center gap-1 mt-2">
                  {Array.from({ length: st.rewardCap }).map((_, i) => <FaStar key={i} className={i < st.solvedToday ? 'nb-star' : 'nb-muted'} style={i < st.solvedToday ? undefined : { opacity: .3 }} />)}
                  <span className="nb-muted text-xs ml-1">{st.solvedToday}/{st.rewardCap} {L(TXT.today)}</span>
                </div>
                <span className="nb-btn nb-btn-play mt-4" style={{ width: '100%', opacity: finished ? .6 : 1 }}>
                  🎮 {L(finished ? TXT.done : TXT.play)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {active && <PlayEarnArena categoryId={active} onClose={() => { setActive(null); loadStatus(); }} />}
    </div>
  );
}
