import React from 'react';
import {
  FaSnowflake, FaParking, FaVolumeUp, FaUtensils, FaCouch, FaWheelchair, FaCalendarCheck, FaWifi,
  FaSwimmingPool, FaSpa, FaDumbbell, FaUmbrellaBeach, FaShuttleVan, FaShower, FaTv, FaBlender,
  FaChild, FaPaw, FaHeart, FaUndoAlt, FaMicrophoneAlt, FaRing, FaMagic, FaBolt, FaLeaf,
  FaCheckCircle, FaShoppingBag, FaMotorcycle, FaCar, FaTree, FaCoffee, FaMoon, FaShip,
  FaCampground, FaHorse, FaUsers, FaUserFriends, FaFish, FaIceCream, FaPizzaSlice,
  FaGlassMartiniAlt, FaTicketAlt, FaExternalLinkAlt, FaBed, FaWater,
  FaSun, FaConciergeBell, FaCrown, FaLayerGroup, FaChair
} from 'react-icons/fa';

// ─────────────────────────────────────────────────────────────────────────────
// Every facility gets its own icon + colour. Matching is done on the stored
// (English) value, so it works in Sinhala / Tamil too. First match wins, so the
// more specific keywords come first.
// ─────────────────────────────────────────────────────────────────────────────
const RULES = [
  [/air\s*condition|a\/c|\bac\b/, FaSnowflake, '#38bdf8'],
  [/parking|vehicle/, FaParking, '#60a5fa'],
  [/dolby|sound|audio|speaker/, FaVolumeUp, '#a78bfa'],
  [/food\s*court|restaurant|dining|catering|meals?\b/, FaUtensils, '#fb923c'],
  [/breakfast/, FaCoffee, '#f59e0b'],
  [/outdoor/, FaTree, '#4ade80'],
  [/balcony/, FaLayerGroup, '#a78bfa'],
  [/\bbox\b/, FaCrown, '#fbbf24'],
  [/vip|premium/, FaCrown, '#f59e0b'],
  [/odeon|stalls/, FaChair, '#60a5fa'],
  [/recliner|seat/, FaCouch, '#f472b6'],
  [/wheelchair|accessib/, FaWheelchair, '#34d399'],
  [/online\s*booking|booking|reservation/, FaCalendarCheck, '#2dd4bf'],
  [/wi-?fi|internet/, FaWifi, '#818cf8'],
  [/swimming|pool/, FaSwimmingPool, '#22d3ee'],
  [/\bspa\b/, FaSpa, '#e879f9'],
  [/gym|fitness/, FaDumbbell, '#f87171'],
  [/beach/, FaUmbrellaBeach, '#fbbf24'],
  [/airport|pick-?up|shuttle/, FaShuttleVan, '#60a5fa'],
  [/hot\s*water|shower|bathroom/, FaShower, '#38bdf8'],
  [/\btv\b|television/, FaTv, '#94a3b8'],
  [/kitchen/, FaBlender, '#fb923c'],
  [/kids|child|family|families/, FaChild, '#facc15'],
  [/pets?\b/, FaPaw, '#d97706'],
  [/couple|romantic/, FaHeart, '#f43f5e'],
  [/cancel/, FaUndoAlt, '#4ade80'],
  [/stage|mic/, FaMicrophoneAlt, '#c084fc'],
  [/bridal/, FaRing, '#f9a8d4'],
  [/decor/, FaMagic, '#f0abfc'],
  [/generator|power|electric/, FaBolt, '#fde047'],
  [/halal|vegetarian|vegan|gluten|healthy/, FaLeaf, '#4ade80'],
  [/takeaway|take-?out/, FaShoppingBag, '#fb923c'],
  [/delivery/, FaMotorcycle, '#f97316'],
  [/drive/, FaCar, '#60a5fa'],
  [/dine-?in/, FaUtensils, '#fb923c'],
  [/lunch|dinner/, FaUtensils, '#fb923c'],
  [/late\s*night/, FaMoon, '#818cf8'],
  [/boat/, FaShip, '#38bdf8'],
  [/camp/, FaCampground, '#4ade80'],
  [/horse/, FaHorse, '#d97706'],
  [/kayak|water|zipline/, FaWater, '#22d3ee'],
  [/atv|bike|rides?\b/, FaMotorcycle, '#f97316'],
  [/picnic/, FaTree, '#4ade80'],
  [/friends/, FaUserFriends, '#38bdf8'],
  [/groups?\b/, FaUsers, '#a78bfa'],
  [/seafood|fish/, FaFish, '#38bdf8'],
  [/dessert|ice/, FaIceCream, '#f472b6'],
  [/pizza|burger|fast/, FaPizzaSlice, '#f97316'],
  [/beverage|drink|bar\b/, FaGlassMartiniAlt, '#fb7185'],
  [/room|bed/, FaBed, '#a78bfa'],
  [/sri lankan|indian|chinese|kottu|short eats|cuisine/, FaUtensils, '#fb923c'],
  [/sun|day/, FaSun, '#fbbf24'],
  [/service|concierge/, FaConciergeBell, '#fbbf24']
];

export const facilityMeta = (value) => {
  const key = String(value || '').toLowerCase();
  for (const [re, Icon, color] of RULES) {
    if (re.test(key)) return { Icon, color };
  }
  return { Icon: FaCheckCircle, color: '#34d399' };
};

/**
 * items: [{ value: 'Air conditioning', label: 'වායු සමීකරණය' }]
 * Renders each facility as an icon tile.
 */
export function FacilityList({ items = [] }) {
  if (!items.length) return null;
  return (
    <div className="nb-fac-grid">
      {items.map((it) => {
        const { Icon, color } = facilityMeta(it.value);
        return (
          <div key={it.value} className="nb-fac-item" style={{ '--fac-color': color }}>
            <span className="nb-fac-icon"><Icon /></span>
            <span className="nb-fac-label">{it.label}</span>
          </div>
        );
      })}
    </div>
  );
}

const safeHref = (url) => {
  const v = String(url || '').trim();
  if (!v) return '';
  const full = /^https?:\/\//i.test(v) ? v : `https://${v.replace(/^\/+/, '')}`;
  try {
    const u = new URL(full);
    return /^https?:$/.test(u.protocol) ? u.href : '';
  } catch (e) { return ''; }
};

/** A link shown as a clickable button instead of the raw URL. */
export function LinkButton({ url, label, icon: Icon = FaTicketAlt }) {
  const href = safeHref(url);
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="nb-link-btn">
      <Icon /> <span>{label}</span> <FaExternalLinkAlt className="nb-link-btn-ext" />
    </a>
  );
}
