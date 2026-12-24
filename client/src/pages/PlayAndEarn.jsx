<<<<<<< HEAD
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
=======
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaGamepad, FaCoins, FaTrophy, FaStar, FaGift, FaMedal } from 'react-icons/fa';

const features = [
    { icon: <FaGamepad size={28} />, title: 'Play Games', desc: 'Participate in fun interactive quizzes and challenges about Sri Lankan travel, food, and culture.', color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
    { icon: <FaCoins size={28} />, title: 'Earn Points', desc: 'Collect reward points for every game you complete, review you leave, and place you add to the platform.', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    { icon: <FaTrophy size={28} />, title: 'Climb Leaderboard', desc: 'Compete with other users and rise through the ranks to claim your spot at the top of the leaderboard.', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
    { icon: <FaGift size={28} />, title: 'Redeem Rewards', desc: 'Exchange your hard-earned points for exciting vouchers, discounts, and exclusive Holiday.lk perks.', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
];

const PlayAndEarn = () => {
    const [mode, setMode] = useState(localStorage.getItem('mode') || 'dark');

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

    return (
        <div className={`min-h-screen pt-8 pb-16 px-4 md:px-8 max-w-5xl mx-auto font-sans transition-colors duration-300 ${isDark ? 'text-white bg-[#0b0f19]' : 'text-gray-950 bg-gray-50'}`}>

            {/* Hero */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-14"
            >
                <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold px-4 py-1.5 rounded-full mb-5">
                    <FaMedal /> COMING SOON
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-400 bg-clip-text text-transparent">
                    Play &amp; Earn
                </h1>
                <p className={`text-lg max-w-xl mx-auto leading-relaxed transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Get ready for an exciting new way to explore Sri Lanka — play games, earn reward points, and unlock exclusive perks.
                </p>
            </motion.div>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-14">
                {features.map((f, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`border ${f.border} rounded-2xl p-6 flex gap-4 items-start transition-all shadow-xl ${
                            isDark
                                ? 'bg-[#11131a] hover:border-gray-600 text-white'
                                : 'bg-white hover:border-gray-300 text-gray-900 border-gray-200'
                        }`}
                    >
                        <div className={`${f.bg} ${f.color} p-3 rounded-xl shrink-0`}>{f.icon}</div>
                        <div>
                            <h3 className={`text-base font-bold mb-1 transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>{f.title}</h3>
                            <p className={`text-sm leading-relaxed transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{f.desc}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Coming Soon Banner */}
            <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className={`border border-violet-500/30 rounded-2xl p-10 text-center shadow-2xl transition-colors duration-300 ${
                    isDark
                        ? 'bg-gradient-to-br from-violet-600/20 via-fuchsia-600/10 to-amber-600/10 text-white'
                        : 'bg-gradient-to-br from-violet-500/10 via-fuchsia-500/5 to-amber-500/5 text-gray-900'
                }`}
            >
                <div className="flex justify-center mb-4">
                    <FaStar className="text-amber-400 text-4xl animate-pulse" />
                </div>
                <h2 className={`text-2xl font-extrabold mb-3 transition-colors duration-300 ${isDark ? 'text-white' : 'text-gray-900'}`}>We're building something amazing!</h2>
                <p className={`max-w-md mx-auto mb-6 leading-relaxed transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    The Play &amp; Earn feature is currently in development. Stay tuned — the launch is just around the corner.
                </p>
                <div className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 transition text-white text-sm font-bold px-6 py-2.5 rounded-xl cursor-default shadow-lg shadow-violet-900/20">
                    <FaCoins /> Notify Me When Live
                </div>
            </motion.div>
        </div>
    );
};

export default PlayAndEarn;
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
