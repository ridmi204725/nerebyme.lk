import { useEffect, useState } from 'react';
import { getTranslation } from './i18n';
import { pick } from './categoryConfig';

const readLang = () => {
  const v = localStorage.getItem('selectedLanguage') || localStorage.getItem('lang') || 'English';
  if (v === 'EN') return 'English';
  if (v === 'SI') return 'Sinhala';
  if (v === 'TA') return 'Tamil';
  return ['English', 'Sinhala', 'Tamil'].includes(v) ? v : 'English';
};

// Re-renders when the language switch in the top bar changes.
export default function useLang() {
  const [language, setLanguage] = useState(readLang);
  useEffect(() => {
    const sync = () => setLanguage(readLang());
    window.addEventListener('languageChange', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('languageChange', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const t = getTranslation(language);
  return { language, t, ui: t.ui, L: (v) => pick(v, language) };
}
