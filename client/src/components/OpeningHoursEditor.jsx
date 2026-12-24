import React from 'react';
import useLang from '../utils/useLang';
import { DAY_KEYS, defaultDays } from '../utils/hours';
import { pick } from '../utils/categoryConfig';

const DAY_LABELS = {
  Mon: ['Mon', 'සඳුදා', 'திங்கள்'], Tue: ['Tue', 'අඟහරුවාදා', 'செவ்வாய்'], Wed: ['Wed', 'බදාදා', 'புதன்'],
  Thu: ['Thu', 'බ්‍රහස්පතින්දා', 'வியாழன்'], Fri: ['Fri', 'සිකුරාදා', 'வெள்ளி'], Sat: ['Sat', 'සෙනසුරාදා', 'சனி'], Sun: ['Sun', 'ඉරිදා', 'ஞாயிறு']
};
export const dayLabel = (day, language) => {
  const row = DAY_LABELS[day] || [day, day, day];
  return language === 'Sinhala' ? row[1] : language === 'Tamil' ? row[2] : row[0];
};

export default function OpeningHoursEditor({ value, onChange }) {
  const { ui, language } = useLang();
  const hours = value || { mode: 'daily', open: '09:00', close: '18:00', days: [] };
  const set = (patch) => onChange({ ...hours, ...patch });
  const setMode = (mode) => {
    const patch = { mode };
    if (mode === 'custom' && (!hours.days || hours.days.length === 0)) patch.days = defaultDays(hours.open || '09:00', hours.close || '18:00');
    set(patch);
  };
  const setDay = (i, patch) => set({ days: (hours.days || []).map((d, idx) => (idx === i ? { ...d, ...patch } : d)) });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {[['daily', ui.hoursDaily], ['custom', ui.hoursCustom], ['24h', ui.hours24]].map(([id, label]) => (
          <button key={id} type="button" className="nb-chip" data-active={hours.mode === id} onClick={() => setMode(id)}>{label}</button>
        ))}
      </div>

      {hours.mode === 'daily' && (
        <div className="grid grid-cols-2 gap-3 max-w-md">
          <div><label className="nb-label">{ui.openTime}</label><input type="time" className="nb-input" value={hours.open || ''} onChange={(e) => set({ open: e.target.value })} /></div>
          <div><label className="nb-label">{ui.closeTime}</label><input type="time" className="nb-input" value={hours.close || ''} onChange={(e) => set({ close: e.target.value })} /></div>
        </div>
      )}

      {hours.mode === 'custom' && (
        <div className="space-y-2">
          {(hours.days || defaultDays()).map((d, i) => (
            <div key={d.day} className="flex flex-wrap items-center gap-2">
              <span className="w-24 text-sm font-semibold">{dayLabel(d.day, language)}</span>
              <input type="time" className="nb-input" style={{ width: '8.5rem' }} disabled={d.closed} value={d.open || ''} onChange={(e) => setDay(i, { open: e.target.value })} />
              <span className="nb-muted">–</span>
              <input type="time" className="nb-input" style={{ width: '8.5rem' }} disabled={d.closed} value={d.close || ''} onChange={(e) => setDay(i, { close: e.target.value })} />
              <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                <input type="checkbox" className="nb-check" checked={Boolean(d.closed)} onChange={(e) => setDay(i, { closed: e.target.checked })} />
                {ui.closedDay}
              </label>
            </div>
          ))}
        </div>
      )}

      <input className="nb-input" placeholder={ui.hoursNote} value={hours.note || ''} onChange={(e) => set({ note: e.target.value })} />
      <p className="nb-muted text-xs">{pick({ en: 'Overnight hours are supported (e.g. 20:00 → 02:00).', si: 'රාත්‍රී වේලාවන් සඳහා ද සහාය ඇත (උදා: 20:00 → 02:00).', ta: 'இரவு நேரங்களும் ஆதரிக்கப்படும் (எ.கா: 20:00 → 02:00).' }, language)}</p>
    </div>
  );
}
