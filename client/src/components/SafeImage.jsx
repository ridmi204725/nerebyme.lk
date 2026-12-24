import React, { useEffect, useMemo, useState } from 'react';
import { FaImage } from 'react-icons/fa';
import { mediaUrl, imageFallbacks } from '../utils/media';

// Picks the picture address to show. If it fails to load it silently tries the alternative
// addresses (Google Drive has several) and finally reports `failed` so a placeholder is shown.
export const useResilientImage = (src) => {
  const candidates = useMemo(() => {
    const first = mediaUrl(src);
    return first ? [first, ...imageFallbacks(src)] : [];
  }, [src]);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { setAttempt(0); }, [src]);
  return {
    url: candidates[attempt] || '',
    failed: !candidates.length || attempt >= candidates.length,
    onError: () => setAttempt((n) => n + 1)
  };
};

export const ImagePlaceholder = ({ className = '', label = '' }) => (
  <div className={`nb-img-missing ${className}`} role="img" aria-label={label || 'Image unavailable'}>
    <FaImage />
  </div>
);

// <img> that works for uploaded files AND pasted links, and never shows a broken-image icon
export default function SafeImage({ src, alt = '', className = '', placeholderClassName = '', onError: callerOnError, ...rest }) {
  const { url, failed, onError } = useResilientImage(src);
  if (failed) return <ImagePlaceholder className={placeholderClassName || className} label={alt} />;
  return <img src={url} alt={alt} className={className} onError={(event) => { onError(); callerOnError?.(event); }} referrerPolicy="no-referrer" loading="lazy" {...rest} />;
}
