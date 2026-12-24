import React, { useState } from 'react';
import { FaUserLock } from 'react-icons/fa';
import useLang from '../utils/useLang';

const KEY = 'nb_age_verified';
export const isAgeVerified = () => sessionStorage.getItem(KEY) === 'true';

// Works with a date of birth OR a Sri Lankan NIC number (old 9 digits + V/X, or new 12 digits).
const ageFromNic = (nicRaw) => {
  const nic = String(nicRaw || '').trim().toUpperCase();
  let year; let days;
  if (/^\d{9}[VX]$/.test(nic)) { year = 1900 + Number(nic.slice(0, 2)); days = Number(nic.slice(2, 5)); }
  else if (/^\d{12}$/.test(nic)) { year = Number(nic.slice(0, 4)); days = Number(nic.slice(4, 7)); }
  else return null;
  if (days > 500) days -= 500; // female NICs add 500
  if (days < 1 || days > 366) return null;
  const birth = new Date(Date.UTC(year, 0, days));
  return Number.isNaN(birth.getTime()) ? null : birth;
};

const yearsSince = (birth) => {
  const now = new Date();
  let age = now.getFullYear() - birth.getUTCFullYear();
  const m = now.getMonth() - birth.getUTCMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getUTCDate())) age -= 1;
  return age;
};

export default function AgeGate({ onVerified, onBack }) {
  const { ui } = useLang();
  const [dob, setDob] = useState('');
  const [nic, setNic] = useState('');
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');

  const verify = () => {
    setError('');
    if (!ok) return setError(ui.ageNeedConfirm);
    let birth = null;
    if (dob) birth = new Date(`${dob}T00:00:00Z`);
    else if (nic) birth = ageFromNic(nic);
    if (!birth || Number.isNaN(birth.getTime()) || birth > new Date()) return setError(ui.ageInvalid);
    if (yearsSince(birth) < 18) return setError(ui.ageUnder);
    sessionStorage.setItem(KEY, 'true');
    onVerified?.();
  };

  return (
    <div className="max-w-md mx-auto nb-surface p-6 text-center">
      <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-2xl nb-accent-bg mb-4"><FaUserLock /></div>
      <h2 className="text-xl font-extrabold mb-2">{ui.ageTitle}</h2>
      <p className="nb-muted text-sm mb-5">{ui.ageDesc}</p>
      <div className="text-left space-y-3">
        <div><label className="nb-label">{ui.ageDob}</label><input type="date" className="nb-input" value={dob} max={new Date().toISOString().slice(0, 10)} onChange={(e) => { setDob(e.target.value); setNic(''); }} /></div>
        <div><label className="nb-label">{ui.ageNic}</label><input className="nb-input" value={nic} placeholder="200012345678 / 901234567V" onChange={(e) => { setNic(e.target.value); setDob(''); }} /></div>
        <label className="flex items-start gap-2 text-sm cursor-pointer">
          <input type="checkbox" className="nb-check mt-0.5" checked={ok} onChange={(e) => setOk(e.target.checked)} />
          <span>{ui.ageConfirm}</span>
        </label>
      </div>
      {error && <p className="text-sm mt-3" style={{ color: '#ef4444' }}>{error}</p>}
      <div className="flex gap-2 mt-5 justify-center">
        {onBack && <button type="button" className="nb-btn nb-btn-ghost" onClick={onBack}>{ui.ageBack}</button>}
        <button type="button" className="nb-btn nb-btn-primary" onClick={verify}>{ui.ageVerify}</button>
      </div>
    </div>
  );
}
