// One place for the public contact details / links of nearbyme.lk.
// Fill the empty values here (or set the matching VITE_ variables in client/.env.local) and they
// appear everywhere: footer, FAQ "Contact Support", About page.
const env = import.meta.env;

export const SITE = {
  name: 'nearbyme.lk',
  tagline: "Sri Lanka's Premier Travel & Lifestyle Platform",
  email: env.VITE_CONTACT_EMAIL || 'nearbyme.lk@gmail.com',
  phone: env.VITE_CONTACT_PHONE || '',          // e.g. '+94 77 123 4567'
  whatsapp: env.VITE_CONTACT_WHATSAPP || env.VITE_CONTACT_PHONE || '',   // WhatsApp number (digits, with country code)
  address: env.VITE_CONTACT_ADDRESS || 'Homagama, Colombo Rd',
  foundedYear: env.VITE_FOUNDED_YEAR || '2026',
  company: {
    name: env.VITE_COMPANY_NAME || 'Novex Foxter (Pvt) Ltd',
    url: env.VITE_COMPANY_URL || ''             // e.g. 'https://novexfoxter.com'
  },
  social: {
    facebook: env.VITE_FACEBOOK_PAGE_URL || '',
    instagram: env.VITE_INSTAGRAM_URL || '',
    tiktok: env.VITE_TIKTOK_URL || '',
    youtube: env.VITE_YOUTUBE_URL || '',
    x: env.VITE_X_URL || '',
    threads: env.VITE_THREADS_URL || '',
    linkedin: env.VITE_LINKEDIN_URL || ''
  }
};

export const phoneDigits = (value) => String(value || '').replace(/[^\d]/g, '').replace(/^0/, '94');
export const telHref = (value) => `tel:+${phoneDigits(value)}`;
export const whatsappHref = (value, text = '') => `https://wa.me/${phoneDigits(value)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const mailHref = (subject = '', body = '') => {
  const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join('&');
  return `mailto:${SITE.email}${q ? `?${q}` : ''}`;
};
