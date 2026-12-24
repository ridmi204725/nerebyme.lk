import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaPlus, FaTh, FaList, FaTimes, FaMapMarkerAlt, FaChevronDown, FaFilter, FaGamepad } from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import useLang from '../utils/useLang';
import CategoryMenu from '../components/CategoryMenu';
import PointsCard from '../components/PointsCard';
import RockerToggle from '../components/RockerToggle';
import PlayEarnArena from '../components/PlayEarnArena';
import DailyHighlights from '../components/DailyHighlights';
import AgeGate, { isAgeVerified } from '../components/AgeGate';
import ItemFormModal from '../components/ItemFormModal';
import { ItemCard, ItemListRow } from '../components/ItemCard';
import {
  CATEGORY_CONFIG, pick, getSubOptions, detailPathFor,
  HOTEL_TYPE_OPTIONS, HOTEL_TIER_OPTIONS, getHotelLeafOptions
} from '../utils/categoryConfig';
import { SRI_LANKA_LOCATIONS, getCities } from '../utils/locations';

/**
 * One page for every category. `categoryId` picks the config:
 * food-hub | hotels | dayout | travel | movie-theater | functions | offers | club
 * (hotels also contains the age-restricted "Rooms" tab)
 */
export default function CategoryPage({ categoryId }) {
  const navigate = useNavigate();
  const { ui, language, L } = useLang();

  const [section, setSection] = useState(categoryId === 'hotels' ? 'hotels' : categoryId);
  const config = CATEGORY_CONFIG[section] || CATEGORY_CONFIG[categoryId];
  const menuTab = categoryId;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [tab, setTab] = useState(config.tabs?.[0]?.id || '');
  const [sub, setSub] = useState('');
  const [group, setGroup] = useState('');
  const [hotelType, setHotelType] = useState('');
  const [hotelTier, setHotelTier] = useState('');
  const [wedding, setWedding] = useState(false);
  const [view, setView] = useState('grid');
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState('');
  const [ageOk, setAgeOk] = useState(isAgeVerified());
  const [sideCollapsed, setSideCollapsed] = useState(true);
  const [showPlay, setShowPlay] = useState(false);

  // reset filters when the section (hotels <-> rooms) changes
  useEffect(() => {
    setSub(''); setGroup(''); setHotelType(''); setHotelTier(''); setWedding(false); setTab(CATEGORY_CONFIG[section]?.tabs?.[0]?.id || '');
  }, [section]);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(id);
  }, [search]);

  const locked = Boolean(config.ageRestricted && !ageOk);

  const params = useMemo(() => {
    const p = { category: config.apiCategory };
    if (district) p.district = district;
    if (city) p.city = city;
    if (debounced) p.search = debounced;
    if (config.tabField && tab) p[config.tabField] = tab;
    if (config.filterMode === 'hotel-tree') {
      if (hotelType) p.hotelType = hotelType;
      if (hotelTier) p.hotelTier = hotelTier;
      if (sub) p.subCategory = sub;
      if (wedding) p.wedding = 'true';
    } else if (config.filterMode === 'groups') {
      if (sub) p.subCategory = sub;
      else if (group) p.subCategoryPrefix = `${group} - `;
    } else if (sub) p.subCategory = sub;
    return p;
  }, [config, district, city, debounced, tab, sub, group, hotelType, hotelTier, wedding]);

  useEffect(() => {
    if (locked) { setLoading(false); return undefined; }
    let cancelled = false;
    setLoading(true);
    axios.get(`${API_BASE_URL}/api/items`, { params })
      .then((res) => { if (!cancelled) setItems(res.data?.data || []); })
      .catch(() => { if (!cancelled) setItems([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [params, locked]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 5000);
    return () => clearTimeout(id);
  }, [toast]);

  const locationSelected = Boolean(district || city);
  const [userChoseView, setUserChoseView] = useState(false);
  const shownView = userChoseView ? view : (locationSelected ? 'list' : 'grid');

  const openItem = (item) => navigate(detailPathFor(item));
  const cities = getCities(district);

  const subOptions = (() => {
    if (config.filterMode === 'hotel-tree') {
      return hotelType && hotelTier ? getHotelLeafOptions(hotelType, hotelTier) : [];
    }
    if (config.filterMode === 'groups') {
      const g = config.groups.find((x) => x.id === group);
      return g ? g.options : [];
    }
    return getSubOptions(config, tab);
  })();

  const clearAll = () => { setSearch(''); setDistrict(''); setCity(''); setSub(''); setGroup(''); setHotelType(''); setHotelTier(''); setWedding(false); setUserChoseView(false); };
  const hasFilters = Boolean(search || district || city || sub || group || hotelType || hotelTier || wedding);

  const addClicked = () => {
    if (!localStorage.getItem('token')) { navigate('/login'); return; }
    setShowForm(true);
  };

  const playClicked = () => {
    if (!localStorage.getItem('token')) { navigate('/login'); return; }
    setShowPlay(true);
  };

  const Chip = ({ active, onClick, children }) => (
    <button type="button" className="nb-chip" data-active={active} onClick={onClick}>{children}</button>
  );


  const WEDDING_LABEL = { en: 'Wedding venues (weddings can be held)', si: 'විවාහ උත්සව පැවැත්විය හැකි ස්ථාන', ta: 'திருமணம் நடத்தக்கூடிய இடங்கள்' };
  const CAT_LABEL = { en: 'Categories', si: 'ප්‍රවර්ග', ta: 'வகைகள்' };

  // Same left-hand category list as Hotels, for every other category
  const GenericSidebar = () => (
    <aside className="nb-side" data-tour="filters" data-collapsed={sideCollapsed}>
      <button type="button" className="nb-side-toggle" onClick={() => setSideCollapsed(!sideCollapsed)}>
        <span className="flex items-center gap-2"><FaFilter /> {L(CAT_LABEL)}</span>
        <FaChevronDown className="nb-side-chev" data-open={!sideCollapsed} />
      </button>
      <div className="nb-side-body">
        <p className="nb-side-title hidden lg:block">{L(config.title)}</p>
        <button type="button" className="nb-side-all" data-active={!sub && !group} onClick={() => { setSub(''); setGroup(''); setSideCollapsed(true); }}>
          {config.emoji} {ui.all}
        </button>
        {config.filterMode === 'groups' ? config.groups.map((g) => (
          <div key={g.id}>
            <button type="button" className="nb-side-type" data-active={group === g.id && !sub} onClick={() => { setGroup(g.id); setSub(''); }}>{L(g.label)}</button>
            <div className="nb-side-tree">
              {g.options.map((o) => (
                <button key={o.value} type="button" className="nb-side-leaf" data-active={group === g.id && sub === o.value} onClick={() => { setGroup(g.id); setSub(o.value); setSideCollapsed(true); }}>{L(o.label)}</button>
              ))}
            </div>
          </div>
        )) : config.tabs ? config.tabs.map((tb) => (
          <div key={tb.id}>
            <button type="button" className="nb-side-type" data-active={tab === tb.id && !sub} onClick={() => { setTab(tb.id); setSub(''); }}>{L(tb.label)}</button>
            <div className="nb-side-tree">
              {getSubOptions(config, tb.id).map((o) => (
                <button key={o.value} type="button" className="nb-side-leaf" data-active={tab === tb.id && sub === o.value} onClick={() => { setTab(tb.id); setSub(o.value); setSideCollapsed(true); }}>{L(o.label)}</button>
              ))}
            </div>
          </div>
        )) : subOptions.map((o) => (
          <button key={o.value} type="button" className="nb-side-leaf nb-side-flat" data-active={sub === o.value} onClick={() => { setSub(o.value); setSideCollapsed(true); }}>{L(o.label)}</button>
        ))}
      </div>
    </aside>
  );

  const HotelSidebar = () => (
    <aside className="nb-side" data-tour="filters" data-collapsed={sideCollapsed}>
      <button type="button" className="nb-side-toggle" onClick={() => setSideCollapsed(!sideCollapsed)}>
        <span className="flex items-center gap-2"><FaFilter /> {ui.hotelCategory}</span>
        <FaChevronDown className="nb-side-chev" data-open={!sideCollapsed} />
      </button>
      <div className="nb-side-body">
        <p className="nb-side-title hidden lg:block">{ui.hotelCategory}</p>
        <button type="button" className="nb-side-all" data-active={!hotelType && !wedding} onClick={() => { setHotelType(''); setHotelTier(''); setSub(''); setWedding(false); }}>
          🏨 {ui.all}
        </button>
        <div className="nb-side-section">
          <button type="button" className="nb-side-wedding" data-active={wedding} onClick={() => { setWedding(!wedding); setSideCollapsed(true); }}>
            <span>💍</span> {L(WEDDING_LABEL)}
          </button>
        </div>
        {HOTEL_TYPE_OPTIONS.map((type) => (
          <div key={type.value}>
            <button type="button" className="nb-side-type" data-active={hotelType === type.value && !hotelTier}
              onClick={() => { setHotelType(type.value); setHotelTier(''); setSub(''); }}>
              <span>{type.value === 'Indoor' ? '🏙️' : '🌿'}</span> {L(type.label)}
            </button>
            <div className="nb-side-tree">
              {HOTEL_TIER_OPTIONS.map((tier) => (
                <div key={tier.value}>
                  <button type="button" className="nb-side-tier" data-active={hotelType === type.value && hotelTier === tier.value && !sub}
                    onClick={() => { setHotelType(type.value); setHotelTier(tier.value); setSub(''); }}>
                    <span>{tier.value === 'Luxury' ? '💎' : '💰'}</span> {L(tier.label)}
                  </button>
                  {getHotelLeafOptions(type.value, tier.value).map((leaf) => (
                    <button key={leaf.value} type="button" className="nb-side-leaf"
                      data-active={hotelType === type.value && hotelTier === tier.value && sub === leaf.value}
                      onClick={() => { setHotelType(type.value); setHotelTier(tier.value); setSub(leaf.value); setSideCollapsed(true); }}>
                      {L(leaf.label)}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );

  const isHotelTree = config.filterMode === 'hotel-tree';
  const isOffers = categoryId === 'offers';
  // every category with sub categories gets the left-hand list (like Hotels)
  const sidebarOn = isHotelTree || config.filterMode === 'groups' || Boolean(config.tabs) || subOptions.length > 0;
  const gridCols = sidebarOn ? 'xl:grid-cols-3' : 'lg:grid-cols-3 xl:grid-cols-4';

  return (
    <div className="nb-page" style={{ '--nb-accent': config.accent }}>
      <div className="max-w-7xl mx-auto px-4 pt-6 pb-24">
        <div className="mb-6" data-tour="categorybar"><CategoryMenu activeTab={menuTab} /></div>

        {/* Header: title + actions on the left, points widget on the right */}
        <header className="mb-6 flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0 flex-1" style={{ minWidth: '16rem' }}>
            <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
              <span>{config.emoji}</span> {L(categoryId === 'hotels' ? CATEGORY_CONFIG.hotels.title : config.title)}
            </h1>
            <p className="nb-muted mt-1">{L(config.subtitle)}</p>
            {!locked && !isOffers && (
              <div className="flex flex-wrap gap-3 mt-4">
                <button type="button" data-tour="add" className="nb-btn nb-btn-primary" onClick={addClicked}><FaPlus /> {L(config.addLabel)}</button>
                <button type="button" data-tour="play" className="nb-btn nb-btn-play" onClick={playClicked}><FaGamepad /> Play &amp; Earn</button>
              </div>
            )}
          </div>
          {!locked && config.filterMode === 'groups' && (
            <RockerToggle
              value={group}
              options={config.groups.map((g) => ({ id: g.id, label: L(g.label) }))}
              onChange={(id) => { setGroup(id); setSub(''); }}
            />
          )}
          {!locked && !isOffers && <PointsCard />}
        </header>

        {!locked && (categoryId === 'movie-theater' || categoryId === 'functions') && <DailyHighlights categoryId={categoryId} accent={config.accent} />}

        {toast && <div className="nb-surface p-3 mb-4 text-sm font-semibold" style={{ borderColor: '#10b981', color: '#10b981' }}>{toast}</div>}


        {/* Hotels <-> Rooms */}
        {categoryId === 'hotels' && (
          <div className="flex gap-2 mb-5">
            <Chip active={section === 'hotels'} onClick={() => setSection('hotels')}>🏨 {ui.hotelsTab}</Chip>
            <Chip active={section === 'rooms'} onClick={() => setSection('rooms')}>🛏️ {ui.roomsTab} (18+)</Chip>
          </div>
        )}

        {locked ? (
          <AgeGate onVerified={() => setAgeOk(true)} onBack={categoryId === 'hotels' ? () => setSection('hotels') : () => navigate('/home')} />
        ) : (
          <>
            {/* Search + location */}
            <div className="nb-surface p-4 mb-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="relative md:col-span-2" data-tour="search">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 nb-muted" />
                  <input className="nb-input" style={{ paddingLeft: '2.4rem' }} placeholder={L(config.searchPlaceholder)} value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <select className="nb-select" data-tour="location" value={district} onChange={(e) => { setDistrict(e.target.value); setCity(''); }}>
                  <option value="">{ui.allDistricts}</option>
                  {SRI_LANKA_LOCATIONS.map((d) => <option key={d.district} value={d.district}>{d.district}</option>)}
                </select>
                <select className="nb-select" value={city} onChange={(e) => setCity(e.target.value)} disabled={!district}>
                  <option value="">{ui.allCities}</option>
                  {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className={sidebarOn ? 'nb-hotel-layout' : ''}>
              {sidebarOn && (isHotelTree ? HotelSidebar() : GenericSidebar())}
              <div className="min-w-0">
                {/* Result bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <p className="text-sm font-semibold">
                    {locationSelected && (
                      <span className="nb-accent inline-flex items-center gap-1 mr-2"><FaMapMarkerAlt /> {ui.locationListNote} {[city, district].filter(Boolean).join(', ')} ·</span>
                    )}
                    <span className="nb-muted">{loading ? ui.loading : `${items.length} ${ui.results}`}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    {hasFilters && <button type="button" className="nb-btn nb-btn-ghost" style={{ padding: '.4rem .8rem' }} onClick={clearAll}><FaTimes /> {ui.clearFilters}</button>}
                    <Chip active={shownView === 'grid'} onClick={() => { setView('grid'); setUserChoseView(true); }}><FaTh /> {ui.viewGrid}</Chip>
                    <Chip active={shownView === 'list'} onClick={() => { setView('list'); setUserChoseView(true); }}><FaList /> {ui.viewList}</Chip>
                  </div>
                </div>

                {/* Results */}
                {loading ? (
                  <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridCols} gap-5`}>
                    {[0, 1, 2, 3].map((i) => <div key={i} className="nb-card h-72 animate-pulse" />)}
                  </div>
                ) : items.length === 0 ? (
                  <div className="nb-surface p-10 text-center nb-muted">{L(config.emptyText)}</div>
                ) : shownView === 'list' ? (
                  <div className="space-y-3">{items.map((it) => <ItemListRow key={it._id} item={it} config={config} onOpen={openItem} />)}</div>
                ) : (
                  <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridCols} gap-5`}>
                    {items.map((it) => <ItemCard key={it._id} item={it} config={config} onOpen={openItem} />)}
                  </div>
                )}

              </div>
            </div>
          </>
        )}
      </div>

      {showPlay && <PlayEarnArena categoryId={categoryId} onClose={() => setShowPlay(false)} />}

      {showForm && (
        <ItemFormModal config={config} tab={tab} onClose={() => setShowForm(false)} onSubmitted={(msg) => { setToast(msg); }} />
      )}
    </div>
  );
}
