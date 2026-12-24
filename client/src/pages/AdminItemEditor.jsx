import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { FaArrowLeft, FaSave } from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import { CATEGORY_CONFIG, CATEGORY_ORDER, categoryFromItem, emptyFormState, itemToFormState, buildPayload, pick } from '../utils/categoryConfig';
import ItemFormBody from '../components/ItemFormBody';

// Full admin editor: every common + category specific field, photos / videos, menu photos,
// hours, social links, visitor posts. Works for every category (including Club).
export default function AdminItemEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const [categoryId, setCategoryId] = useState(isNew ? (params.get('category') || 'food-hub') : '');
  const [form, setForm] = useState(null);
  const [approved, setApproved] = useState(true);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const config = CATEGORY_CONFIG[categoryId];

  useEffect(() => {
    if (isNew) { setForm(emptyFormState(CATEGORY_CONFIG[categoryId])); return; }
    axios.get(`${API_BASE_URL}/api/admin/items/${id}`, { headers })
      .then((res) => {
        const item = res.data.data;
        const cfg = categoryFromItem(item);
        if (!cfg) { setMsg({ type: 'err', text: `Unknown category: ${item.category}` }); setLoading(false); return; }
        setCategoryId(cfg.id);
        setForm(itemToFormState(cfg, item));
        setApproved(Boolean(item.isApproved));
        setLoading(false);
      })
      .catch((e) => { setMsg({ type: 'err', text: e.response?.data?.message || 'Could not load item' }); setLoading(false); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // creating: switching the category resets the blank form
  const changeCategory = (next) => { setCategoryId(next); setForm(emptyFormState(CATEGORY_CONFIG[next])); };

  const save = async () => {
    setMsg({ type: '', text: '' });
    if (!form.name?.trim() || !form.district || !form.location || !form.contact?.trim() || !form.subCategory) {
      setMsg({ type: 'err', text: 'Name, sub category, district, city and contact are required.' }); return;
    }
    setSaving(true);
    try {
      const payload = buildPayload(config, form);
      ['_id', '__v', 'reviews', 'packageImages', 'createdBy', 'createdAt', 'updatedAt', 'searchCount', 'reviewsCount', '_legacyMenuMigrated'].forEach((k) => delete payload[k]);
      payload.isApproved = approved;
      payload.status = approved ? 'approved' : 'pending';
      if (form._legacyMenuMigrated) payload.menu = [];   // menu photos now live in menuImages

      if (isNew) {
        await axios.post(`${API_BASE_URL}/api/admin/items`, payload, { headers });
      } else {
        await axios.put(`${API_BASE_URL}/api/admin/items/${id}`, payload, { headers });
      }
      setMsg({ type: 'ok', text: 'Saved successfully.' });
      setTimeout(() => navigate('/admin/dashboard'), 900);
    } catch (e) {
      setMsg({ type: 'err', text: e.response?.data?.message || 'Save failed.' });
    } finally { setSaving(false); }
  };

  return (
    <div className="nb-page" style={{ '--nb-accent': config?.accent || '#0ea5e9' }}>
      <div className="max-w-4xl mx-auto px-4 py-6 pb-28">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <button type="button" className="nb-btn nb-btn-ghost" onClick={() => navigate('/admin/dashboard')}><FaArrowLeft /> Dashboard</button>
          <h1 className="text-xl font-black">{isNew ? 'Add new' : 'Edit'} {config ? `${config.emoji} ${pick(config.title)}` : ''}</h1>
        </div>

        {loading && <p className="nb-muted">Loading…</p>}
        {!loading && msg.type === 'err' && !form && <p style={{ color: '#ef4444' }}>{msg.text}</p>}

        {form && config && (
          <>
            {isNew && (
              <div className="nb-surface p-4 mb-5">
                <label className="nb-label">Category</label>
                <select className="nb-select" value={categoryId} onChange={(e) => changeCategory(e.target.value)}>
                  {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{CATEGORY_CONFIG[c].emoji} {pick(CATEGORY_CONFIG[c].title)}</option>)}
                </select>
              </div>
            )}

            {config.tabs && (
              <div className="nb-surface p-4 mb-5">
                <label className="nb-label">{config.tabField === 'movieType' ? 'Theater type' : 'Function type'}</label>
                <select className="nb-select" value={form[config.tabField] || config.tabs[0].id}
                  onChange={(e) => setForm((p) => ({ ...p, [config.tabField]: e.target.value, subCategory: config.tabField === 'functionType' ? (config.tabs.find((t) => t.id === e.target.value)?.subs?.[0]?.value || '') : p.subCategory }))}>
                  {config.tabs.map((t) => <option key={t.id} value={t.id}>{pick(t.label)}</option>)}
                </select>
              </div>
            )}

            <ItemFormBody config={config} form={form} setForm={setForm} tab={form[config.tabField]} mediaLimit={40} />

            <div className="nb-surface p-4 mt-5 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input type="checkbox" className="nb-check" checked={approved} onChange={(e) => setApproved(e.target.checked)} />
                Approved (visible to everyone)
              </label>
            </div>

            <div className="fixed bottom-0 inset-x-0 z-40 p-3 border-t flex items-center justify-end gap-3" style={{ background: 'var(--app-surface)', borderColor: 'var(--app-border)' }}>
              {msg.text && <span className="mr-auto text-sm font-semibold" style={{ color: msg.type === 'ok' ? '#10b981' : '#ef4444' }}>{msg.text}</span>}
              <button type="button" className="nb-btn nb-btn-ghost" onClick={() => navigate('/admin/dashboard')}>Cancel</button>
              <button type="button" className="nb-btn nb-btn-primary" disabled={saving} onClick={save}><FaSave /> {saving ? 'Saving…' : 'Save'}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
