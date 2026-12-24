// client/src/utils/categoryConfig.js
// ─────────────────────────────────────────────────────────────────────────────
// ONE source of truth for every category: sub categories (used by filters, the
// "add" form and the admin editor), the category-specific fields, labels in
// English / Sinhala / Tamil, and how the values are displayed on cards and on
// the detail page.
// ─────────────────────────────────────────────────────────────────────────────

// tr(en, si, ta) -> translatable text
export const tr = (en, si, ta) => ({ en, si, ta });

export const langKey = (language) => (language === 'Sinhala' ? 'si' : language === 'Tamil' ? 'ta' : 'en');

// pick(textOrObject, language) -> string
export const pick = (value, language = 'English') => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  return value[langKey(language)] || value.en || '';
};

// o('Value', 'සිංහල', 'தமிழ்') -> option whose stored value is the English text
const o = (value, si, ta) => ({ value, label: tr(value, si || value, ta || value) });

// ── Shared option sets ───────────────────────────────────────────────────────
const SERVICE_TYPES = [
  o('Dine-in', 'ශාලාවේ අනුභව', 'உள்ளே உணவருந்த'), o('Takeaway', 'රැගෙන යාම', 'எடுத்துச் செல்ல'),
  o('Delivery', 'ගෙදරටම ගෙන්වීම', 'டெலிவரி'), o('Drive-through', 'ඩ්‍රයිව්-ත්‍රූ', 'டிரைவ்-த்ரூ'),
  o('Outdoor seating', 'එළිමහන් ආසන', 'வெளிப்புற இருக்கைகள்')
];
const MEAL_TIMES = [
  o('Breakfast', 'උදෑසන ආහාරය', 'காலை உணவு'), o('Lunch', 'දවල් ආහාරය', 'மதிய உணவு'),
  o('Dinner', 'රාත්‍රී ආහාරය', 'இரவு உணவு'), o('Late night', 'රාත්‍රී මැදියම', 'நள்ளிரவு')
];
const DIETARY = [
  o('Halal', 'හලාල්', 'ஹலால்'), o('Vegetarian', 'නිර්මාංශ', 'சைவம்'),
  o('Vegan', 'වීගන්', 'வீகன்'), o('Gluten-free', 'ග්ලූටන් රහිත', 'குளூட்டன் இல்லாத')
];
const GENERAL_FACILITIES = [
  o('Parking', 'වාහන නැවතුම්', 'வாகன நிறுத்தம்'), o('Air conditioning', 'වායු සමීකරණය', 'குளிரூட்டி'),
  o('WiFi', 'වයි-ෆයි', 'வைஃபை'), o('Wheelchair access', 'රෝද පුටු පහසුකම්', 'சக்கர நாற்காலி வசதி'),
  o('Kids area', 'ළමා ප්‍රදේශය', 'குழந்தைகள் பகுதி'), o('Reservations', 'වෙන්කිරීම්', 'முன்பதிவு')
];
const HOTEL_AMENITIES = [
  o('Swimming pool', 'පිහිනුම් තටාකය', 'நீச்சல் குளம்'), o('WiFi', 'වයි-ෆයි', 'வைஃபை'),
  o('Parking', 'වාහන නැවතුම්', 'வாகன நிறுத்தம்'), o('Restaurant', 'අවන්හල', 'உணவகம்'),
  o('Spa', 'ස්පා', 'ஸ்பா'), o('Gym', 'ව්‍යායාම ශාලාව', 'உடற்பயிற்சி கூடம்'),
  o('Air conditioning', 'වායු සමීකරණය', 'குளிரூட்டி'), o('Beach access', 'වෙරළට ඇතුල්වීම', 'கடற்கரை அணுகல்'),
  o('Airport pickup', 'ගුවන් තොටුපළ ප්‍රවාහනය', 'விமான நிலைய பிக்-அப்'), o('Breakfast included', 'උදෑසන ආහාරය ඇතුළත්', 'காலை உணவு உட்பட')
];

// Seat / ticket classes of a cinema (each class has its own price range)
export const TICKET_CLASS_PRESETS = [
  o('Odeon', 'ඔඩියන් (ඉදිරිපස)', 'ஓடியன் (முன்பகுதி)'),
  o('Balcony', 'බැල්කනිය', 'பால்கனி'),
  o('Box', 'බොක්ස්', 'பாக்ஸ்'),
  o('Premium / VIP', 'ප්‍රිමියම් / VIP', 'பிரீமியம் / VIP'),
  o('Recliner', 'රික්ලයිනර්', 'ரிக்ளைனர்'),
  o('Standard', 'සාමාන්‍ය', 'சாதாரண')
];

// ── Sub categories ───────────────────────────────────────────────────────────
const FOOD_SUBS = [
  o('Sri Lankan', 'ශ්‍රී ලාංකික', 'இலங்கை'), o('Indian', 'ඉන්දියානු', 'இந்தியன்'),
  o('Chinese', 'චීන', 'சீனம்'), o('Fast Food', 'ෆාස්ට් ෆුඩ්', 'துரித உணவு'),
  o('Short Eats', 'ෂෝට් ඊට්ස්', 'சிற்றுண்டி'), o('Pizza & Burgers', 'පීසා සහ බර්ගර්', 'பீட்சா & பர்கர்'),
  o('Kottu & Rice', 'කොත්තු සහ බත්', 'கொத்து & சோறு'), o('Beverages', 'බීම වර්ග', 'பானங்கள்'),
  o('Desserts', 'අතුරුපස', 'இனிப்பு வகைகள்'), o('Seafood', 'මුහුදු ආහාර', 'கடல் உணவு'),
  o('Healthy', 'සෞඛ්‍ය සම්පන්න', 'ஆரோக்கிய உணவு')
];

export const HOTEL_TYPE_OPTIONS = [o('Indoor', 'ඇතුළත', 'உட்புறம்'), o('Outdoor', 'එළිමහන', 'வெளிப்புறம்')];
export const HOTEL_TIER_OPTIONS = [o('Budget', 'අඩු පිරිවැය', 'குறைந்த செலவு'), o('Luxury', 'සුඛෝපභෝගී', 'சொகுசு')];

export const HOTEL_TREE = {
  Indoor: {
    Budget: [
      o('City Hostels / Backpackers', 'නගර නේවාසිකාගාර / බැක්පැකර්ස්', 'நகர விடுதிகள் / பேக்பேக்கர்ஸ்'),
      o('Guest Houses & Budget Hotels', 'ආගන්තුක නිවාස සහ අඩු මිල හෝටල්', 'விருந்தினர் இல்லங்கள் & குறைந்த விலை ஹோட்டல்கள்'),
      o('Homestays', 'හෝම්ස්ටේ', 'ஹோம்ஸ்டே')
    ],
    Luxury: [
      o('5-Star Business & City Hotels', 'තරු 5 ව්‍යාපාරික සහ නගර හෝටල්', '5-நட்சத்திர வணிக & நகர ஹோட்டல்கள்'),
      o('Boutique Hotels', 'බුටික් හෝටල්', 'பூட்டிக் ஹோட்டல்கள்'),
      o('Serviced Apartments', 'සේවා සහිත මහල් නිවාස', 'சேவை அடுக்குமாடி குடியிருப்புகள்')
    ]
  },
  Outdoor: {
    Budget: [
      o('Eco-Lodges / Tree Houses', 'පරිසර හිතකාමී නේවාසික / ගස් නිවාස', 'சூழல் தங்குமிடங்கள் / மரவீடுகள்'),
      o('Camping Sites & Glamping', 'කඳවුරු බැඳීමේ ස්ථාන සහ ග්ලැම්පින්', 'முகாம் தளங்கள் & கிளாம்பிங்'),
      o('Estate Bungalows', 'වතු බංගලා', 'தோட்ட பங்களாக்கள்')
    ],
    Luxury: [
      o('Wild Safari Lodges', 'වන සෆාරි නේවාසික', 'வனவிலங்கு சஃபாரி விடுதிகள்'),
      o('Hill Country Luxury Resorts', 'කඳුකර සුඛෝපභෝගී නිකේතන', 'மலைநாட்டு சொகுசு ரிசார்ட்டுகள்'),
      o('Beach Resorts & Villas', 'වෙරළ නිකේතන සහ විලා', 'கடற்கரை ரிசார்ட்டுகள் & வில்லாக்கள்')
    ]
  }
};
export const getHotelLeafOptions = (type, tier) => HOTEL_TREE[type]?.[tier] || [];

const ROOM_SUBS = [
  o('Standard', 'සාමාන්‍ය', 'ஸ்டாண்டர்டு'), o('Deluxe', 'ඩීලක්ස්', 'டீலக்ஸ்'),
  o('Apartment', 'මහල් නිවාසය', 'அடுக்குமாடி'), o('Annex', 'ඇනෙක්ස්', 'அனெக்ஸ்'),
  o('Single Room', 'තනි කාමරය', 'தனி அறை')
];

export const DAYOUT_GROUPS = [
  {
    id: 'Family', label: tr('Family', 'පවුල', 'குடும்பம்'),
    options: [
      o('Family - Family Parks', 'පවුල් උද්‍යාන', 'குடும்ப பூங்காக்கள்'),
      o('Family - Water Parks', 'ජල උද්‍යාන', 'நீர் பூங்காக்கள்'),
      o('Family - Wildlife & Zoo', 'වන ජීවී සහ සත්ත්වෝද්‍යාන', 'வனவிலங்கு & மிருகக்காட்சிசாலை'),
      o('Family - Beaches & Picnic', 'වෙරළ සහ විනෝද චාරිකා', 'கடற்கரை & சுற்றுலா'),
      o('Family - Adventure & Nature', 'ත්‍රාසජනක සහ සොබාදහම', 'சாகசம் & இயற்கை')
    ]
  },
  {
    id: 'Couple', label: tr('Couple', 'යුවල', 'தம்பதியர்'),
    options: [
      o('Couple - Romantic Places', 'ප්‍රේමණීය ස්ථාන', 'காதல் இடங்கள்'),
      o('Couple - Beaches & Sunset', 'වෙරළ සහ හිරු බැසීම', 'கடற்கரை & சூரிய அஸ்தமனம்'),
      o('Couple - Nature & Scenic', 'සොබාදහම සහ දර්ශන', 'இயற்கை & அழகிய காட்சிகள்'),
      o('Couple - Dining & Cafés', 'ආහාර සහ කැෆේ', 'உணவு & கஃபேக்கள்'),
      o('Couple - Staycation', 'ස්ටේකේෂන්', 'ஸ்டேகேஷன்')
    ]
  }
];

const TRAVEL_SUBS = [
  o('Historical & Heritage', 'ඓතිහාසික සහ උරුම', 'வரலாறு & பாரம்பரியம்'),
  o('Hill Country & Nature', 'කඳුකරය සහ සොබාදහම', 'மலைநாடு & இயற்கை'),
  o('Beaches & Water Sports', 'වෙරළ සහ ජල ක්‍රීඩා', 'கடற்கரை & நீர் விளையாட்டுகள்'),
  o('Wildlife & Safaris', 'වන ජීවී සහ සෆාරි', 'வனவிலங்கு & சஃபாரி'),
  o('Religious & Pilgrimage', 'ආගමික සහ වන්දනා', 'சமய & புனித யாத்திரை'),
  o('Adventure & Camping', 'ත්‍රාසජනක සහ කඳවුරු', 'சாகசம் & முகாம்'),
  o('Others', 'වෙනත්', 'மற்றவை')
];

const MOVIE_SUBS = [
  o('Scope Cinemas', 'ස්කොප් සිනමාහල්', 'ஸ்கோப் சினிமாஸ்'),
  o('EAP Films and Theatres', 'EAP චිත්‍රපට සහ සිනමාහල්', 'EAP பிலிம்ஸ் & தியேட்டர்ஸ்'),
  o('Ceylon Theatres / Majestic Cineplex', 'සිලෝන් තියටර්ස් / මැජෙස්ටික් සිනෙප්ලෙක්ස්', 'சிலோன் தியேட்டர்ஸ் / மஜெஸ்டிக் சினிப்ளெக்ஸ்'),
  o('PVR Cinemas', 'PVR සිනමාහල්', 'PVR சினிமாஸ்'),
  o('Others', 'වෙනත්', 'மற்றவை')
];

const FUNCTION_VENUE_SUBS = [
  o('Weddings', 'මංගල උත්සව', 'திருமணங்கள்'), o('Corporate Events', 'ආයතනික අවස්ථා', 'நிறுவன நிகழ்வுகள்'),
  o('Birthdays', 'උපන්දින', 'பிறந்தநாள்'), o('Parties', 'සාද', 'விருந்துகள்'),
  o('Conference Halls', 'සම්මන්ත්‍රණ ශාලා', 'மாநாட்டு மண்டபங்கள்')
];
const FUNCTION_TICKET_SUBS = [
  o('Concerts', 'ප්‍රසංග', 'கச்சேரிகள்'), o('Musical Shows', 'සංගීත සංදර්ශන', 'இசை நிகழ்ச்சிகள்'),
  o('Stage Plays', 'වේදිකා නාට්‍ය', 'மேடை நாடகங்கள்'), o('Festivals', 'උත්සව', 'திருவிழாக்கள்'),
  o('Exhibitions', 'ප්‍රදර්ශන', 'கண்காட்சிகள்')
];

const OFFER_SUBS = [
  o('Seasonal', 'සෘතුමය', 'பருவகால'), o('Bank Offers', 'බැංකු දීමනා', 'வங்கி சலுகைகள்'),
  o('Flash Sales', 'ෆ්ලෑෂ් සේල්', 'ஃபிளாஷ் விற்பனை')
];

const CLUB_SUBS = [
  o('Night Club', 'නයිට් ක්ලබ්', 'நைட் கிளப்'), o('Lounge & Bar', 'ලවුන්ජ් සහ බාර්', 'லவுஞ்ச் & பார்'),
  o('Rooftop Bar', 'ඉහළ මාළිගා බාර්', 'மேற்கூரை பார்'), o('Beach Club', 'වෙරළ ක්ලබ්', 'கடற்கரை கிளப்'),
  o('Live Music Venue', 'සජීවී සංගීත ස්ථානය', 'நேரடி இசை அரங்கு'), o('Karaoke & Pub', 'කැරෝකේ සහ පබ්', 'கரோக்கே & பப்')
];

const WEEKDAYS = [
  o('Mon', 'සඳුදා', 'திங்கள்'), o('Tue', 'අඟහරුවාදා', 'செவ்வாய்'), o('Wed', 'බදාදා', 'புதன்'),
  o('Thu', 'බ්‍රහස්පතින්දා', 'வியாழன்'), o('Fri', 'සිකුරාදා', 'வெள்ளி'),
  o('Sat', 'සෙනසුරාදා', 'சனி'), o('Sun', 'ඉරිදා', 'ஞாயிறு')
];

// ── Field helpers ────────────────────────────────────────────────────────────
// type: text | textarea | number | select | multi | range | bool | date | time | url
// flat: true  -> stored as a top-level Item attribute (old records keep working)
// mirrorPrice -> the minimum of the range is copied to item.price (admin table + old code)
const f = (key, type, label, extra = {}) => ({ key, type, label, ...extra });

const LKR_PER_PERSON = tr('per person', 'එක් අයෙකුට', 'ஒருவருக்கு');
const LKR_PER_NIGHT = tr('per night', 'රාත්‍රියකට', 'ஓர் இரவுக்கு');
const LKR = tr('LKR', 'රු.', 'ரூ.');

// ── The categories ───────────────────────────────────────────────────────────
export const CATEGORY_CONFIG = {
  'food-hub': {
    id: 'food-hub', apiCategory: 'food-hub', path: '/food-hub', detailPath: '/foodhub',
    accent: '#10b981', emoji: '🍽️',
    title: tr('Food Hub', 'ආහාර මධ්‍යස්ථානය', 'உணவு மையம்'),
    subtitle: tr('Discover top restaurants and dining spots.', 'හොඳම අවන්හල් සහ කෑම ස්ථාන සොයා ගන්න.', 'சிறந்த உணவகங்களையும் உணவு இடங்களையும் கண்டறியுங்கள்.'),
    addLabel: tr('Add Restaurant', 'අවන්හලක් එක් කරන්න', 'உணவகத்தைச் சேர்க்க'),
    nameLabel: tr('Restaurant name', 'අවන්හලේ නම', 'உணவகத்தின் பெயர்'),
    searchPlaceholder: tr('Search food or restaurant...', 'ආහාර හෝ අවන්හල සොයන්න...', 'உணவு அல்லது உணவகத்தைத் தேடுங்கள்...'),
    emptyText: tr('No restaurants found.', 'අවන්හල් හමු නොවීය.', 'உணவகங்கள் எதுவும் இல்லை.'),
    pointsHint: tr('Add a restaurant and earn a point', 'අවන්හලක් එක් කර ලකුණක් උපයන්න', 'உணவகத்தைச் சேர்த்து புள்ளி பெறுங்கள்'),
    aboutTitle: tr('About the restaurant', 'අවන්හල ගැන', 'உணவகம் பற்றி'),
    menuTitle: tr('Menu', 'ආහාර මෙනුව', 'உணவுப் பட்டியல்'),
    menuHint: tr('Add one or more photos of the menu.', 'මෙනුවේ ඡායාරූප එකක් හෝ කිහිපයක් එක් කරන්න.', 'மெனுவின் ஒன்று அல்லது பல படங்களைச் சேர்க்கவும்.'),
    reviewTitle: tr('Dined here?', 'මෙහි කෑවාද?', 'இங்கே சாப்பிட்டீர்களா?'),
    subCategories: FOOD_SUBS, defaultSub: 'Sri Lankan',
    fields: [
      f('pricePerPerson', 'range', tr('Price range per person', 'එක් අයෙකුට මිල පරාසය', 'ஒருவருக்கான விலை வரம்பு'), { unit: LKR_PER_PERSON, mirrorPrice: true, card: true, required: true }),
      f('cuisines', 'multi', tr('Cuisines served', 'ලබා දෙන ආහාර වර්ග', 'வழங்கப்படும் உணவு வகைகள்'), { options: FOOD_SUBS, card: true }),
      f('priceCategory', 'select', tr('Price tier', 'මිල මට්ටම', 'விலை நிலை'), { flat: true, options: [o('$', '$ (අඩු)', '$ (குறைவு)'), o('$$', '$$ (මධ්‍යම)', '$$ (நடுத்தரம்)'), o('$$$', '$$$ (ඉහළ)', '$$$ (உயர்வு)')] }),
      f('serviceTypes', 'multi', tr('Service options', 'සේවා විකල්ප', 'சேவை வகைகள்'), { options: SERVICE_TYPES, card: true }),
      f('mealTimes', 'multi', tr('Meal times', 'ආහාර වේලාවන්', 'உணவு நேரங்கள்'), { options: MEAL_TIMES }),
      f('dietary', 'multi', tr('Dietary options', 'ආහාර නීති', 'உணவு முறைகள்'), { options: DIETARY }),
      f('seatingCapacity', 'number', tr('Seating capacity', 'ආසන ධාරිතාව', 'இருக்கை எண்ணிக்கை'), {}),
      f('signatureDish', 'text', tr('Signature dish', 'විශේෂ ආහාරය', 'சிறப்பு உணவு'), {}),
      f('features', 'multi', tr('Facilities', 'පහසුකම්', 'வசதிகள்'), { options: GENERAL_FACILITIES })
    ]
  },

  hotels: {
    id: 'hotels', apiCategory: 'hotels', path: '/hotels', detailPath: '/hotels',
    accent: '#6366f1', emoji: '🏨', filterMode: 'hotel-tree',
    title: tr('Hotels', 'හෝටල්', 'ஹோட்டல்கள்'),
    subtitle: tr('Find the right stay for every budget.', 'සෑම අයවැයකටම ගැලපෙන නවාතැන සොයා ගන්න.', 'ஒவ்வொரு பட்ஜெட்டுக்கும் ஏற்ற தங்குமிடத்தைக் கண்டறியுங்கள்.'),
    addLabel: tr('Add Hotel', 'හෝටලයක් එක් කරන්න', 'ஹோட்டலைச் சேர்க்க'),
    nameLabel: tr('Hotel name', 'හෝටලයේ නම', 'ஹோட்டலின் பெயர்'),
    searchPlaceholder: tr('Search hotels...', 'හෝටල් සොයන්න...', 'ஹோட்டல்களைத் தேடுங்கள்...'),
    emptyText: tr('No hotels found.', 'හෝටල් හමු නොවීය.', 'ஹோட்டல்கள் எதுவும் இல்லை.'),
    pointsHint: tr('Add a hotel and earn a point', 'හෝටලයක් එක් කර ලකුණක් උපයන්න', 'ஹோட்டலைச் சேர்த்து புள்ளி பெறுங்கள்'),
    aboutTitle: tr('About this hotel', 'මෙම හෝටලය ගැන', 'இந்த ஹோட்டல் பற்றி'),
    menuTitle: tr('Packages & Rates', 'පැකේජ සහ ගාස්තු', 'தொகுப்புகள் & கட்டணங்கள்'),
    menuHint: tr('Add photos of your packages or rate card.', 'පැකේජ හෝ ගාස්තු පත්‍රයේ ඡායාරූප එක් කරන්න.', 'தொகுப்புகள் அல்லது கட்டண அட்டையின் படங்களைச் சேர்க்கவும்.'),
    reviewTitle: tr('Stayed here?', 'මෙහි නැවතුණාද?', 'இங்கே தங்கினீர்களா?'),
    subCategories: [], defaultSub: '',
    fields: [
      f('pricePerNight', 'range', tr('Price range per night', 'රාත්‍රියක මිල පරාසය', 'ஓர் இரவுக்கான விலை வரம்பு'), { unit: LKR_PER_NIGHT, mirrorPrice: true, card: true, required: true }),
      f('starClass', 'select', tr('Star class', 'තරු මට්ටම', 'நட்சத்திர நிலை'), { card: true, options: [o('Unrated', 'ශ්‍රේණිගත නැත', 'தரமிடப்படவில்லை'), o('1 Star', 'තරු 1', '1 நட்சத்திரம்'), o('2 Star', 'තරු 2', '2 நட்சத்திரம்'), o('3 Star', 'තරු 3', '3 நட்சத்திரம்'), o('4 Star', 'තරු 4', '4 நட்சத்திரம்'), o('5 Star', 'තරු 5', '5 நட்சத்திரம்')] }),
      f('roomCount', 'number', tr('Number of rooms', 'කාමර ගණන', 'அறைகளின் எண்ணிக்கை'), {}),
      f('weddingHosting', 'bool', tr('Weddings can be held here (wedding hall / venue)', 'මෙහි විවාහ උත්සව පැවැත්විය හැක (විවාහ ශාලාව)', 'இங்கே திருமணங்கள் நடத்தலாம் (திருமண மண்டபம்)'), { card: false }),
      f('weddingCapacity', 'number', tr('Wedding hall capacity (guests)', 'විවාහ ශාලා ධාරිතාව (අමුත්තන්)', 'திருமண மண்டப கொள்ளளவு (விருந்தினர்கள்)'), { showIf: { key: 'weddingHosting', value: true } }),
      f('checkInTime', 'time', tr('Check-in time', 'ඇතුල් වීමේ වේලාව', 'செக்-இன் நேரம்'), { flat: true }),
      f('checkOutTime', 'time', tr('Check-out time', 'පිටවීමේ වේලාව', 'செக்-அவுட் நேரம்'), { flat: true }),
      f('amenities', 'multi', tr('Amenities', 'පහසුකම්', 'வசதிகள்'), { options: HOTEL_AMENITIES, card: true }),
      f('roomTypes', 'tags', tr('Room types offered', 'ලබා දෙන කාමර වර්ග', 'வழங்கப்படும் அறை வகைகள்'), { flat: true, placeholder: tr('Deluxe, Family Suite...', 'ඩීලක්ස්, පවුල් කාමරය...', 'டீலக்ஸ், குடும்ப அறை...') }),
      f('policies', 'multi', tr('Policies', 'ප්‍රතිපත්ති', 'கொள்கைகள்'), { options: [o('Pets allowed', 'සුරතල් සතුන්ට අවසර', 'செல்லப்பிராணிகள் அனுமதி'), o('Couples welcome', 'යුවළයන්ට පිළිගැනේ', 'தம்பதியர் வரவேற்பு'), o('Free cancellation', 'නොමිලේ අවලංගු කිරීම', 'இலவச ரத்து')] })
    ]
  },

  rooms: {
    id: 'rooms', apiCategory: 'rooms', path: '/hotels', detailPath: '/hotels', ageRestricted: true,
    accent: '#ec4899', emoji: '🛏️',
    title: tr('Rooms', 'කාමර', 'அறைகள்'),
    subtitle: tr('Private rooms for rent (18+).', 'කුලියට කාමර (වයස 18+).', 'வாடகைக்கு அறைகள் (18+).'),
    addLabel: tr('Add Room', 'කාමරයක් එක් කරන්න', 'அறையைச் சேர்க்க'),
    nameLabel: tr('Room / property name', 'කාමරයේ / දේපළේ නම', 'அறை / சொத்தின் பெயர்'),
    searchPlaceholder: tr('Search rooms...', 'කාමර සොයන්න...', 'அறைகளைத் தேடுங்கள்...'),
    emptyText: tr('No rooms found.', 'කාමර හමු නොවීය.', 'அறைகள் எதுவும் இல்லை.'),
    pointsHint: tr('Add a room and earn a point', 'කාමරයක් එක් කර ලකුණක් උපයන්න', 'அறையைச் சேர்த்து புள்ளி பெறுங்கள்'),
    aboutTitle: tr('About this room', 'මෙම කාමරය ගැන', 'இந்த அறை பற்றி'),
    menuTitle: tr('Room packages', 'කාමර පැකේජ', 'அறை தொகுப்புகள்'),
    menuHint: tr('Add photos of the room packages / rate card.', 'කාමර පැකේජවල ඡායාරූප එක් කරන්න.', 'அறை தொகுப்புகளின் படங்களைச் சேர்க்கவும்.'),
    reviewTitle: tr('Stayed in this room?', 'මෙම කාමරයේ නැවතුණාද?', 'இந்த அறையில் தங்கினீர்களா?'),
    subCategories: ROOM_SUBS, defaultSub: 'Standard',
    fields: [
      f('pricePerNight', 'range', tr('Price range per night', 'රාත්‍රියක මිල පරාසය', 'ஓர் இரவுக்கான விலை வரம்பு'), { unit: LKR_PER_NIGHT, mirrorPrice: true, card: true, required: true }),
      f('bedType', 'select', tr('Bed type', 'ඇඳ වර්ගය', 'படுக்கை வகை'), { card: true, options: [o('Single', 'තනි', 'தனி'), o('Double', 'ද්විත්ව', 'இரட்டை'), o('Twin', 'ට්වින්', 'ட்வின்'), o('King', 'කිං', 'கிங்'), o('Bunk', 'බන්ක්', 'பங்க்')] }),
      f('beds', 'number', tr('Number of beds', 'ඇඳන් ගණන', 'படுக்கைகளின் எண்ணிக்கை'), {}),
      f('maxGuests', 'number', tr('Maximum guests', 'උපරිම අමුත්තන්', 'அதிகபட்ச விருந்தினர்கள்'), { card: true }),
      f('bathroom', 'select', tr('Bathroom', 'නාන කාමරය', 'குளியலறை'), { options: [o('Attached', 'අමුණා ඇත', 'இணைக்கப்பட்டது'), o('Shared', 'හවුල්', 'பகிரப்பட்டது')] }),
      f('minStay', 'select', tr('Minimum stay', 'අවම නවාතැන් කාලය', 'குறைந்தபட்ச தங்குதல்'), { options: [o('1 night', 'රාත්‍රී 1', '1 இரவு'), o('2 nights', 'රාත්‍රී 2', '2 இரவுகள்'), o('1 week', 'සතියක්', '1 வாரம்'), o('1 month', 'මාසයක්', '1 மாதம்')] }),
      f('facilities', 'multi', tr('Room facilities', 'කාමර පහසුකම්', 'அறை வசதிகள்'), { flat: true, card: true, options: [o('Air conditioning', 'වායු සමීකරණය', 'குளிரூட்டி'), o('Hot water', 'උණු වතුර', 'வெந்நீர்'), o('WiFi', 'වයි-ෆයි', 'வைஃபை'), o('TV', 'රූපවාහිනී', 'தொலைக்காட்சி'), o('Kitchen', 'කුස්සිය', 'சமையலறை'), o('Parking', 'වාහන නැවතුම්', 'வாகன நிறுத்தம்')] })
    ]
  },

  dayout: {
    id: 'dayout', apiCategory: 'dayout', path: '/dayout', detailPath: '/dayout',
    accent: '#f59e0b', emoji: '🏞️', filterMode: 'groups',
    title: tr('Dayout', 'දිනක විනෝදය', 'ஒரு நாள் உல்லாசம்'),
    subtitle: tr('Plan a perfect day out with family or your partner.', 'පවුලත් එක්ක හෝ සහකරුත් එක්ක පරිපූර්ණ දවසක් සැලසුම් කරන්න.', 'குடும்பம் அல்லது துணையுடன் சிறந்த ஒரு நாளைத் திட்டமிடுங்கள்.'),
    addLabel: tr('Add Dayout Place', 'ස්ථානයක් එක් කරන්න', 'இடத்தைச் சேர்க்க'),
    nameLabel: tr('Place name', 'ස්ථානයේ නම', 'இடத்தின் பெயர்'),
    searchPlaceholder: tr('Search places...', 'ස්ථාන සොයන්න...', 'இடங்களைத் தேடுங்கள்...'),
    emptyText: tr('No places found.', 'ස්ථාන හමු නොවීය.', 'இடங்கள் எதுவும் இல்லை.'),
    pointsHint: tr('Add a place and earn a point', 'ස්ථානයක් එක් කර ලකුණක් උපයන්න', 'இடத்தைச் சேர்த்து புள்ளி பெறுங்கள்'),
    aboutTitle: tr('About this place', 'මෙම ස්ථානය ගැන', 'இந்த இடம் பற்றி'),
    menuTitle: tr('Packages', 'පැකේජ', 'தொகுப்புகள்'),
    menuHint: tr('Add photos of the day-out packages and price list.', 'පැකේජ සහ මිල ලැයිස්තුවේ ඡායාරූප එක් කරන්න.', 'தொகுப்புகள் மற்றும் விலைப் பட்டியலின் படங்களைச் சேர்க்கவும்.'),
    reviewTitle: tr('Visited this place?', 'මෙම ස්ථානයට ගියාද?', 'இந்த இடத்திற்குச் சென்றீர்களா?'),
    subCategories: DAYOUT_GROUPS.flatMap((g) => g.options), groups: DAYOUT_GROUPS, defaultSub: 'Family - Family Parks',
    fields: [
      f('entranceFee', 'range', tr('Entrance fee per person', 'එක් අයෙකුට ප්‍රවේශ ගාස්තුව', 'ஒருவருக்கான நுழைவுக் கட்டணம்'), { unit: LKR_PER_PERSON, mirrorPrice: true, card: true, required: true }),
      f('bestFor', 'multi', tr('Best for', 'වඩාත් සුදුසු', 'மிகவும் ஏற்றது'), { card: true, options: [o('Families', 'පවුල්', 'குடும்பங்கள்'), o('Couples', 'යුවළයන්', 'தம்பதியர்'), o('Friends', 'මිතුරන්', 'நண்பர்கள்'), o('Kids', 'ළමයින්', 'குழந்தைகள்'), o('Groups', 'කණ්ඩායම්', 'குழுக்கள்')] }),
      f('activities', 'multi', tr('Activities', 'ක්‍රියාකාරකම්', 'செயல்பாடுகள்'), { flat: true, card: true, options: [o('Swimming', 'පිහිනීම', 'நீச்சல்'), o('Zipline', 'සිප්ලයින්', 'ஜிப்லைன்'), o('Boating', 'බෝට්ටු සවාරි', 'படகு சவாரி'), o('Picnic', 'විනෝද චාරිකා', 'சுற்றுலா'), o('ATV rides', 'ATV සවාරි', 'ATV சவாரி'), o('Kayaking', 'කයාකිං', 'கயாக்கிங்'), o('Camping', 'කඳවුරු බැඳීම', 'முகாமிடுதல்'), o('Horse riding', 'අශ්ව සවාරි', 'குதிரை சவாரி'), o('Spa & relax', 'ස්පා සහ විවේකය', 'ஸ்பா & ஓய்வு')] }),
      f('duration', 'select', tr('Recommended duration', 'නිර්දේශිත කාලය', 'பரிந்துரைக்கப்பட்ட நேரம்'), { options: [o('A few hours', 'පැය කිහිපයක්', 'சில மணி நேரம்'), o('Half day', 'අඩ දිනක්', 'அரை நாள்'), o('Full day', 'සම්පූර්ණ දිනයක්', 'முழு நாள்'), o('Overnight', 'රාත්‍රී නවාතැන', 'இரவு தங்குதல்')] }),
      f('dayoutPackagePrice', 'number', tr('Package price per person (LKR)', 'පැකේජ මිල එක් අයෙකුට (රු.)', 'தொகுப்பு விலை ஒருவருக்கு (ரூ.)'), { flat: true }),
      f('mealsIncluded', 'bool', tr('Meals included in package', 'පැකේජයට ආහාර ඇතුළත්', 'தொகுப்பில் உணவு உட்பட'), {}),
      f('facilities', 'multi', tr('Facilities', 'පහසුකම්', 'வசதிகள்'), { options: GENERAL_FACILITIES, flat: true })
    ]
  },

  travel: {
    id: 'travel', apiCategory: 'travel', path: '/travel', detailPath: '/travel',
    accent: '#3b82f6', emoji: '✈️',
    title: tr('Travel', 'සංචාර', 'பயணம்'),
    subtitle: tr('Destinations, tours and travel packages.', 'ගමනාන්ත, චාරිකා සහ සංචාරක පැකේජ.', 'இடங்கள், சுற்றுலாக்கள் மற்றும் பயணத் தொகுப்புகள்.'),
    addLabel: tr('Add Destination', 'ගමනාන්තයක් එක් කරන්න', 'இடத்தைச் சேர்க்க'),
    nameLabel: tr('Destination / tour name', 'ගමනාන්තයේ / චාරිකාවේ නම', 'இடம் / சுற்றுலாவின் பெயர்'),
    searchPlaceholder: tr('Search destinations...', 'ගමනාන්ත සොයන්න...', 'இடங்களைத் தேடுங்கள்...'),
    emptyText: tr('No destinations found.', 'ගමනාන්ත හමු නොවීය.', 'இடங்கள் எதுவும் இல்லை.'),
    pointsHint: tr('Add a destination and earn a point', 'ගමනාන්තයක් එක් කර ලකුණක් උපයන්න', 'இடத்தைச் சேர்த்து புள்ளி பெறுங்கள்'),
    aboutTitle: tr('About this destination', 'මෙම ගමනාන්තය ගැන', 'இந்த இடம் பற்றி'),
    menuTitle: tr('Tour packages', 'චාරිකා පැකේජ', 'சுற்றுலாத் தொகுப்புகள்'),
    menuHint: tr('Add photos of tour packages / itineraries.', 'චාරිකා පැකේජ / ගමන් සැලසුම් ඡායාරූප එක් කරන්න.', 'சுற்றுலாத் தொகுப்புகள் / பயணத் திட்டங்களின் படங்களைச் சேர்க்கவும்.'),
    reviewTitle: tr('Travelled here?', 'මෙහි ගියාද?', 'இங்கே பயணம் செய்தீர்களா?'),
    subCategories: TRAVEL_SUBS, defaultSub: 'Others',
    fields: [
      f('pricePerPerson', 'range', tr('Price range per person', 'එක් අයෙකුට මිල පරාසය', 'ஒருவருக்கான விலை வரம்பு'), { unit: LKR_PER_PERSON, mirrorPrice: true, card: true }),
      f('tripType', 'select', tr('Trip type', 'ගමන් වර්ගය', 'பயண வகை'), { card: true, options: [o('Day trip', 'දින චාරිකාව', 'ஒரு நாள் பயணம்'), o('Multi-day tour', 'දින කිහිපයක චාරිකාව', 'பல நாள் சுற்றுலா'), o('Tour package', 'චාරිකා පැකේජය', 'சுற்றுலாத் தொகுப்பு'), o('Transport only', 'ප්‍රවාහනය පමණි', 'போக்குவரத்து மட்டும்')] }),
      f('durationDays', 'number', tr('Duration (days)', 'කාලය (දින)', 'கால அளவு (நாட்கள்)'), { card: true }),
      f('groupType', 'select', tr('Group type', 'කණ්ඩායම් වර්ගය', 'குழு வகை'), { options: [o('Private', 'පෞද්ගලික', 'தனிப்பட்ட'), o('Group', 'කණ්ඩායම්', 'குழு'), o('Both', 'දෙකම', 'இரண்டும்')] }),
      f('difficulty', 'select', tr('Difficulty', 'දුෂ්කරතාව', 'கடினத்தன்மை'), { options: [o('Easy', 'පහසු', 'எளிது'), o('Moderate', 'මධ්‍යම', 'நடுத்தரம்'), o('Hard', 'දුෂ්කර', 'கடினம்')] }),
      f('included', 'multi', tr('What is included', 'ඇතුළත් දේ', 'உட்பட்டவை'), { options: [o('Transport', 'ප්‍රවාහනය', 'போக்குவரத்து'), o('Guide', 'ගයිඩ්', 'வழிகாட்டி'), o('Meals', 'ආහාර', 'உணவு'), o('Accommodation', 'නවාතැන්', 'தங்குமிடம்'), o('Entrance tickets', 'ප්‍රවේශ පත්‍ර', 'நுழைவுச் சீட்டுகள்'), o('Insurance', 'රක්ෂණය', 'காப்பீடு')] }),
      f('bestSeason', 'text', tr('Best season to visit', 'සංචාරයට හොඳම කාලය', 'செல்ல சிறந்த பருவம்'), {}),
      f('startingPoint', 'text', tr('Starting point', 'ආරම්භක ස්ථානය', 'தொடக்கப் புள்ளி'), {})
    ]
  },

  'movie-theater': {
    id: 'movie-theater', apiCategory: 'movie-theater', path: '/movie-theaters', detailPath: '/movie-theater',
    accent: '#f97316', emoji: '🎬', tabField: 'movieType',
    tabs: [
      { id: 'public', label: tr('Public Cinemas', 'ප්‍රසිද්ධ සිනමාහල්', 'பொது திரையரங்குகள்') },
      { id: 'private', label: tr('Private Screenings', 'පෞද්ගලික දර්ශන', 'தனியார் திரையிடல்கள்') }
    ],
    title: tr('Movie Theaters', 'සිනමාහල්', 'திரையரங்குகள்'),
    subtitle: tr('Cinemas, now showing and private screenings.', 'සිනමාහල්, දැන් දර්ශනය වන චිත්‍රපට සහ පෞද්ගලික දර්ශන.', 'திரையரங்குகள், தற்போது திரையிடப்படுபவை மற்றும் தனியார் திரையிடல்கள்.'),
    addLabel: tr('Add Theater', 'සිනමාහලක් එක් කරන්න', 'திரையரங்கைச் சேர்க்க'),
    nameLabel: tr('Theater name', 'සිනමාහලේ නම', 'திரையரங்கின் பெயர்'),
    searchPlaceholder: tr('Search theaters or movies...', 'සිනමාහල් හෝ චිත්‍රපට සොයන්න...', 'திரையரங்குகள் அல்லது படங்களைத் தேடுங்கள்...'),
    emptyText: tr('No theaters found.', 'සිනමාහල් හමු නොවීය.', 'திரையரங்குகள் எதுவும் இல்லை.'),
    pointsHint: tr('Add a theater and earn a point', 'සිනමාහලක් එක් කර ලකුණක් උපයන්න', 'திரையரங்கைச் சேர்த்து புள்ளி பெறுங்கள்'),
    aboutTitle: tr('About this theater', 'මෙම සිනමාහල ගැන', 'இந்த திரையரங்கம் பற்றி'),
    menuTitle: tr('Show times & price list', 'දර්ශන වේලාවන් සහ මිල ලැයිස්තුව', 'காட்சி நேரங்கள் & விலைப் பட்டியல்'),
    menuHint: tr('Add photos of show times, posters or ticket prices.', 'දර්ශන වේලාවන්, පෝස්ටර් හෝ ටිකට් මිල ඡායාරූප එක් කරන්න.', 'காட்சி நேரங்கள், சுவரொட்டிகள் அல்லது டிக்கெட் விலைகளின் படங்களைச் சேர்க்கவும்.'),
    reviewTitle: tr('Watched a movie here?', 'මෙහි චිත්‍රපටයක් බැලුවාද?', 'இங்கே படம் பார்த்தீர்களா?'),
    subCategories: MOVIE_SUBS, defaultSub: 'Others',
    fields: [
      f('ticketPrice', 'range', tr('Overall ticket price range (lowest – highest)', 'සමස්ත ටිකට් මිල පරාසය (අඩුම – වැඩිම)', 'ஒட்டுமொத்த டிக்கெட் விலை வரம்பு (குறைந்த – அதிக)'), { unit: tr('per ticket', 'ටිකට් පතකට', 'ஒரு டிக்கெட்டுக்கு'), mirrorPrice: true, mirrorFlat: 'ticketPrice', card: true, required: true }),
      f('ticketClasses', 'classes', tr('Ticket classes & prices (Odeon, Balcony, Box…)', 'ටිකට් පන්ති සහ මිල (ඔඩියන්, බැල්කනි, බොක්ස්…)', 'டிக்கெட் வகுப்புகள் & விலைகள் (ஓடியன், பால்கனி, பாக்ஸ்…)'), { unit: tr('per ticket', 'ටිකට් පතකට', 'ஒரு டிக்கெட்டுக்கு'), presets: TICKET_CLASS_PRESETS }),
      f('boxAvailable', 'bool', tr('Box seats available', 'බොක්ස් ආසන තිබේ', 'பாக்ஸ் இருக்கைகள் உள்ளன'), { card: false }),
      f('screenType', 'select', tr('Screen type', 'තිර වර්ගය', 'திரை வகை'), { flat: true, card: true, options: [o('2D/3D', '2D/3D', '2D/3D'), o('2D', '2D', '2D'), o('3D', '3D', '3D'), o('IMAX', 'IMAX', 'IMAX'), o('4DX', '4DX', '4DX'), o('Dolby Atmos', 'ඩොල්බි ඇට්මෝස්', 'டால்பி அட்மாஸ்')] }),
      f('screens', 'number', tr('Number of screens', 'තිර ගණන', 'திரைகளின் எண்ணிக்கை'), {}),
      f('seatCapacity', 'number', tr('Seat capacity', 'ආසන ධාරිතාව', 'இருக்கை கொள்ளளவு'), { flat: true }),
      f('currentlyScreening', 'text', tr('Now showing (movie names)', 'දැන් දර්ශනය වන චිත්‍රපට', 'தற்போது திரையிடப்படும் படங்கள்'), { flat: true, card: true }),
      f('facilities', 'multi', tr('Facilities', 'පහසුකම්', 'வசதிகள்'), { flat: true, options: [o('Air conditioning', 'වායු සමීකරණය', 'குளிரூட்டி'), o('Parking', 'වාහන නැවතුම්', 'வாகன நிறுத்தம்'), o('Dolby sound', 'ඩොල්බි ශබ්දය', 'டால்பி ஒலி'), o('Food court', 'ආහාර ශාලාව', 'உணவு அரங்கு'), o('Recliner seats', 'සැහැල්ලු පුටු', 'சாய்வு இருக்கைகள்'), o('Balcony', 'බැල්කනිය', 'பால்கனி'), o('Box seats', 'බොක්ස් ආසන', 'பாக்ஸ் இருக்கைகள்'), o('VIP / Premium seats', 'VIP / ප්‍රිමියම් ආසන', 'VIP / பிரீமியம் இருக்கைகள்'), o('Wheelchair access', 'රෝද පුටු පහසුකම්', 'சக்கர நாற்காலி வசதி'), o('Online booking', 'මාර්ගගත වෙන්කිරීම', 'ஆன்லைன் முன்பதிவு')] }),
      f('bookingUrl', 'url', tr('Online booking link', 'මාර්ගගත වෙන්කිරීමේ සබැඳිය', 'ஆன்லைன் முன்பதிவு இணைப்பு'), { flat: true }),
      f('privateRental', 'range', tr('Private screening price', 'පෞද්ගලික දර්ශන මිල', 'தனியார் திரையிடல் விலை'), { unit: tr('per show', 'දර්ශනයකට', 'ஒரு காட்சிக்கு'), showIf: { key: 'movieType', value: 'private', flat: true } })
    ]
  },

  functions: {
    id: 'functions', apiCategory: 'functions', path: '/functions', detailPath: '/functions',
    accent: '#a855f7', emoji: '🎉', tabField: 'functionType',
    tabs: [
      { id: 'venue_booking', label: tr('Venue Booking', 'ශාලා වෙන්කිරීම', 'மண்டப முன்பதிவு'), subs: FUNCTION_VENUE_SUBS },
      { id: 'event_tickets', label: tr('Event Tickets', 'උත්සව ටිකට්', 'நிகழ்வு டிக்கெட்டுகள்'), subs: FUNCTION_TICKET_SUBS }
    ],
    title: tr('Functions & Events', 'උත්සව සහ අවස්ථා', 'விழாக்கள் & நிகழ்வுகள்'),
    subtitle: tr('Halls, venues and event tickets.', 'ශාලා, ස්ථාන සහ උත්සව ටිකට්.', 'மண்டபங்கள், இடங்கள் மற்றும் நிகழ்வு டிக்கெட்டுகள்.'),
    addLabel: tr('Add Venue / Event', 'ස්ථානයක් / උත්සවයක් එක් කරන්න', 'இடம் / நிகழ்வைச் சேர்க்க'),
    nameLabel: tr('Venue or event name', 'ස්ථානයේ හෝ උත්සවයේ නම', 'இடம் அல்லது நிகழ்வின் பெயர்'),
    searchPlaceholder: tr('Search venues or events...', 'ස්ථාන හෝ උත්සව සොයන්න...', 'இடங்கள் அல்லது நிகழ்வுகளைத் தேடுங்கள்...'),
    emptyText: tr('No venues or events found.', 'ස්ථාන හෝ උත්සව හමු නොවීය.', 'இடங்கள் அல்லது நிகழ்வுகள் எதுவும் இல்லை.'),
    pointsHint: tr('Add a venue and earn a point', 'ස්ථානයක් එක් කර ලකුණක් උපයන්න', 'இடத்தைச் சேர்த்து புள்ளி பெறுங்கள்'),
    aboutTitle: tr('About this venue / event', 'මෙම ස්ථානය / උත්සවය ගැන', 'இந்த இடம் / நிகழ்வு பற்றி'),
    menuTitle: tr('Packages', 'පැකේජ', 'தொகுப்புகள்'),
    menuHint: tr('Add photos of hall packages, catering or ticket prices.', 'ශාලා පැකේජ, ආහාර සේවා හෝ ටිකට් මිල ඡායාරූප එක් කරන්න.', 'மண்டபத் தொகுப்புகள், உணவு சேவை அல்லது டிக்கெட் விலைகளின் படங்களைச் சேர்க்கவும்.'),
    reviewTitle: tr('Attended here?', 'මෙහි සහභාගී වුණාද?', 'இங்கே கலந்துகொண்டீர்களா?'),
    subCategories: [...FUNCTION_VENUE_SUBS, ...FUNCTION_TICKET_SUBS], defaultSub: 'Weddings',
    fields: [
      f('hallRent', 'range', tr('Hall rent range', 'ශාලා කුලී පරාසය', 'மண்டப வாடகை வரம்பு'), { unit: tr('per event', 'උත්සවයකට', 'ஒரு நிகழ்வுக்கு'), mirrorPrice: true, card: true, showIf: { key: 'functionType', value: 'venue_booking', flat: true, defaultMatch: true } }),
      f('ticketPrice', 'range', tr('Ticket price range', 'ටිකට් මිල පරාසය', 'டிக்கெட் விலை வரம்பு'), { unit: tr('per ticket', 'ටිකට් පතකට', 'ஒரு டிக்கெட்டுக்கு'), mirrorPrice: true, card: true, showIf: { key: 'functionType', value: 'event_tickets', flat: true } }),
      f('capacity', 'number', tr('Capacity (guests)', 'ධාරිතාව (අමුත්තන්)', 'கொள்ளளவு (விருந்தினர்கள்)'), { flat: true, card: true }),
      f('venueStyle', 'select', tr('Hall type', 'ශාලා වර්ගය', 'மண்டப வகை'), { options: [o('Indoor', 'ඇතුළත', 'உட்புறம்'), o('Outdoor', 'එළිමහන', 'வெளிப்புறம்'), o('Indoor & Outdoor', 'ඇතුළත සහ එළිමහන', 'உட்புறம் & வெளிப்புறம்')], showIf: { key: 'functionType', value: 'venue_booking', flat: true, defaultMatch: true } }),
      f('eventDate', 'date', tr('Event date', 'උත්සව දිනය', 'நிகழ்வு தேதி'), { card: true, showIf: { key: 'functionType', value: 'event_tickets', flat: true } }),
      f('eventTime', 'time', tr('Start time', 'ආරම්භක වේලාව', 'தொடக்க நேரம்'), { showIf: { key: 'functionType', value: 'event_tickets', flat: true } }),
      f('organizer', 'text', tr('Organizer', 'සංවිධායක', 'ஏற்பாட்டாளர்'), { showIf: { key: 'functionType', value: 'event_tickets', flat: true } }),
      f('ticketLink', 'url', tr('Ticket booking link', 'ටිකට් වෙන්කිරීමේ සබැඳිය', 'டிக்கெட் முன்பதிவு இணைப்பு'), { showIf: { key: 'functionType', value: 'event_tickets', flat: true } }),
      f('facilities', 'multi', tr('Facilities', 'පහසුකම්', 'வசதிகள்'), { flat: true, options: [o('Air conditioning', 'වායු සමීකරණය', 'குளிரூட்டி'), o('Parking', 'වාහන නැවතුම්', 'வாகன நிறுத்தம்'), o('Catering', 'ආහාර සැපයීම', 'உணவு வழங்கல்'), o('Stage', 'වේදිකාව', 'மேடை'), o('Sound system', 'ශබ්ද පද්ධතිය', 'ஒலி அமைப்பு'), o('Bridal room', 'මනාලියගේ කාමරය', 'மணமகள் அறை'), o('Decorations', 'සැරසිලි', 'அலங்காரம்'), o('Generator backup', 'ජනක උපස්ථය', 'ஜெனரேட்டர் வசதி')] })
    ]
  },

  offers: {
    id: 'offers', apiCategory: 'offers', path: '/offers', detailPath: '/offers', hideHours: true,
    accent: '#f43f5e', emoji: '🏷️',
    title: tr('Offers', 'දීමනා', 'சலுகைகள்'),
    subtitle: tr('Seasonal deals, bank offers and flash sales.', 'සෘතුමය දීමනා, බැංකු දීමනා සහ ෆ්ලෑෂ් සේල්.', 'பருவகால சலுகைகள், வங்கி சலுகைகள் மற்றும் ஃபிளாஷ் விற்பனை.'),
    addLabel: tr('Add Offer', 'දීමනාවක් එක් කරන්න', 'சலுகையைச் சேர்க்க'),
    nameLabel: tr('Offer title', 'දීමනාවේ මාතෘකාව', 'சலுகையின் தலைப்பு'),
    searchPlaceholder: tr('Search offers...', 'දීමනා සොයන්න...', 'சலுகைகளைத் தேடுங்கள்...'),
    emptyText: tr('No offers found.', 'දීමනා හමු නොවීය.', 'சலுகைகள் எதுவும் இல்லை.'),
    pointsHint: tr('Add an offer and earn a point', 'දීමනාවක් එක් කර ලකුණක් උපයන්න', 'சலுகையைச் சேர்த்து புள்ளி பெறுங்கள்'),
    aboutTitle: tr('About this offer', 'මෙම දීමනාව ගැන', 'இந்த சலுகை பற்றி'),
    menuTitle: tr('Offer posters & details', 'දීමනා පෝස්ටර් සහ විස්තර', 'சலுகை சுவரொட்டிகள் & விவரங்கள்'),
    menuHint: tr('Add photos of the offer poster / leaflet.', 'දීමනා පෝස්ටරයේ / පත්‍රිකාවේ ඡායාරූප එක් කරන්න.', 'சலுகை சுவரொட்டி / துண்டுப்பிரசுரத்தின் படங்களைச் சேர்க்கவும்.'),
    reviewTitle: tr('Used this offer?', 'මෙම දීමනාව භාවිතා කළාද?', 'இந்த சலுகையைப் பயன்படுத்தினீர்களா?'),
    subCategories: OFFER_SUBS, defaultSub: 'Seasonal',
    fields: [
      f('discountType', 'select', tr('Discount type', 'වට්ටම් වර්ගය', 'தள்ளுபடி வகை'), { options: [o('Percentage', 'ප්‍රතිශතය', 'சதவீதம்'), o('Fixed amount', 'ස්ථාවර මුදලක්', 'நிலையான தொகை'), o('Buy 1 get 1', '1ක් ගෙන 1ක් නොමිලේ', '1 வாங்கினால் 1 இலவசம்'), o('Free item', 'නොමිලේ අයිතමයක්', 'இலவசப் பொருள்')] }),
      f('discount', 'text', tr('Discount (e.g. 25% OFF)', 'වට්ටම (උදා: 25% වට්ටම)', 'தள்ளுபடி (எ.கா: 25% தள்ளுபடி)'), { card: true, required: true }),
      f('validFrom', 'date', tr('Valid from', 'වලංගු වන දිනය', 'செல்லுபடியாகும் தொடக்கம்'), { card: true }),
      f('validTo', 'date', tr('Valid until', 'වලංගු අවසන් දිනය', 'செல்லுபடியாகும் முடிவு'), { card: true }),
      f('promoCode', 'text', tr('Promo code', 'ප්‍රොමෝ කේතය', 'புரோமோ குறியீடு'), {}),
      f('partner', 'text', tr('Bank / store / brand', 'බැංකුව / වෙළඳසැල / සන්නාමය', 'வங்கி / கடை / பிராண்ட்'), { card: true }),
      f('appliesTo', 'text', tr('Applies to', 'අදාළ වන්නේ', 'பொருந்துவது'), {}),
      f('terms', 'textarea', tr('Terms & conditions', 'කොන්දේසි', 'விதிமுறைகள்'), {}),
      f('offerLink', 'url', tr('Offer link', 'දීමනා සබැඳිය', 'சலுகை இணைப்பு'), {})
    ]
  },

  club: {
    id: 'club', apiCategory: 'club', path: '/clubs', detailPath: '/club', ageRestricted: true,
    accent: '#d946ef', emoji: '🪩',
    title: tr('Clubs', 'ක්ලබ්', 'கிளப்புகள்'),
    subtitle: tr('Night clubs, lounges and live music venues (18+).', 'නයිට් ක්ලබ්, ලවුන්ජ් සහ සජීවී සංගීත ස්ථාන (වයස 18+).', 'நைட் கிளப்புகள், லவுஞ்சுகள் மற்றும் நேரடி இசை அரங்குகள் (18+).'),
    addLabel: tr('Add Club', 'ක්ලබ් එකක් එක් කරන්න', 'கிளப்பைச் சேர்க்க'),
    nameLabel: tr('Club name', 'ක්ලබ් එකේ නම', 'கிளப்பின் பெயர்'),
    searchPlaceholder: tr('Search clubs...', 'ක්ලබ් සොයන්න...', 'கிளப்புகளைத் தேடுங்கள்...'),
    emptyText: tr('No clubs found.', 'ක්ලබ් හමු නොවීය.', 'கிளப்புகள் எதுவும் இல்லை.'),
    pointsHint: tr('Add a club and earn a point', 'ක්ලබ් එකක් එක් කර ලකුණක් උපයන්න', 'கிளப்பைச் சேர்த்து புள்ளி பெறுங்கள்'),
    aboutTitle: tr('About this club', 'මෙම ක්ලබ් එක ගැන', 'இந்த கிளப் பற்றி'),
    menuTitle: tr('Drinks menu & packages', 'බීම මෙනුව සහ පැකේජ', 'பானப் பட்டியல் & தொகுப்புகள்'),
    menuHint: tr('Add photos of the drinks menu, table packages or entry offers.', 'බීම මෙනුව, මේස පැකේජ හෝ ඇතුල්වීමේ දීමනා ඡායාරූප එක් කරන්න.', 'பானப் பட்டியல், மேசைத் தொகுப்புகள் அல்லது நுழைவுச் சலுகைகளின் படங்களைச் சேர்க்கவும்.'),
    reviewTitle: tr('Been here?', 'මෙහි ගියාද?', 'இங்கே சென்றீர்களா?'),
    subCategories: CLUB_SUBS, defaultSub: 'Night Club',
    fields: [
      f('entryFee', 'range', tr('Entry fee range', 'ඇතුල්වීමේ ගාස්තු පරාසය', 'நுழைவுக் கட்டண வரம்பு'), { unit: tr('per person (0 = free entry)', 'එක් අයෙකුට (0 = නොමිලේ)', 'ஒருவருக்கு (0 = இலவசம்)'), mirrorPrice: true, card: true }),
      f('ageLimit', 'select', tr('Age limit', 'වයස් සීමාව', 'வயது வரம்பு'), { card: true, defaultValue: '18+', options: [o('18+', '18+', '18+'), o('21+', '21+', '21+'), o('25+', '25+', '25+')] }),
      f('dressCode', 'select', tr('Dress code', 'ඇඳුම් කේතය', 'ஆடைக் குறியீடு'), { card: true, options: [o('Casual', 'සාමාන්‍ය', 'சாதாரண'), o('Smart casual', 'ස්මාර්ට් කැජුවල්', 'ஸ்மார்ட் கேஷுவல்'), o('Formal', 'විධිමත්', 'முறையான'), o('Theme nights', 'තේමා රාත්‍රී', 'தீம் இரவுகள்')] }),
      f('musicGenres', 'multi', tr('Music', 'සංගීතය', 'இசை'), { card: true, options: [o('EDM', 'EDM', 'EDM'), o('Hip-hop', 'හිප්-හොප්', 'ஹிப்-ஹாப்'), o('Pop', 'පොප්', 'பாப்'), o('Bollywood', 'බොලිවුඩ්', 'பாலிவுட்'), o('Sinhala hits', 'සිංහල ගීත', 'சிங்களப் பாடல்கள்'), o('Rock', 'රොක්', 'ராக்'), o('House', 'හවුස්', 'ஹவுஸ்'), o('Techno', 'ටෙක්නෝ', 'டெக்னோ'), o('Live band', 'සජීවී සංගීත කණ්ඩායම', 'நேரடி இசைக்குழு')] }),
      f('eventNights', 'multi', tr('Open / event nights', 'විවෘත / උත්සව රාත්‍රී', 'திறந்திருக்கும் / நிகழ்வு இரவுகள்'), { options: WEEKDAYS }),
      f('capacity', 'number', tr('Capacity (people)', 'ධාරිතාව (පුද්ගලයන්)', 'கொள்ளளவு (நபர்கள்)'), { flat: true }),
      f('djLineup', 'text', tr('DJ / band line-up', 'DJ / සංගීත කණ්ඩායම් ලැයිස්තුව', 'DJ / இசைக்குழு வரிசை'), {}),
      f('tableBooking', 'bool', tr('Table reservations available', 'මේස වෙන්කිරීම් ලබා ගත හැක', 'மேசை முன்பதிவு கிடைக்கும்'), {}),
      f('features', 'multi', tr('Features', 'විශේෂාංග', 'அம்சங்கள்'), { options: [o('VIP area', 'VIP ප්‍රදේශය', 'VIP பகுதி'), o('Dance floor', 'නැටුම් ෆ්ලෝරය', 'நடனத் தளம்'), o('Live DJ', 'සජීවී DJ', 'நேரடி DJ'), o('Rooftop', 'ගොඩනැගිල්ලේ මුදුන', 'மேற்கூரை'), o('Outdoor area', 'එළිමහන් ප්‍රදේශය', 'வெளிப்புறப் பகுதி'), o('Valet parking', 'වැලට් වාහන නැවතුම්', 'வாலெட் பார்க்கிங்'), o('Smoking area', 'දුම්පානය සඳහා ප්‍රදේශය', 'புகைபிடிக்கும் பகுதி')] })
    ]
  }
};

// Order shown in menus / admin
export const CATEGORY_ORDER = ['food-hub', 'hotels', 'rooms', 'dayout', 'travel', 'movie-theater', 'functions', 'offers', 'club'];
export const getCategoryConfig = (id) => CATEGORY_CONFIG[id] || null;

// Common (all categories) option sets reused by forms
export const SOCIAL_FIELDS = [
  { key: 'website', label: tr('Website', 'වෙබ් අඩවිය', 'இணையதளம்'), placeholder: 'https://' },
  { key: 'facebook', label: tr('Facebook page', 'ෆේස්බුක් පිටුව', 'பேஸ்புக் பக்கம்'), placeholder: 'https://facebook.com/...' },
  { key: 'instagram', label: tr('Instagram', 'ඉන්ස්ටග්‍රෑම්', 'இன்ஸ்டாகிராம்'), placeholder: 'https://instagram.com/...' },
  { key: 'tiktok', label: tr('TikTok', 'ටික්ටොක්', 'டிக்டாக்'), placeholder: 'https://tiktok.com/@...' },
  { key: 'youtube', label: tr('YouTube', 'යූටියුබ්', 'யூடியூப்'), placeholder: 'https://youtube.com/...' },
  { key: 'whatsapp', label: tr('WhatsApp', 'වට්ස්ඇප්', 'வாட்ஸ்அப்'), placeholder: 'https://wa.me/94...' },
  { key: 'tripadvisor', label: tr('TripAdvisor', 'ට්‍රිප්ඇඩ්වයිසර්', 'டிரிப்அட்வைசர்'), placeholder: 'https://tripadvisor.com/...' },
  { key: 'other', label: tr('Other link', 'වෙනත් සබැඳියක්', 'பிற இணைப்பு'), placeholder: 'https://' }
];

// ── Sub category helpers ─────────────────────────────────────────────────────
// Options that make sense for the form / filter chips of a category.
export const getSubOptions = (config, tab) => {
  if (!config) return [];
  if (config.tabs && tab) {
    const t = config.tabs.find((x) => x.id === tab);
    if (t?.subs) return t.subs;
  }
  return config.subCategories || [];
};

export const subLabel = (config, value, language) => {
  if (!value) return '';
  const all = [
    ...(config?.subCategories || []),
    ...Object.values(HOTEL_TREE).flatMap((tiers) => Object.values(tiers).flat())
  ];
  const hit = all.find((x) => x.value.toLowerCase() === String(value).toLowerCase());
  if (hit) return pick(hit.label, language);
  const legacy = String(value).match(/^(Indoor|Outdoor)\s+(Budget|Luxury)$/i);
  if (legacy) {
    const type = HOTEL_TYPE_OPTIONS.find((x) => x.value.toLowerCase() === legacy[1].toLowerCase());
    const tier = HOTEL_TIER_OPTIONS.find((x) => x.value.toLowerCase() === legacy[2].toLowerCase());
    return `${pick(type?.label, language)} ${pick(tier?.label, language)}`;
  }
  return String(value);
};

export const optionLabel = (options = [], value, language) => {
  const hit = options.find((x) => String(x.value) === String(value));
  return hit ? pick(hit.label, language) : String(value);
};

// ── Reading / writing field values ───────────────────────────────────────────
export const getFieldRaw = (item, field, suffix = '') => {
  if (!item) return undefined;
  const key = `${field.key}${suffix}`;
  const fromDetails = item.details && item.details[key];
  if (fromDetails !== undefined && fromDetails !== null && fromDetails !== '') return fromDetails;
  if (field.flat && item[key] !== undefined && item[key] !== null && item[key] !== '') return item[key];
  return undefined;
};

export const isEmptyValue = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

const fmtNum = (n) => {
  const x = Number(String(n).replace(/[^0-9.]/g, ''));
  return Number.isFinite(x) ? x.toLocaleString('en-US') : String(n);
};

export const formatRange = (min, max, unit, language) => {
  const hasMin = !isEmptyValue(min);
  const hasMax = !isEmptyValue(max);
  if (!hasMin && !hasMax) return '';
  const u = pick(unit, language);
  const lkr = pick(LKR, language);
  const perMatch = u.replace(/^(LKR|රු\.|ரூ\.)\s*/, '');
  let amount;
  if (hasMin && hasMax && Number(min) === Number(max)) amount = fmtNum(min);
  else if (hasMin && hasMax) amount = `${fmtNum(min)} – ${fmtNum(max)}`;
  else if (hasMin) amount = `${fmtNum(min)}+`;
  else amount = `≤ ${fmtNum(max)}`;
  if (Number(min) === 0 && (!hasMax || Number(max) === 0)) {
    return pick(tr('Free', 'නොමිලේ', 'இலவசம்'), language);
  }
  return `${lkr} ${amount}${perMatch ? ` · ${perMatch}` : ''}`;
};

// Is the field visible for this item / form state?
export const fieldVisible = (field, item) => {
  if (!field.showIf) return true;
  const { key, value, flat, defaultMatch } = field.showIf;
  const current = flat ? item?.[key] : item?.details?.[key];
  if (current === undefined || current === null || current === '') return Boolean(defaultMatch);
  return current === value;
};

export const classLabel = (name, language) => {
  const hit = TICKET_CLASS_PRESETS.find((p) => p.value === name);
  return hit ? pick(hit.label, language) : String(name || '');
};

// Clean the ticket-class rows typed in the form (drops empty rows, keeps numbers only)
export const cleanTicketClasses = (rows) => (Array.isArray(rows) ? rows : [])
  .map((r) => ({
    name: String(r?.name || '').trim().slice(0, 40),
    min: String(r?.min ?? '').replace(/[^0-9]/g, ''),
    max: String(r?.max ?? '').replace(/[^0-9]/g, ''),
    seats: String(r?.seats ?? '').replace(/[^0-9]/g, '')
  }))
  .filter((r) => r.name && (r.min || r.max))
  .slice(0, 8);

// Human readable value for the detail page / cards. Returns '' when nothing to show.
export const formatFieldValue = (item, field, language) => {
  if (field.type === 'range') {
    return formatRange(getFieldRaw(item, field, 'Min'), getFieldRaw(item, field, 'Max'), field.unit, language);
  }
  const raw = getFieldRaw(item, field);
  if (isEmptyValue(raw)) return '';
  if (field.type === 'classes') {
    return (Array.isArray(raw) ? raw : []).map((c) => `${classLabel(c.name, language)}: ${formatRange(c.min, c.max, field.unit, language).replace(/ · .*$/, '')}`).join(' | ');
  }
  if (field.type === 'multi') {
    const list = Array.isArray(raw) ? raw : String(raw).split(',').map((x) => x.trim()).filter(Boolean);
    return list.map((v) => optionLabel(field.options || [], v, language)).join(', ');
  }
  if (field.type === 'tags') {
    const list = Array.isArray(raw) ? raw : String(raw).split(',').map((x) => x.trim()).filter(Boolean);
    return list.join(', ');
  }
  if (field.type === 'select') return optionLabel(field.options || [], raw, language);
  if (field.type === 'bool') return raw === true || raw === 'true' ? pick(tr('Yes', 'ඔව්', 'ஆம்'), language) : pick(tr('No', 'නැහැ', 'இல்லை'), language);
  if (field.type === 'date') {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? String(raw) : d.toLocaleDateString(langKey(language) === 'en' ? 'en-GB' : langKey(language) === 'si' ? 'si-LK' : 'ta-LK', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  if (field.type === 'number') return fmtNum(raw);
  return String(raw);
};

// Visible facts for a card (max `limit` short strings)
export const getCardFacts = (config, item, language, limit = 3) => {
  if (!config || !item) return [];
  const facts = [];
  for (const field of config.fields) {
    if (!field.card || !fieldVisible(field, item)) continue;
    const text = formatFieldValue(item, field, language);
    if (!text) continue;
    // multi lists are long on cards: keep first 2 values
    const short = field.type === 'multi' ? text.split(', ').slice(0, 2).join(', ') : text;
    facts.push({ key: field.key, text: short, type: field.type });
    if (facts.length >= limit) break;
  }
  return facts;
};

// Build empty form state for a category
export const emptyFormState = (config, tab) => {
  const base = {
    name: '', district: '', location: '', subCategory: config?.defaultSub || '', contact: '', address: '',
    image: '', mapUrl: '', aboutUs: '',
    socialLinks: {}, openingHours: { mode: 'daily', open: '09:00', close: '18:00', days: [], note: '' },
    placeMedia: [], menuImages: [], visitorPosts: [], details: {}
  };
  if (config?.id === 'hotels') {
    base.hotelType = 'Indoor'; base.hotelTier = 'Budget';
    base.subCategory = HOTEL_TREE.Indoor.Budget[0].value;
  }
  if (config?.tabField === 'movieType') base.movieType = tab || 'public';
  if (config?.tabField === 'functionType') {
    base.functionType = tab || 'venue_booking';
    base.subCategory = getSubOptions(config, base.functionType)[0]?.value || '';
  }
  (config?.fields || []).forEach((field) => {
    if (field.defaultValue !== undefined) {
      if (field.flat) base[field.key] = field.defaultValue; else base.details[field.key] = field.defaultValue;
    }
  });
  return base;
};

// Turn an existing item into form state (for the admin / owner editors)
export const itemToFormState = (config, item) => {
  const state = emptyFormState(config, item?.functionType || item?.movieType);
  const merged = {
    ...state,
    ...item,
    socialLinks: { ...(item?.socialLinks || {}) },
    openingHours: item?.openingHours && Object.keys(item.openingHours).length ? { ...state.openingHours, ...item.openingHours } : state.openingHours,
    placeMedia: Array.isArray(item?.placeMedia) ? item.placeMedia.map((m) => ({ type: m.type, url: m.url, caption: m.caption || '' })) : [],
    menuImages: Array.isArray(item?.menuImages) ? item.menuImages.map((m) => ({ url: m.url, title: m.title || '' })) : [],
    visitorPosts: Array.isArray(item?.visitorPosts) ? item.visitorPosts.map((p) => ({ platform: p.platform || '', url: p.url, title: p.title || '' })) : [],
    details: { ...(item?.details || {}) }
  };
  // legacy `menu` (strings / objects with an image) -> merged into menuImages
  const legacyMenu = typeof item?.menu === 'string' ? [item.menu] : (Array.isArray(item?.menu) ? item.menu : []);
  const legacyUrls = legacyMenu.map((m) => (typeof m === 'string' ? m : m?.image || m?.url || m?.imageUrl)).filter(Boolean);
  const known = new Set(merged.menuImages.map((m) => m.url));
  legacyUrls.forEach((url) => { if (!known.has(url)) { known.add(url); merged.menuImages.push({ url, title: '' }); } });
  merged._legacyMenuMigrated = legacyMenu.length > 0 && legacyUrls.length === legacyMenu.length;
  // flat fields that live as top-level attributes but the form keeps in state directly
  (config?.fields || []).forEach((field) => {
    if (field.flat && item?.[field.key] !== undefined) merged[field.key] = item[field.key];
  });
  if (Array.isArray(merged.facilities)) merged.facilities = merged.facilities.slice();
  return merged;
};

// Form state -> payload sent to the API
export const buildPayload = (config, form) => {
  const payload = { ...form, category: config.apiCategory };
  const details = { ...(form.details || {}) };

  (config.fields || []).forEach((field) => {
    if (!fieldVisible(field, form)) return;
    if (field.type === 'range') {
      const min = details[`${field.key}Min`];
      const max = details[`${field.key}Max`];
      if (field.mirrorPrice) {
        const source = !isEmptyValue(min) ? min : max;
        if (!isEmptyValue(source)) {
          payload.price = String(source);
          if (field.mirrorFlat) payload[field.mirrorFlat] = String(source);
        }
      }
    }
    if (field.flat && field.type !== 'range') {
      // flat fields are held top-level in the form; keep them out of details
      if (form[field.key] !== undefined) payload[field.key] = form[field.key];
      delete details[field.key];
    }
    if (field.type === 'tags' && field.flat && typeof payload[field.key] === 'string') {
      payload[field.key] = payload[field.key].split(',').map((x) => x.trim()).filter(Boolean);
    }
  });

  // Cinemas: several ticket classes -> overall range, box availability and balcony/box facilities are derived
  if (config.id === 'movie-theater') {
    const classes = cleanTicketClasses(details.ticketClasses);
    if (classes.length) {
      details.ticketClasses = classes;
      const nums = classes.flatMap((c) => [c.min, c.max]).filter(Boolean).map(Number);
      const lo = Math.min(...nums); const hi = Math.max(...nums);
      details.ticketPriceMin = String(lo);
      details.ticketPriceMax = String(hi);
      payload.price = String(lo);
      payload.ticketPrice = String(lo);
      const names = classes.map((c) => c.name.toLowerCase());
      const facilities = new Set(Array.isArray(payload.facilities) ? payload.facilities : []);
      if (names.some((n) => n.includes('box'))) { details.boxAvailable = true; facilities.add('Box seats'); }
      if (names.some((n) => n.includes('balcony'))) facilities.add('Balcony');
      if (names.some((n) => n.includes('recliner'))) facilities.add('Recliner seats');
      if (names.some((n) => n.includes('vip') || n.includes('premium'))) facilities.add('VIP / Premium seats');
      payload.facilities = Array.from(facilities);
    } else {
      delete details.ticketClasses;
    }
  }

  // drop empty values from details
  Object.keys(details).forEach((k) => { if (isEmptyValue(details[k])) delete details[k]; });
  payload.details = details;
  payload.title = payload.name;
  if (!payload.image && payload.placeMedia?.length) {
    const firstImage = payload.placeMedia.find((m) => m.type === 'image');
    if (firstImage) payload.image = firstImage.url;
  }
  return payload;
};

export const categoryFromItem = (item) => {
  const raw = String(item?.category || '').toLowerCase();
  for (const cfg of Object.values(CATEGORY_CONFIG)) {
    const aliases = [cfg.id, cfg.apiCategory];
    if (cfg.id === 'food-hub') aliases.push('foodhub', 'food_hub');
    if (cfg.id === 'hotels') aliases.push('hotel');
    if (cfg.id === 'movie-theater') aliases.push('movie-theaters');
    if (cfg.id === 'offers') aliases.push('offer');
    if (cfg.id === 'club') aliases.push('clubs');
    if (cfg.id === 'rooms') aliases.push('room');
    if (aliases.includes(raw)) return cfg;
  }
  return null;
};

export const detailPathFor = (item) => {
  const cfg = categoryFromItem(item);
  return `${cfg ? cfg.detailPath : '/place'}/${item._id || item.id}`;
};
