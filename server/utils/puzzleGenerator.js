// server/utils/puzzleGenerator.js
// Generates a fresh, hard-to-guess puzzle for every request. Every category has its own
// theme (words, emojis, items) and its own mix of puzzle types, so the 7 Play & Earn
// arenas are independent. All texts are available in English / Sinhala / Tamil.
import crypto from 'crypto';

const rnd = (min, max) => crypto.randomInt(min, max + 1);
const pickOne = (arr) => arr[rnd(0, arr.length - 1)];
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const T = (en, si, ta) => ({ en, si, ta });

// ── Category themes ──────────────────────────────────────────────────────────
export const THEMES = {
  'food-hub': {
    words: ['KOTTU', 'HOPPERS', 'CURRY', 'PIZZA', 'BIRYANI', 'NOODLES', 'SAMBOL', 'LAMPRAIS', 'PARIPPU', 'WADAI'],
    emojis: ['🍛', '🍕', '🍔', '🍜', '🥘', '🍤', '🥗', '🍰', '☕', '🍹', '🥟', '🍗'],
    item: T('rice packets', 'බත් පැකට්', 'சோற்றுப் பொட்டலங்கள்'),
    item1: T('a rice packet', 'බත් පැකට් එකක්', 'ஒரு சோற்றுப் பொட்டலம்'),
    place: T('a restaurant', 'අවන්හලක්', 'ஓர் உணவகம்')
  },
  hotels: {
    words: ['RESORT', 'BOUTIQUE', 'SUITE', 'VILLA', 'LODGE', 'BALCONY', 'LOBBY', 'CHECKIN', 'HOSTEL', 'BUNGALOW'],
    emojis: ['🏨', '🛏️', '🏊', '🌴', '🔑', '🛎️', '🌅', '🧳', '🍳', '🏖️', '🚿', '🪟'],
    item: T('room nights', 'කාමර රාත්‍රී', 'அறை இரவுகள்'),
    item1: T('a room night', 'කාමර රාත්‍රියක්', 'ஓர் அறை இரவு'),
    place: T('a hotel', 'හෝටලයක්', 'ஒரு ஹோட்டல்')
  },
  dayout: {
    words: ['PICNIC', 'ZIPLINE', 'WATERPARK', 'SAFARI', 'KAYAK', 'CAMPING', 'SUNSET', 'LAGOON', 'TRAMPOLINE', 'BOATING'],
    emojis: ['🎡', '🎢', '🏞️', '⛺', '🚣', '🐘', '🌊', '🏄', '🎈', '🧺', '🪁', '🌳'],
    item: T('entry passes', 'ප්‍රවේශ පත්', 'நுழைவுச் சீட்டுகள்'),
    item1: T('an entry pass', 'ප්‍රවේශ පතක්', 'ஒரு நுழைவுச் சீட்டு'),
    place: T('a park', 'උද්‍යානයක්', 'ஒரு பூங்கா')
  },
  travel: {
    words: ['SIGIRIYA', 'ELLA', 'GALLE', 'KANDY', 'YALA', 'MIRISSA', 'TRINCOMALEE', 'NUWARAELIYA', 'ANURADHAPURA', 'DAMBULLA'],
    emojis: ['✈️', '🚆', '🗺️', '🧭', '🏯', '🐆', '🏔️', '🚌', '⛵', '📸', '🎒', '🛕'],
    item: T('tour seats', 'චාරිකා ආසන', 'சுற்றுலா இருக்கைகள்'),
    item1: T('a tour seat', 'චාරිකා ආසනයක්', 'ஒரு சுற்றுலா இருக்கை'),
    place: T('a tour', 'චාරිකාවක්', 'ஒரு சுற்றுலா')
  },
  'movie-theater': {
    words: ['POPCORN', 'CINEMA', 'DOLBY', 'TRAILER', 'DIRECTOR', 'BLOCKBUSTER', 'SCREENPLAY', 'PREMIERE', 'SEQUEL', 'MATINEE'],
    emojis: ['🎬', '🍿', '🎞️', '🎥', '🎭', '⭐', '🎟️', '📽️', '🕶️', '🥤', '🎦', '🎼'],
    item: T('movie tickets', 'සිනමා ටිකට්', 'திரைப்பட டிக்கெட்டுகள்'),
    item1: T('a movie ticket', 'සිනමා ටිකට් එකක්', 'ஒரு திரைப்பட டிக்கெட்'),
    place: T('a cinema', 'සිනමාහලක්', 'ஒரு திரையரங்கு')
  },
  functions: {
    words: ['WEDDING', 'BANQUET', 'CATERING', 'BRIDAL', 'RECEPTION', 'BIRTHDAY', 'DECORATION', 'CEREMONY', 'ANNIVERSARY', 'CONFERENCE'],
    emojis: ['💍', '🎂', '🎉', '🥂', '💐', '🎤', '🪩', '🎊', '👰', '🤵', '🍽️', '🎁'],
    item: T('banquet plates', 'භෝජන පිඟන්', 'விருந்துத் தட்டுகள்'),
    item1: T('a banquet plate', 'භෝජන පිඟානක්', 'ஒரு விருந்துத் தட்டு'),
    place: T('a hall', 'ශාලාවක්', 'ஒரு மண்டபம்')
  },
  club: {
    words: ['NIGHTLIFE', 'DJ', 'DANCEFLOOR', 'LOUNGE', 'CONCERT', 'KARAOKE', 'BEATS', 'SPOTLIGHT', 'ENCORE', 'CABARET'],
    emojis: ['🎧', '🪩', '🎵', '🎸', '🥁', '🎹', '🕺', '💃', '🎤', '🔊', '🌃', '🎷'],
    item: T('entry tickets', 'ප්‍රවේශ ටිකට්', 'நுழைவுச் சீட்டுகள்'),
    item1: T('an entry ticket', 'ප්‍රවේශ ටිකට් එකක්', 'ஒரு நுழைவுச் சீட்டு'),
    place: T('a club', 'ක්ලබ් එකක්', 'ஒரு கிளப்')
  }
};
export const PUZZLE_CATEGORIES = Object.keys(THEMES);

// Each arena favours different puzzle types (weights) -> they really feel independent.
const TYPE_WEIGHTS = {
  'food-hub': { bill: 3, sequence: 2, cipher: 1, magic: 1, memory: 2 },
  hotels: { bill: 3, magic: 2, sequence: 2, cipher: 1, memory: 1 },
  dayout: { memory: 3, sequence: 2, bill: 2, cipher: 1, magic: 1 },
  travel: { cipher: 3, sequence: 2, magic: 2, bill: 1, memory: 1 },
  'movie-theater': { cipher: 2, memory: 3, sequence: 2, bill: 1, magic: 1 },
  functions: { bill: 3, magic: 2, sequence: 2, memory: 1, cipher: 1 },
  club: { memory: 3, cipher: 2, sequence: 2, magic: 1, bill: 1 }
};

const weightedType = (category) => {
  const w = TYPE_WEIGHTS[category] || {};
  const bag = Object.entries(w).flatMap(([type, n]) => Array(n).fill(type));
  return pickOne(bag);
};

// ── Puzzle makers ────────────────────────────────────────────────────────────
// 1. Number sequence: harder families (interleaved, growing differences, x*a+b, squares...)
const makeSequence = () => {
  const kind = pickOne(['interleaved', 'growing', 'affine', 'squares', 'fib']);
  let seq = []; let answer;
  if (kind === 'interleaved') {
    const a0 = rnd(2, 15); const da = rnd(2, 6); const b0 = rnd(30, 60); const db = rnd(3, 9);
    for (let i = 0; i < 4; i += 1) { seq.push(a0 + da * i); seq.push(b0 - db * i); }
    seq = seq.slice(0, 7);
    // order: A0,B0,A1,B1,A2,B2,A3 -> the next term is B3
    answer = b0 - db * 3;
  } else if (kind === 'growing') {
    let v = rnd(1, 9); let d = rnd(1, 4); const inc = rnd(2, 4);
    for (let i = 0; i < 6; i += 1) { seq.push(v); v += d; d += inc; }
    answer = v;
  } else if (kind === 'affine') {
    let v = rnd(1, 5); const m = rnd(2, 3); const c = rnd(1, 5);
    for (let i = 0; i < 6; i += 1) { seq.push(v); v = v * m + c; }
    answer = v;
  } else if (kind === 'squares') {
    const off = rnd(1, 9); const start = rnd(2, 5);
    for (let i = 0; i < 6; i += 1) seq.push((start + i) ** 2 + off);
    answer = (start + 6) ** 2 + off;
  } else {
    let x = rnd(1, 4); let y = rnd(2, 6);
    for (let i = 0; i < 7; i += 1) { seq.push(x); const z = x + y; x = y; y = z; }
    answer = x;
  }
  return {
    type: 'sequence',
    answer: String(answer),
    payload: {
      input: 'number',
      title: T('Number sequence', 'සංඛ්‍යා රටාව', 'எண் தொடர்'),
      question: T('Find the next number in the sequence:', 'රටාවේ ඊළඟ සංඛ්‍යාව සොයන්න:', 'தொடரில் அடுத்த எண்ணைக் கண்டுபிடிக்கவும்:'),
      display: `${seq.join(',  ')},  ?`,
      hint: T('Look at the differences, or at every second number.', 'වෙනස්කම් හෝ එකක් ඇරි සංඛ්‍යා දෙස බලන්න.', 'வேறுபாடுகளை அல்லது ஒவ்வொரு இரண்டாவது எண்ணையும் பாருங்கள்.')
    }
  };
};

// 2. Caesar cipher: decode a themed word
const caesar = (word, shift) => word.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + shift + 26) % 26) + 65));
const makeCipher = (category) => {
  const word = pickOne(THEMES[category].words);
  const shift = rnd(2, 9);
  const forward = Math.random() < 0.5;
  const encoded = caesar(word, forward ? shift : -shift);
  return {
    type: 'cipher',
    answer: word,
    payload: {
      input: 'text',
      title: T('Secret code', 'රහස් කේතය', 'ரகசியக் குறியீடு'),
      question: forward
        ? T(`Every letter was moved ${shift} places FORWARD in the alphabet (A→${caesar('A', shift)}). Decode the word:`,
            `හැම අකුරක්ම ඉංග්‍රීසි හෝඩියේ ${shift} ඉදිරියට ගෙන ඇත (A→${caesar('A', shift)}). වචනය විකේතනය කරන්න:`,
            `ஒவ்வோர் எழுத்தும் அகரவரிசையில் ${shift} இடங்கள் முன்னோக்கி நகர்த்தப்பட்டுள்ளது (A→${caesar('A', shift)}). சொல்லை மறைவிலக்கு செய்யுங்கள்:`)
        : T(`Every letter was moved ${shift} places BACKWARD in the alphabet (A→${caesar('A', -shift)}). Decode the word:`,
            `හැම අකුරක්ම ඉංග්‍රීසි හෝඩියේ ${shift} පිටුපසට ගෙන ඇත (A→${caesar('A', -shift)}). වචනය විකේතනය කරන්න:`,
            `ஒவ்வோர் எழுத்தும் அகரவரிசையில் ${shift} இடங்கள் பின்னோக்கி நகர்த்தப்பட்டுள்ளது (A→${caesar('A', -shift)}). சொல்லை மறைவிலக்கு செய்யுங்கள்:`),
      display: encoded,
      hint: T('The answer is an English word (letters only).', 'පිළිතුර ඉංග්‍රීසි වචනයකි (අකුරු පමණි).', 'விடை ஓர் ஆங்கிலச் சொல் (எழுத்துகள் மட்டும்).')
    }
  };
};

// 3. Bill / budget word problem (multi-step arithmetic)
const makeBill = (category) => {
  const th = THEMES[category];
  const variant = rnd(0, 2);
  let answer; let q;
  if (variant === 0) {
    const price = rnd(5, 24) * 100; const n = rnd(3, 9); const disc = pickOne([10, 20, 25]);
    const total = price * n; const off = (total * disc) / 100;
    answer = total - off;
    q = T(`${th.item1.en} costs Rs. ${price}. You buy ${n} ${th.item.en} and get a ${disc}% discount on the total. How many rupees do you pay?`,
          `${th.item1.si} රු. ${price} යි. ඔබ ${th.item.si} ${n} ක් මිලදී ගෙන මුළු මුදලින් ${disc}% වට්ටමක් ලබයි. ඔබ ගෙවන්නේ රුපියල් කීයද?`,
          `${th.item1.ta} ரூ. ${price}. நீங்கள் ${n} ${th.item.ta} வாங்கி மொத்தத் தொகையில் ${disc}% தள்ளுபடி பெறுகிறீர்கள். எத்தனை ரூபாய் செலுத்த வேண்டும்?`);
  } else if (variant === 1) {
    const friends = rnd(3, 7); const price = rnd(10, 40) * 100; const n = friends * rnd(1, 2);
    const service = pickOne([10, 15, 20]);
    const sub = price * n; const total = sub + (sub * service) / 100;
    answer = total / friends;
    q = T(`${friends} friends visit ${th.place.en} and buy ${n} ${th.item.en} at Rs. ${price} each. A ${service}% service charge is added to the bill, then the bill is shared equally. How many rupees does each friend pay?`,
          `මිතුරන් ${friends} දෙනෙක් ${th.place.si} වෙත ගොස් ${th.item.si} ${n} ක් එකක් රු. ${price} බැගින් මිලදී ගනී. බිලට ${service}% සේවා ගාස්තුවක් එකතු කර, බිල සමානව බෙදා ගනී. එක් මිතුරෙකු ගෙවන්නේ රුපියල් කීයද?`,
          `${friends} நண்பர்கள் ${th.place.ta} சென்று ${th.item.ta} ${n} ஐ ஒவ்வொன்றும் ரூ. ${price} வீதம் வாங்குகிறார்கள். பில்லுடன் ${service}% சேவைக் கட்டணம் சேர்க்கப்பட்டு, சமமாகப் பகிரப்படுகிறது. ஒவ்வொரு நண்பரும் எத்தனை ரூபாய் செலுத்த வேண்டும்?`);
  } else {
    const price = rnd(8, 25) * 100; const n = rnd(2, 5); const extra = rnd(1, 3) * 100;
    const spent = price * n;
    const budget = Math.ceil((spent + extra + 200) / 500) * 500;
    answer = budget - spent - extra;
    q = T(`You have Rs. ${budget}. You buy ${n} ${th.item.en} at Rs. ${price} each and then pay Rs. ${extra} for transport. How many rupees are left?`,
          `ඔබ ළඟ රු. ${budget} ක් ඇත. ${th.item.si} ${n} ක් එකක් රු. ${price} බැගින් ගෙන, පසුව ප්‍රවාහනයට රු. ${extra} ක් ගෙවයි. ඉතිරි වන්නේ රුපියල් කීයද?`,
          `உங்களிடம் ரூ. ${budget} உள்ளது. ${th.item.ta} ${n} ஐ ஒவ்வொன்றும் ரூ. ${price} வீதம் வாங்கி, பின்னர் போக்குவரத்துக்கு ரூ. ${extra} செலுத்துகிறீர்கள். எத்தனை ரூபாய் மீதமுள்ளது?`);
  }
  return {
    type: 'bill',
    answer: String(Math.round(answer)),
    payload: {
      input: 'number',
      title: T('Money puzzle', 'මුදල් ප්‍රහේලිකාව', 'பணப் புதிர்'),
      question: q,
      display: '',
      hint: T('Answer with a whole number (no Rs. sign).', 'පිළිතුර පූර්ණ සංඛ්‍යාවකින් දෙන්න (රු. ලකුණ නැතිව).', 'விடையை முழு எண்ணாக எழுதுங்கள் (ரூ. குறி வேண்டாம்).')
    }
  };
};

// 4. Magic square with a missing cell (3x3, every row / column / diagonal has the same sum)
const makeMagic = () => {
  const base = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
  const k = rnd(1, 6); const add = rnd(0, 12);
  let grid = base.map((r) => r.map((v) => v * k + add));
  if (Math.random() < 0.5) grid = grid.map((r) => r.slice().reverse());
  if (Math.random() < 0.5) grid = grid.slice().reverse();
  const hide = [rnd(0, 2), rnd(0, 2)];
  const answer = grid[hide[0]][hide[1]];
  const cells = grid.map((r, i) => r.map((v, j) => ((i === hide[0] && j === hide[1]) ? '?' : v)));
  return {
    type: 'magic',
    answer: String(answer),
    payload: {
      input: 'number',
      title: T('Magic square', 'මැජික් චතුරශ්‍රය', 'மாயச் சதுரம்'),
      question: T('In this magic square every row, column and both diagonals add up to the same number. What is the missing number (?)',
                  'මෙම මැජික් චතුරශ්‍රයේ සෑම පේළියක්ම, තීරුවක්ම සහ විකර්ණ දෙකම එකම එකතුවක් දෙයි. අඩු සංඛ්‍යාව (?) කුමක්ද?',
                  'இந்த மாயச் சதுரத்தில் ஒவ்வொரு வரிசை, நெடுவரிசை மற்றும் இரு மூலைவிட்டங்களின் கூட்டுத்தொகையும் ஒன்றே. விடுபட்ட எண் (?) என்ன?'),
      grid: cells,
      hint: T('Find a complete row first to learn the magic sum.', 'මුලින්ම සම්පූර්ණ පේළියක් සොයා මැජික් එකතුව දැනගන්න.', 'முதலில் முழுமையான வரிசையைக் கண்டு மாயக் கூட்டுத்தொகையை அறியுங்கள்.')
    }
  };
};

// 5. Memory challenge: remember the order of emojis
const makeMemory = (category) => {
  const th = THEMES[category];
  const len = rnd(6, 8);
  const seq = shuffle(th.emojis).slice(0, len);
  return {
    type: 'memory',
    answer: seq.join(''),
    payload: {
      input: 'memory',
      title: T('Memory challenge', 'මතක අභියෝගය', 'நினைவாற்றல் சவால்'),
      question: T('Remember the order of these symbols. They will disappear — then tap them in the SAME order.',
                  'මෙම සංකේත වල අනුපිළිවෙල මතක තබාගන්න. ඒවා අතුරුදහන් වේ — ඉන්පසු ඒවා එකම අනුපිළිවෙලින් ඔබන්න.',
                  'இந்தக் குறியீடுகளின் வரிசையை நினைவில் வைத்துக்கொள்ளுங்கள். அவை மறைந்துவிடும் — பின்னர் அதே வரிசையில் தட்டுங்கள்.'),
      sequence: seq,
      choices: shuffle(seq),
      showSeconds: Math.max(4, Math.round(len * 0.8)),
      hint: T('You can try again if you make a mistake (limited attempts).', 'වැරදුනොත් නැවත උත්සාහ කළ හැක (සීමිත වාර ගණනක්).', 'தவறினால் மீண்டும் முயற்சிக்கலாம் (வரையறுக்கப்பட்ட முறைகள்).')
    }
  };
};

export const generatePuzzle = (category) => {
  const type = weightedType(category);
  switch (type) {
    case 'sequence': return makeSequence();
    case 'cipher': return makeCipher(category);
    case 'bill': return makeBill(category);
    case 'magic': return makeMagic();
    default: return makeMemory(category);
  }
};

export const normalizeAnswer = (type, value) => {
  const v = String(value ?? '').trim();
  if (type === 'cipher') return v.toUpperCase().replace(/[^A-Z]/g, '');
  if (type === 'memory') return v.replace(/\s+/g, '');
  const n = Number(v.replace(/,/g, '').replace(/^rs\.?\s*/i, ''));
  return Number.isFinite(n) ? String(Math.round(n)) : '';
};
