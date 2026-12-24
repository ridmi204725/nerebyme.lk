import React, { useState } from 'react';
import axios from 'axios';
import { FaTimes } from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import useLang from '../utils/useLang';
import { pick, emptyFormState, buildPayload, fieldVisible, isEmptyValue } from '../utils/categoryConfig';
import ItemFormBody from './ItemFormBody';

// Public "Add place" form (any logged-in user). +1 point on success.
export default function ItemFormModal({ config, tab, onClose, onSubmitted }) {
  const { ui, language } = useLang();
  const [form, setForm] = useState(() => emptyFormState(config, tab));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!form.name?.trim() || !form.district || !form.location || !form.contact?.trim() || !form.subCategory) return false;
    return config.fields.every((field) => {
      if (!field.required || !fieldVisible(field, form)) return true;
      if (field.type === 'range') {
        const hasClasses = field.key === 'ticketPrice' && Array.isArray(form.details?.ticketClasses) && form.details.ticketClasses.some((c) => c && c.name && (c.min || c.max));
        return hasClasses || !isEmptyValue(form.details?.[`${field.key}Min`]) || !isEmptyValue(form.details?.[`${field.key}Max`]);
      }
      return !isEmptyValue(field.flat ? form[field.key] : form.details?.[field.key]);
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) { setError(ui.fillRequired); return; }
    const token = localStorage.getItem('token');
    if (!token) { setError(ui.loginRequired); return; }
    setSaving(true);
    try {
      const payload = buildPayload(config, form);
      const res = await axios.post(`${API_BASE_URL}/api/seller/items`, payload, { headers: { Authorization: `Bearer ${token}` } });
      const email = localStorage.getItem('userEmail');
      if (email && typeof res.data?.points === 'number') localStorage.setItem(`userPoints_${email}`, String(res.data.points));
      window.dispatchEvent(new Event('pointsUpdate'));
      onSubmitted?.(ui.submitSuccess);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || ui.submitFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="nb-modal-backdrop" style={{ '--nb-accent': config.accent }}>
      <form className="nb-modal" onSubmit={submit}>
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--app-border)' }}>
          <h2 className="text-lg font-extrabold">{pick(config.addLabel, language)}</h2>
          <button type="button" onClick={onClose} className="nb-btn nb-btn-ghost" style={{ padding: '.4rem .7rem' }}><FaTimes /></button>
        </div>
        <div className="p-5">
          <p className="nb-muted text-xs mb-4">{ui.pointsRule}</p>
          <ItemFormBody config={config} form={form} setForm={setForm} tab={tab} />
        </div>
        <div className="p-5 border-t flex flex-wrap items-center justify-end gap-3 sticky bottom-0" style={{ borderColor: 'var(--app-border)', background: 'var(--app-surface)', borderRadius: '0 0 1.5rem 1.5rem' }}>
          {error && <span className="text-sm mr-auto" style={{ color: '#ef4444' }}>{error}</span>}
          <button type="button" className="nb-btn nb-btn-ghost" onClick={onClose}>{ui.cancel}</button>
          <button type="submit" className="nb-btn nb-btn-primary" disabled={saving}>{saving ? ui.submitting : ui.submit}</button>
        </div>
      </form>
    </div>
  );
}
