// Opening-hours helpers. All calculations use Sri Lanka time (Asia/Colombo).
export const DAY_KEYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const defaultDays = (open = '09:00', close = '18:00') =>
  DAY_KEYS.map((day) => ({ day, closed: false, open, close }));

const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

export const fmtTime = (hhmm) => {
  const mins = toMin(hhmm);
  if (mins === null) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};

const colomboNow = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Colombo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const wk = get('weekday');
  return { dayIndex: DAY_KEYS.indexOf(wk), minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')) };
};

const slotFor = (hours, dayIndex) => {
  if (!hours) return null;
  if (hours.mode === 'custom' && Array.isArray(hours.days) && hours.days.length) {
    const d = hours.days.find((x) => x.day === DAY_KEYS[dayIndex]);
    return d && !d.closed && d.open && d.close ? { open: d.open, close: d.close } : null;
  }
  return hours.open && hours.close ? { open: hours.open, close: hours.close } : null;
};

export const hasHours = (hours) => Boolean(hours && (hours.mode === '24h' || hours.open || (hours.days || []).some((d) => d.open)));

// -> { state: 'open' | 'closed' | 'unknown' | '24h', opensAt?, closesAt? }
export const getOpenStatus = (hours, date = new Date()) => {
  if (!hasHours(hours)) return { state: 'unknown' };
  if (hours.mode === '24h') return { state: '24h' };
  const { dayIndex, minutes } = colomboNow(date);
  const today = slotFor(hours, dayIndex);
  const yesterday = slotFor(hours, (dayIndex + 6) % 7);

  // overnight slot of yesterday still running (e.g. 20:00 -> 02:00)
  if (yesterday) {
    const o = toMin(yesterday.open); const c = toMin(yesterday.close);
    if (c <= o && minutes < c) return { state: 'open', closesAt: yesterday.close };
  }
  if (today) {
    const o = toMin(today.open); const c = toMin(today.close);
    const overnight = c <= o;
    if ((!overnight && minutes >= o && minutes < c) || (overnight && minutes >= o)) return { state: 'open', closesAt: today.close };
    if (minutes < o) return { state: 'closed', opensAt: today.open };
  }
  for (let i = 1; i <= 7; i += 1) {
    const next = slotFor(hours, (dayIndex + i) % 7);
    if (next) return { state: 'closed', opensAt: next.open };
  }
  return { state: 'closed' };
};

export const summarizeHours = (hours) => {
  if (!hasHours(hours)) return '';
  if (hours.mode === '24h') return '24h';
  if (hours.mode === 'custom') return '';
  return `${fmtTime(hours.open)} – ${fmtTime(hours.close)}`;
};
