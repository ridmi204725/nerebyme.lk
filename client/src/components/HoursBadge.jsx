import React from 'react';
import { FaClock } from 'react-icons/fa';
import useLang from '../utils/useLang';
import { getOpenStatus, fmtTime } from '../utils/hours';

export default function HoursBadge({ hours, compact = false }) {
  const { ui } = useLang();
  const s = getOpenStatus(hours);
  if (s.state === 'unknown') return null;
  const open = s.state === 'open' || s.state === '24h';
  let text = open ? ui.openNow : ui.closedNow;
  if (s.state === '24h') text = ui.open24h;
  else if (!compact && s.state === 'open' && s.closesAt) text += ` · ${ui.closesAt} ${fmtTime(s.closesAt)}`;
  else if (!compact && s.state === 'closed' && s.opensAt) text += ` · ${ui.opensAt} ${fmtTime(s.opensAt)}`;
  return <span className={`nb-badge ${open ? 'nb-open' : 'nb-closed'}`}><FaClock /> {text}</span>;
}
