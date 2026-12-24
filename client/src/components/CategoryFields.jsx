import React from 'react';
import useLang from '../utils/useLang';
import { FaPlus, FaTrashAlt } from 'react-icons/fa';
import { pick, fieldVisible, tr } from '../utils/categoryConfig';

const T = {
  addClass: tr('Add ticket class', 'ටිකට් පන්තියක් එක් කරන්න', 'டிக்கெட் வகுப்பைச் சேர்'),
  className: tr('Class', 'පන්තිය', 'வகுப்பு'),
  other: tr('Other…', 'වෙනත්…', 'மற்றவை…'),
  customName: tr('Class name', 'පන්තියේ නම', 'வகுப்பின் பெயர்'),
  min: tr('Price from (LKR)', 'මිල සිට (රු.)', 'விலை முதல் (ரூ.)'),
  max: tr('Price to (LKR)', 'මිල දක්වා (රු.)', 'விலை வரை (ரூ.)'),
  seats: tr('Seats (optional)', 'ආසන (අමතර)', 'இருக்கைகள் (விருப்பம்)'),
  hint: tr('Add every class the cinema has, each with its own price. Example: Odeon 600–800, Balcony 900–1,200, Box 2,500.', 'සිනමාහලේ ඇති සෑම පන්තියක්ම එහි මිලත් සමඟ එක් කරන්න. උදා: ඔඩියන් 600–800, බැල්කනි 900–1,200, බොක්ස් 2,500.', 'திரையரங்கில் உள்ள ஒவ்வொரு வகுப்பையும் அதன் விலையுடன் சேர்க்கவும். எ.கா: ஓடியன் 600–800, பால்கனி 900–1,200, பாக்ஸ் 2,500.')
};

// Renders the category-specific fields of a config. Flat fields live at the top
// of the form state, the others inside form.details.
export default function CategoryFields({ config, form, setForm }) {
  const { ui, language } = useLang();

  const read = (field, suffix = '') => (field.flat ? form[field.key] : form.details?.[`${field.key}${suffix}`]);
  const write = (field, value, suffix = '') => {
    setForm((prev) => (field.flat
      ? { ...prev, [field.key]: value }
      : { ...prev, details: { ...(prev.details || {}), [`${field.key}${suffix}`]: value } }));
  };
  const toggle = (field, optionValue) => {
    const current = Array.isArray(read(field)) ? read(field) : [];
    write(field, current.includes(optionValue) ? current.filter((x) => x !== optionValue) : [...current, optionValue]);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {config.fields.filter((f) => fieldVisible(f, form)).map((field) => {
        const label = pick(field.label, language);
        const wide = ['multi', 'textarea', 'range', 'classes'].includes(field.type);
        const value = read(field);
        return (
          <div key={field.key} className={wide ? 'md:col-span-2' : ''}>
            <label className="nb-label">
              {label}{field.required ? ' *' : ''}
            </label>

            {field.type === 'range' && (
              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <span className="nb-muted text-[11px]">{ui.priceRangeMin}</span>
                  <input type="number" min="0" className="nb-input" value={read(field, 'Min') ?? ''} onChange={(e) => write(field, e.target.value, 'Min')} />
                </div>
                <div>
                  <span className="nb-muted text-[11px]">{ui.priceRangeMax}</span>
                  <input type="number" min="0" className="nb-input" value={read(field, 'Max') ?? ''} onChange={(e) => write(field, e.target.value, 'Max')} />
                </div>
                <p className="nb-muted text-xs col-span-2">LKR · {pick(field.unit, language)}</p>
              </div>
            )}

            {field.type === 'classes' && (() => {
              const rows = Array.isArray(value) ? value : [];
              const presetValues = (field.presets || []).map((p) => p.value);
              const setRows = (next) => write(field, next);
              const update = (i, patch) => setRows(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
              return (
                <div className="space-y-3">
                  <p className="nb-muted text-[11px]">{pick(T.hint, language)}</p>
                  {rows.map((row, i) => {
                    const isCustom = row.name !== undefined && row.name !== '' && !presetValues.includes(row.name);
                    const selectValue = row.custom || isCustom ? '__other' : (row.name || '');
                    return (
                      <div key={i} className="grid grid-cols-2 md:grid-cols-5 gap-2 items-end p-3 rounded-xl" style={{ border: '1px solid var(--app-border)' }}>
                        <div className="col-span-2 md:col-span-1">
                          <span className="nb-muted text-[11px]">{pick(T.className, language)}</span>
                          <select className="nb-select" value={selectValue}
                            onChange={(e) => (e.target.value === '__other' ? update(i, { custom: true, name: '' }) : update(i, { custom: false, name: e.target.value }))}>
                            <option value="">—</option>
                            {(field.presets || []).map((p) => <option key={p.value} value={p.value}>{pick(p.label, language)}</option>)}
                            <option value="__other">{pick(T.other, language)}</option>
                          </select>
                          {selectValue === '__other' && (
                            <input className="nb-input mt-1.5" maxLength={40} placeholder={pick(T.customName, language)} value={row.name || ''} onChange={(e) => update(i, { name: e.target.value, custom: true })} />
                          )}
                        </div>
                        <div>
                          <span className="nb-muted text-[11px]">{pick(T.min, language)}</span>
                          <input type="number" min="0" className="nb-input" value={row.min ?? ''} onChange={(e) => update(i, { min: e.target.value })} />
                        </div>
                        <div>
                          <span className="nb-muted text-[11px]">{pick(T.max, language)}</span>
                          <input type="number" min="0" className="nb-input" value={row.max ?? ''} onChange={(e) => update(i, { max: e.target.value })} />
                        </div>
                        <div>
                          <span className="nb-muted text-[11px]">{pick(T.seats, language)}</span>
                          <input type="number" min="0" className="nb-input" value={row.seats ?? ''} onChange={(e) => update(i, { seats: e.target.value })} />
                        </div>
                        <button type="button" className="nb-btn nb-btn-ghost" onClick={() => setRows(rows.filter((_, idx) => idx !== i))} aria-label="remove"><FaTrashAlt /></button>
                      </div>
                    );
                  })}
                  {rows.length < 8 && (
                    <button type="button" className="nb-btn nb-btn-ghost" onClick={() => setRows([...rows, { name: '', min: '', max: '', seats: '' }])}>
                      <FaPlus /> {pick(T.addClass, language)}
                    </button>
                  )}
                </div>
              );
            })()}

            {['text', 'url'].includes(field.type) && (
              <input type={field.type === 'url' ? 'url' : 'text'} className="nb-input" value={value ?? ''} onChange={(e) => write(field, e.target.value)} />
            )}
            {field.type === 'number' && <input type="number" min="0" className="nb-input" value={value ?? ''} onChange={(e) => write(field, e.target.value)} />}
            {field.type === 'date' && <input type="date" className="nb-input" value={value ?? ''} onChange={(e) => write(field, e.target.value)} />}
            {field.type === 'time' && <input type="time" className="nb-input" value={value ?? ''} onChange={(e) => write(field, e.target.value)} />}
            {field.type === 'textarea' && <textarea rows={3} className="nb-textarea" value={value ?? ''} onChange={(e) => write(field, e.target.value)} />}

            {field.type === 'tags' && (
              <>
                <input className="nb-input" placeholder={pick(field.placeholder, language)} value={Array.isArray(value) ? value.join(', ') : (value ?? '')} onChange={(e) => write(field, e.target.value)} />
                <p className="nb-muted text-[11px] mt-1">{ui.tagsHint}</p>
              </>
            )}

            {field.type === 'select' && (
              <select className="nb-select" value={value ?? ''} onChange={(e) => write(field, e.target.value)}>
                <option value="">—</option>
                {field.options.map((opt) => <option key={opt.value} value={opt.value}>{pick(opt.label, language)}</option>)}
              </select>
            )}

            {field.type === 'multi' && (
              <div className="flex flex-wrap gap-2">
                {field.options.map((opt) => (
                  <button key={opt.value} type="button" className="nb-chip" data-active={Array.isArray(value) && value.includes(opt.value)} onClick={() => toggle(field, opt.value)}>
                    {pick(opt.label, language)}
                  </button>
                ))}
              </div>
            )}

            {field.type === 'bool' && (
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" className="nb-check" checked={value === true || value === 'true'} onChange={(e) => write(field, e.target.checked)} />
                {ui.yes}
              </label>
            )}
          </div>
        );
      })}
    </div>
  );
}
