import React, { useRef, useState } from 'react';
import { FaCloudUploadAlt } from 'react-icons/fa';
import { uploadFiles } from '../utils/media';

// "Upload photo" button for forms that used to accept only a pasted link.
// The picture is stored on the server (database) and its address is handed to onUploaded(url).
export default function UploadPhotoButton({ onUploaded, multiple = false, max = 5, label = 'Upload photo', className = '' }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onPick = async (e) => {
    let files = Array.from(e.target.files || []);
    if (inputRef.current) inputRef.current.value = '';
    if (!files.length) return;
    setError('');
    if (!multiple) files = files.slice(0, 1);
    else if (files.length > max) { files = files.slice(0, max); setError(`Maximum ${max} photos at a time.`); }
    setBusy(true);
    try {
      const uploaded = await uploadFiles(files);
      uploaded.filter((m) => m.type === 'image').forEach((m) => onUploaded(m.url));
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Upload failed. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <span className={`inline-flex flex-col gap-1 ${className}`}>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple={multiple} hidden onChange={onPick} />
      <button type="button" disabled={busy} onClick={() => inputRef.current?.click()}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white whitespace-nowrap cursor-pointer">
        <FaCloudUploadAlt /> {busy ? 'Uploading…' : label}
      </button>
      {error && <span className="text-[11px] text-rose-400">{error}</span>}
    </span>
  );
}
