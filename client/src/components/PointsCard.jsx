import React from 'react';
import { FaCoins, FaPlusCircle, FaPuzzlePiece, FaStar } from 'react-icons/fa';
import useLang from '../utils/useLang';
import usePoints from '../hooks/usePoints';
import { tr } from '../utils/categoryConfig';

// Compact points widget shown on the right side of every category page.
// It only shows what matters to a user: how many points they have and how to earn more.
const WAYS = [
  { icon: <FaPlusCircle />, color: '#34d399', pts: '+1',
    text: tr('Add a place (after admin approval)', 'ස්ථානයක් එක් කරන්න (පරිපාලක අනුමත කළ පසු)', 'இடத்தைச் சேர்க்கவும் (நிர்வாகி அங்கீகரித்த பின்)') },
  { icon: <FaPuzzlePiece />, color: '#a78bfa', pts: '+1',
    text: tr('Solve a Play & Earn puzzle', 'Play & Earn ප්‍රහේලිකාවක් විසඳන්න', 'Play & Earn புதிரைத் தீர்க்கவும்') }
];

export default function PointsCard() {
  const { ui, L } = useLang();
  const { points } = usePoints();
  if (!localStorage.getItem('token')) return null;

  return (
    <div className="nb-points" data-tour="points">
      <div className="nb-points-top">
        <div className="nb-points-badge"><FaCoins /></div>
        <div className="min-w-0">
          <div className="nb-points-label">{ui.pointsTitle}</div>
          <div className="nb-points-value">{points}<FaStar className="nb-points-star" /></div>
        </div>
      </div>
      <div className="nb-points-how">{L(tr('How to earn points', 'ලකුණු උපයන හැටි', 'புள்ளிகள் பெறுவது எப்படி'))}</div>
      <ul className="nb-points-list">
        {WAYS.map((w, i) => (
          <li key={i}>
            <span className="nb-points-ico" style={{ color: w.color, background: `color-mix(in srgb, ${w.color} 16%, transparent)` }}>{w.icon}</span>
            <span className="nb-points-txt">{L(w.text)}</span>
            <b className="nb-points-pts">{w.pts}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
