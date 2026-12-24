import React, { useRef, useState } from 'react';
import { FaCloudUploadAlt, FaTimes, FaPlay, FaPlus } from 'react-icons/fa';
import useLang from '../utils/useLang';
import { mediaUrl, uploadFiles, guessMediaType, normalizeImageUrl, imageFallbacks, testImageLoads } from '../utils/media';
import SafeImage from './SafeImage';

/**
 * value: [{ type: 'image'|'video', url, caption? }]
 * kind: 'image' (photos only) | 'both' (photos + videos)
 * single: only one item (title image)
 */
export default function MediaUploader({ value = [], onChange, kind = 'both', single = false, max = 30, withCaption = false }) {
  const { ui, L } = useLang();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [link, setLink] = useState('');

  const accept = kind === 'image' ? 'image/*' : 'image/*,video/*';

  const LIMIT_TXT = {
    en: `Maximum ${max} files allowed.`,
    si: `උපරිම ගොනු ${max} කට පමණක් අවසර ඇත.`,
    ta: `அதிகபட்சம் ${max} கோப்புகள் மட்டுமே அனுமதிக்கப்படும்.`
  };
  const full = !single && value.length >= max;

  const push = (items) => {
    const next = single ? items.slice(-1) : [...value, ...items].slice(0, max);
    onChange(next);
  };

  const handleFiles = async (e) => {
    let files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError('');
    if (!single) {
      const room = max - value.length;
      if (room <= 0) { setError(L(LIMIT_TXT)); if (inputRef.current) inputRef.current.value = ''; return; }
      if (files.length > room) { files = files.slice(0, room); setError(L(LIMIT_TXT)); }
    }
    setBusy(true);
    try {
      const uploaded = await uploadFiles(files);
      push(uploaded.map((u) => ({ type: u.type, url: u.url, caption: '' })));
    } catch (err) {
      setError(err.response?.data?.message || ui.uploadFailed);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const NOT_IMAGE_TXT = {
    en: 'This link is not a direct picture, so it cannot be shown. Open the picture, right-click it, choose "Copy image address" and paste that link here — or upload the file.',
    si: 'මෙම සබැඳිය කෙලින්ම පින්තූරයකට නොවන නිසා පෙන්විය නොහැක. පින්තූරය විවෘත කර, right-click කර "Copy image address" තෝරා ඒ සබැඳිය මෙහි paste කරන්න — නැත්නම් ගොනුව upload කරන්න.',
    ta: 'இந்த இணைப்பு நேரடிப் படம் அல்ல, எனவே காட்ட முடியாது. படத்தைத் திறந்து, right-click செய்து "Copy image address" தேர்ந்தெடுத்து அந்த இணைப்பை இங்கே ஒட்டவும் — அல்லது கோப்பைப் பதிவேற்றவும்.'
  };

  const addLink = async () => {
    const raw = link.trim();
    if (!raw) return;
    if (full) { setError(L(LIMIT_TXT)); return; }
    setError('');
    const type = kind === 'image' ? 'image' : guessMediaType(raw);
    if (type === 'image') {
      // make sure the pasted link REALLY shows a picture before it is saved
      const url = normalizeImageUrl(raw);
      setBusy(true);
      const candidates = [mediaUrl(url), ...imageFallbacks(raw)];
      let ok = false;
      for (const c of candidates) { if (await testImageLoads(c)) { ok = true; break; } }
      setBusy(false);
      if (!ok) { setError(L(NOT_IMAGE_TXT)); return; }
      push([{ type, url, caption: '' }]);
    } else {
      push([{ type, url: raw, caption: '' }]);
    }
    setLink('');
  };

  const removeAt = (i) => onChange(value.filter((_, idx) => idx !== i));
  const setCaption = (i, caption) => onChange(value.map((m, idx) => (idx === i ? { ...m, caption } : m)));

  return (
    <div>
      {value.length > 0 && (
        <div className="nb-media-grid mb-3">
          {value.map((m, i) => (
            <div key={`${m.url}-${i}`}>
              <div className="nb-media-tile" style={{ cursor: 'default' }}>
                {m.type === 'video' && !/youtube|youtu\.be|vimeo/i.test(m.url)
                  ? <video src={mediaUrl(m.url)} muted preload="metadata" />
                  : m.type === 'video'
                    ? <div className="w-full h-full flex items-center justify-center nb-muted"><FaPlay /></div>
                    : <SafeImage src={m.url} alt="" />}
                {m.type === 'video' && <span className="nb-media-badge">VIDEO</span>}
                <button type="button" onClick={() => removeAt(i)} title={ui.remove}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center text-xs">
                  <FaTimes />
                </button>
              </div>
              {withCaption && (
                <input className="nb-input mt-1.5" style={{ padding: '.35rem .6rem', fontSize: '.75rem' }} placeholder={ui.caption}
                  value={m.caption || ''} onChange={(e) => setCaption(i, e.target.value)} />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2 items-center">
        <input ref={inputRef} type="file" accept={accept} multiple={!single} onChange={handleFiles} style={{ display: 'none' }} />
        <button type="button" className="nb-btn nb-btn-ghost" disabled={busy || full} onClick={() => inputRef.current?.click()}>
          <FaCloudUploadAlt /> {busy ? ui.uploading : ui.upload}
        </button>
        {!single && <span className="nb-chip nb-chip-static" style={{ fontSize: '.7rem' }}>{value.length}/{max}</span>}
        <span className="nb-muted text-xs">{ui.pasteLink}</span>
        <input className="nb-input" style={{ flex: '1 1 14rem', width: 'auto' }} placeholder="https://..." value={link}
          onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLink(); } }} />
        <button type="button" className="nb-btn nb-btn-primary" disabled={full} onClick={addLink}><FaPlus /> {ui.addLink}</button>
      </div>
      {error && <p className="text-xs mt-2" style={{ color: '#ef4444' }}>{error}</p>}
    </div>
  );
}
