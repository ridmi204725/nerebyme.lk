import React from 'react';
import useLang from '../utils/useLang';
import {
  pick, getSubOptions, HOTEL_TYPE_OPTIONS, HOTEL_TIER_OPTIONS, getHotelLeafOptions, SOCIAL_FIELDS
} from '../utils/categoryConfig';
import { SRI_LANKA_LOCATIONS, getCities } from '../utils/locations';
import MediaUploader from './MediaUploader';
import OpeningHoursEditor from './OpeningHoursEditor';
import CategoryFields from './CategoryFields';

const Section = ({ title, children, hint }) => (
  <section className="nb-surface p-5">
    <h3 className="nb-section-title">{title}</h3>
    {hint && <p className="nb-muted text-xs mb-3 -mt-2">{hint}</p>}
    {children}
  </section>
);

// The full add / edit form. Used by the public "Add" modal AND the admin editor.
export default function ItemFormBody({ config, form, setForm, tab, mediaLimit = 5 }) {
  const { ui, language } = useLang();
  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  const cities = getCities(form.district);

  const subOptions = config.id === 'hotels'
    ? getHotelLeafOptions(form.hotelType, form.hotelTier)
    : getSubOptions(config, form.functionType || tab);

  // keep an unknown legacy sub category selectable while editing
  const hasLegacy = form.subCategory && !subOptions.some((o) => o.value.toLowerCase() === String(form.subCategory).toLowerCase());

  const setHotelType = (hotelType) => {
    const leaf = getHotelLeafOptions(hotelType, form.hotelTier)[0]?.value || '';
    set({ hotelType, subCategory: leaf });
  };
  const setHotelTier = (hotelTier) => {
    const leaf = getHotelLeafOptions(form.hotelType, hotelTier)[0]?.value || '';
    set({ hotelTier, subCategory: leaf });
  };

  return (
    <div className="space-y-5">
      <Section title={ui.formBasic}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="nb-label">{pick(config.nameLabel, language)} *</label>
            <input className="nb-input" value={form.name || ''} onChange={(e) => set({ name: e.target.value })} />
          </div>

          {config.id === 'hotels' && (
            <>
              <div>
                <label className="nb-label">{ui.hotelType} *</label>
                <select className="nb-select" value={form.hotelType || ''} onChange={(e) => setHotelType(e.target.value)}>
                  {HOTEL_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{pick(o.label, language)}</option>)}
                </select>
              </div>
              <div>
                <label className="nb-label">{ui.hotelTier} *</label>
                <select className="nb-select" value={form.hotelTier || ''} onChange={(e) => setHotelTier(e.target.value)}>
                  {HOTEL_TIER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{pick(o.label, language)}</option>)}
                </select>
              </div>
            </>
          )}

          <div className={config.id === 'hotels' ? 'md:col-span-2' : ''}>
            <label className="nb-label">{config.id === 'hotels' ? ui.hotelCategory : ui.subCategory} *</label>
            <select className="nb-select" value={form.subCategory || ''} onChange={(e) => set({ subCategory: e.target.value })}>
              {hasLegacy && <option value={form.subCategory}>{form.subCategory}</option>}
              {subOptions.map((o) => <option key={o.value} value={o.value}>{pick(o.label, language)}</option>)}
            </select>
          </div>

          <div>
            <label className="nb-label">{ui.district} *</label>
            <select className="nb-select" value={form.district || ''} onChange={(e) => set({ district: e.target.value, location: '' })}>
              <option value="">{ui.selectDistrict}</option>
              {SRI_LANKA_LOCATIONS.map((d) => <option key={d.district} value={d.district}>{d.district}</option>)}
            </select>
          </div>
          <div>
            <label className="nb-label">{ui.city} *</label>
            <select className="nb-select" value={form.location || ''} onChange={(e) => set({ location: e.target.value })} disabled={!form.district}>
              <option value="">{ui.selectCity}</option>
              {form.location && !cities.includes(form.location) && <option value={form.location}>{form.location}</option>}
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="nb-label">{ui.formContact} *</label>
            <input className="nb-input" inputMode="tel" value={form.contact || ''} onChange={(e) => set({ contact: e.target.value })} />
          </div>
          <div>
            <label className="nb-label">{ui.formAddress}</label>
            <input className="nb-input" value={form.address || ''} onChange={(e) => set({ address: e.target.value })} />
          </div>

          <div className="md:col-span-2">
            <label className="nb-label">{ui.formTitleImage}</label>
            <MediaUploader kind="image" single value={form.image ? [{ type: 'image', url: form.image }] : []} onChange={(list) => set({ image: list[0]?.url || '' })} />
          </div>

          <div className="md:col-span-2">
            <label className="nb-label">{ui.formMapLink}</label>
            <input className="nb-input" value={form.mapUrl || ''} onChange={(e) => set({ mapUrl: e.target.value })} placeholder="https://maps.app.goo.gl/..." />
            <p className="nb-muted text-[11px] mt-1">{ui.formMapHelp}</p>
          </div>

          <div className="md:col-span-2">
            <label className="nb-label">{ui.formAbout}</label>
            <textarea rows={4} className="nb-textarea" value={form.aboutUs || ''} onChange={(e) => set({ aboutUs: e.target.value })} />
          </div>
        </div>
      </Section>

      <Section title={`${pick(config.title, language)} · ${ui.formCategoryDetails}`}>
        <CategoryFields config={config} form={form} setForm={setForm} />
      </Section>

      {!config.hideHours && (
        <Section title={ui.formHours}>
          <OpeningHoursEditor value={form.openingHours} onChange={(openingHours) => set({ openingHours })} />
        </Section>
      )}

      <Section title={ui.formSocial}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SOCIAL_FIELDS.map((s) => (
            <div key={s.key}>
              <label className="nb-label">{pick(s.label, language)}</label>
              <input className="nb-input" placeholder={s.placeholder} value={form.socialLinks?.[s.key] || ''}
                onChange={(e) => set({ socialLinks: { ...(form.socialLinks || {}), [s.key]: e.target.value } })} />
            </div>
          ))}
        </div>
      </Section>

      <Section title={pick(config.menuTitle, language)} hint={pick(config.menuHint, language)}>
        <MediaUploader kind="image" withCaption max={mediaLimit} value={(form.menuImages || []).map((m) => ({ type: 'image', url: m.url, caption: m.title }))}
          onChange={(list) => set({ menuImages: list.map((m) => ({ url: m.url, title: m.caption || '' })) })} />
      </Section>

      <Section title={ui.formPlaceMedia}>
        <MediaUploader kind="both" withCaption max={mediaLimit} value={form.placeMedia || []} onChange={(placeMedia) => set({ placeMedia })} />
      </Section>

      <Section title={ui.formVisitorPosts} hint={ui.formVisitorHelp}>
        <div className="space-y-2">
          {(form.visitorPosts || []).map((p, i) => (
            <div key={i} className="flex flex-wrap gap-2 items-center">
              <input className="nb-input" style={{ flex: '2 1 14rem', width: 'auto' }} placeholder={ui.postUrl} value={p.url}
                onChange={(e) => set({ visitorPosts: form.visitorPosts.map((x, idx) => (idx === i ? { ...x, url: e.target.value } : x)) })} />
              <input className="nb-input" style={{ flex: '1 1 9rem', width: 'auto' }} placeholder={ui.postTitle} value={p.title || ''}
                onChange={(e) => set({ visitorPosts: form.visitorPosts.map((x, idx) => (idx === i ? { ...x, title: e.target.value } : x)) })} />
              <button type="button" className="nb-btn nb-btn-ghost" onClick={() => set({ visitorPosts: form.visitorPosts.filter((_, idx) => idx !== i) })}>{ui.remove}</button>
            </div>
          ))}
          <button type="button" className="nb-btn nb-btn-ghost" onClick={() => set({ visitorPosts: [...(form.visitorPosts || []), { url: '', title: '', platform: '' }] })}>
            + {ui.addPost}
          </button>
        </div>
      </Section>
    </div>
  );
}
