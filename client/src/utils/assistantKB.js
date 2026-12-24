// Offline knowledge base of the assistant bot (English / Sinhala / Tamil).
// The server may answer with a real AI model when ANTHROPIC_API_KEY is set; this is the fallback.
import { CATEGORY_CONFIG, CATEGORY_ORDER, pick } from './categoryConfig';

const T = {
  English: {
    points: 'Points: every place you add gives you +1 point. The points card on every category page shows your total, how many places you added, and how many are approved or waiting for approval.',
    add: 'How to add a place:\n1. Log in\n2. Open a category (Food Hub, Hotels, Dayout, Travel, Movie Theaters, Functions, Clubs or Offers)\n3. Press the "Add" button\n4. Fill in the form and submit\nThe admin approves it, then it appears for everyone.',
    common: 'Every place needs: name, district and city, sub category, contact number, address, Google Maps link, title image, about text. Optional but recommended: website / Facebook / Instagram / TikTok / YouTube links, open & close hours, menu or package photos (many allowed), place photos and videos, and links of posts made by visitors.',
    hours: 'Open & close hours: choose "same every day", "different for each day" or "open 24 hours". The page shows a live Open now / Closed badge (Sri Lanka time). Late-night hours such as 20:00 → 02:00 work too.',
    review: 'Reviews: open a place, choose 1–5 stars, write a comment and optionally attach photos or videos. Your name is taken automatically from your account.',
    age: 'Rooms and Clubs are 18+. You confirm your age once with your date of birth or NIC number and tick the confirmation box.',
    lang: 'Use the language button in the top bar to switch between English, Sinhala and Tamil. The top bar also has dark / light mode and the colour theme.',
    search: 'Use the search box on every category page (it searches names, cities and sub categories). Choose a district / city to see the places of that location as a list. The chips under the search box filter by sub category.',
    tutorial: 'Open the Tutorial page from the menu for a step-by-step guide.'
  },
  Sinhala: {
    points: 'ලකුණු: ඔබ එක් කරන සෑම ස්ථානයකටම ලකුණු +1 ක් ලැබේ. සෑම ප්‍රවර්ග පිටුවකම ඇති ලකුණු කාඩ්පතෙන් මුළු ලකුණු, එක් කළ ස්ථාන ගණන, අනුමත කළ සහ අනුමැතිය බලාපොරොත්තුවෙන් ඇති ගණන බලාගත හැක.',
    add: 'ස්ථානයක් එක් කරන ආකාරය:\n1. ඇතුල් වන්න\n2. ප්‍රවර්ගයක් විවෘත කරන්න (ආහාර, හෝටල්, Dayout, සංචාර, සිනමාහල්, උත්සව, ක්ලබ් හෝ දීමනා)\n3. "එක් කරන්න" බොත්තම ඔබන්න\n4. ෆෝමය පුරවා ඉදිරිපත් කරන්න\nපරිපාලක අනුමත කළ පසු සැමට පෙනේ.',
    common: 'සෑම ස්ථානයකටම අවශ්‍ය: නම, දිස්ත්‍රික්කය සහ නගරය, උප ප්‍රවර්ගය, දුරකථන අංකය, ලිපිනය, Google Maps සබැඳිය, ප්‍රධාන රූපය, විස්තරය. අමතරව එක් කළ හැක: වෙබ් අඩවිය / Facebook / Instagram / TikTok / YouTube සබැඳි, විවෘත-වසන වේලාවන්, මෙනුව හෝ පැකේජ ඡායාරූප (කිහිපයක්), ස්ථානයේ ඡායාරූප සහ වීඩියෝ, පැමිණි අයගේ පළ කිරීම් සබැඳි.',
    hours: 'වේලාවන්: "සෑම දිනකම එකම", "දින අනුව වෙනස්" හෝ "පැය 24ම විවෘත" තෝරන්න. පිටුවේ ශ්‍රී ලංකා වේලාවෙන් දැන් විවෘතයි / වසා ඇත යන සලකුණ පෙන්වයි. 20:00 → 02:00 වැනි රාත්‍රී වේලාවන් ද ක්‍රියා කරයි.',
    review: 'සමාලෝචන: ස්ථානයක් විවෘත කර තරු 1–5 ක් තෝරා, අදහසක් ලියා, අවශ්‍ය නම් ඡායාරූප හෝ වීඩියෝ එක් කරන්න. ඔබේ නම ගිණුමෙන් ස්වයංක්‍රීයව ගනී.',
    age: 'කාමර සහ ක්ලබ් වයස 18+ සඳහා පමණි. උපන් දිනය හෝ ජාතික හැඳුනුම්පත් අංකයෙන් වයස එක් වරක් තහවුරු කර කොටුව ටික් කරන්න.',
    lang: 'ඉහළ තීරුවේ භාෂා බොත්තමෙන් English, සිංහල, தமிழ் මාරු කරන්න. එහි dark / light mode සහ වර්ණ තේමාව ද ඇත.',
    search: 'සෑම ප්‍රවර්ග පිටුවකම සෙවුම් කොටුවෙන් නම්, නගර සහ උප ප්‍රවර්ග සොයන්න. දිස්ත්‍රික්කයක් / නගරයක් තෝරා ඒ ස්ථානයේ තැන් ලැයිස්තුවක් ලෙස බලන්න. සෙවුම් කොටුව යට chips මගින් උප ප්‍රවර්ගය අනුව පෙරයි.',
    tutorial: 'පියවරෙන් පියවර මාර්ගෝපදේශය සඳහා මෙනුවෙන් නිබන්ධන පිටුව විවෘත කරන්න.'
  },
  Tamil: {
    points: 'புள்ளிகள்: நீங்கள் சேர்க்கும் ஒவ்வொரு இடத்திற்கும் +1 புள்ளி கிடைக்கும். ஒவ்வொரு பிரிவுப் பக்கத்திலும் உள்ள புள்ளி அட்டையில் மொத்தப் புள்ளிகள், சேர்த்த இடங்கள், அங்கீகரிக்கப்பட்டவை மற்றும் காத்திருப்பவை காட்டப்படும்.',
    add: 'இடத்தைச் சேர்க்கும் முறை:\n1. உள்நுழையவும்\n2. ஒரு பிரிவைத் திறக்கவும் (உணவு, ஹோட்டல்கள், Dayout, பயணம், திரையரங்குகள், விழாக்கள், கிளப்புகள் அல்லது சலுகைகள்)\n3. "சேர்க்க" பொத்தானை அழுத்தவும்\n4. படிவத்தை நிரப்பிச் சமர்ப்பிக்கவும்\nநிர்வாகி அங்கீகரித்த பின் அனைவருக்கும் தெரியும்.',
    common: 'ஒவ்வொரு இடத்திற்கும் தேவை: பெயர், மாவட்டம் மற்றும் நகரம், துணைப் பிரிவு, தொடர்பு எண், முகவரி, Google Maps இணைப்பு, முதன்மைப் படம், விளக்கம். கூடுதலாக: இணையதளம் / Facebook / Instagram / TikTok / YouTube இணைப்புகள், திறக்கும்-மூடும் நேரங்கள், மெனு அல்லது தொகுப்புப் படங்கள் (பல), இடத்தின் படங்கள் மற்றும் வீடியோக்கள், வருகையாளர் பதிவுகளின் இணைப்புகள்.',
    hours: 'நேரங்கள்: "தினமும் ஒரே நேரம்", "நாளுக்கு நாள் வேறுபடும்" அல்லது "24 மணி நேரமும்" என்பதைத் தேர்ந்தெடுக்கவும். இலங்கை நேரப்படி இப்போது திறந்துள்ளது / மூடப்பட்டுள்ளது என்ற குறியீடு காட்டப்படும். 20:00 → 02:00 போன்ற இரவு நேரங்களும் செயல்படும்.',
    review: 'மதிப்புரைகள்: ஒரு இடத்தைத் திறந்து 1–5 நட்சத்திரங்களைத் தேர்ந்தெடுத்து, கருத்தை எழுதி, விருப்பப்பட்டால் படங்கள் அல்லது வீடியோக்களை இணைக்கவும். உங்கள் பெயர் கணக்கிலிருந்து தானாக எடுக்கப்படும்.',
    age: 'அறைகள் மற்றும் கிளப்புகள் 18+ க்கு மட்டுமே. பிறந்த தேதி அல்லது தேசிய அடையாள அட்டை எண் மூலம் ஒருமுறை வயதை உறுதிப்படுத்தி, பெட்டியைத் தேர்ந்தெடுக்கவும்.',
    lang: 'மேல் பட்டையில் உள்ள மொழி பொத்தானால் English, சிங்களம், தமிழ் மாற்றலாம். அங்கு dark / light mode மற்றும் வண்ணத் தீமும் உள்ளன.',
    search: 'ஒவ்வொரு பிரிவுப் பக்கத்திலும் தேடல் பெட்டியில் பெயர்கள், நகரங்கள், துணைப் பிரிவுகளைத் தேடலாம். மாவட்டம் / நகரத்தைத் தேர்ந்தெடுத்தால் அந்த இடத்தின் இடங்கள் பட்டியலாகக் காட்டப்படும். தேடல் பெட்டிக்குக் கீழுள்ள chips துணைப் பிரிவின்படி வடிகட்டும்.',
    tutorial: 'படிப்படியான வழிகாட்டிக்கு மெனுவிலிருந்து பயிற்சிப் பக்கத்தைத் திறக்கவும்.'
  }
};

// ── Newer topics + a friendlier tone (these override / extend the entries above) ──
const EXTRA = {
  English: {
    points: 'Points ⭐ You earn +1 point for every place you add AFTER the admin approves it, and +1 for every Play & Earn puzzle you solve correctly (up to 3 per category each day). Your total is shown at the top right of every category page. 😊',
    play: 'Play & Earn 🎮 Every category (Food Hub, Hotels, Dayout, Travel, Movies, Functions and Clubs) has its own puzzles — number patterns, secret codes, money problems, magic squares and memory games. Solve one correctly and you get +1 point! Press the purple "Play & Earn" button on the category page. Good luck! 🍀',
    seller: 'Become a seller 🏪 Open "Account Settings" from the menu at the top right, fill in the "Become a Seller" form and send your request. When the admin approves it, the Seller Portal opens for you.',
    theme: 'Colour themes 🎨 Tap the palette icon in the top bar and pick a colour — the whole app gets a soft shade of it. The sun / moon switch changes dark and light mode.',
    tour: 'Guided tour 🧭 I would love to show you around! Open the Tutorial page and press "Start guided tour" — or just tap the button below.',
    hotels: 'Hotels 🏨 Use the category list on the left: Indoor / Outdoor, then Budget / Luxury, then the type of stay. On a hotel page you will see every facility with its own icon.',
    booking: 'Cinema booking 🎬 On a movie theater page press the "Book online" button — it opens the cinema\'s own booking website in a new tab.',
    thanks: 'You are most welcome! 😊 Ask me anything else any time.',
    bye: 'See you soon! 👋 Enjoy exploring Sri Lanka.',
    who: 'I am the NearbyMe Assistant 🤖 — your friendly guide. I can help with adding places, points, Play & Earn, becoming a seller, themes and finding your way around. I understand English, සිංහල and தமிழ்.',
    fallback: 'Hmm, I am not sure about that one yet 🤔 — but I can help with adding places, points, Play & Earn, becoming a seller, themes and more. Try one of the suggestions below!'
  },
  Sinhala: {
    points: 'ලකුණු ⭐ ඔබ එක් කරන ස්ථානයක් පරිපාලක අනුමත කළ පසු ලකුණු +1 ක්ද, නිවැරදිව විසඳන සෑම Play & Earn ප්‍රහේලිකාවකටම +1 ක්ද ලැබේ (ප්‍රවර්ගයකට දිනකට උපරිම 3). ඔබේ මුළු ලකුණු සෑම ප්‍රවර්ග පිටුවකම ඉහළ දකුණේ පෙනේ. 😊',
    play: 'Play & Earn 🎮 සෑම ප්‍රවර්ගයකටම (ආහාර, හෝටල්, Dayout, සංචාර, සිනමා, උත්සව, ක්ලබ්) තමන්ගේම ප්‍රහේලිකා ඇත — සංඛ්‍යා රටා, රහස් කේත, මුදල් ගැටළු, මැජික් චතුරශ්‍ර සහ මතක ක්‍රීඩා. එකක් නිවැරදිව විසඳුවොත් ලකුණු +1 ක් ලැබේ! ප්‍රවර්ග පිටුවේ දම් පාට "Play & Earn" බොත්තම ඔබන්න. සුබ පතනවා! 🍀',
    seller: 'Seller කෙනෙක් වීම 🏪 ඉහළ දකුණේ මෙනුවෙන් "Account Settings" විවෘත කර, "Become a Seller" ෆෝමය පුරවා ඉල්ලීම යවන්න. පරිපාලක අනුමත කළ පසු ඔබට Seller Portal එක විවෘත වේ.',
    theme: 'වර්ණ තේමා 🎨 ඉහළ තීරුවේ පැලට් අයිකනය ඔබා වර්ණයක් තෝරන්න — මුළු යෙදුමටම ඒ වර්ණයේ මෘදු සෙවණැල්ලක් ලැබේ. හිරු / සඳ ස්විචයෙන් අඳුරු සහ ආලෝක මොඩ් මාරු කරන්න.',
    tour: 'මඟපෙන්වීමේ චාරිකාව 🧭 ඔබට සියල්ල පෙන්වන්න මම කැමතියි! නිබන්ධන පිටුව විවෘත කර "Start guided tour" ඔබන්න — නැත්නම් පහත බොත්තම ඔබන්න.',
    hotels: 'හෝටල් 🏨 වම් පැත්තේ ප්‍රවර්ග ලැයිස්තුව භාවිතා කරන්න: ඇතුළත / එළිමහන, ඉන්පසු අඩු පිරිවැය / සුඛෝපභෝගී, ඉන්පසු නවාතැන් වර්ගය. හෝටල් පිටුවේ සෑම පහසුකමක්ම ඒ ඒ අයිකනය සමඟ පෙනේ.',
    booking: 'සිනමා වෙන්කිරීම 🎬 සිනමාහල් පිටුවේ "Book online" බොත්තම ඔබන්න — එය සිනමාහලේම වෙන්කිරීමේ වෙබ් අඩවිය නව tab එකක විවෘත කරයි.',
    thanks: 'කමක් නැහැ! 😊 තවත් ඕනෑම දෙයක් ඕනෑම වේලාවක අසන්න.',
    bye: 'ආයෙත් හමුවෙමු! 👋 ශ්‍රී ලංකාව ගවේෂණය භුක්ති විඳින්න.',
    who: 'මම NearbyMe සහායකයා 🤖 — ඔබේ මිත්‍රශීලී මඟපෙන්වන්නා. ස්ථාන එක් කිරීම, ලකුණු, Play & Earn, Seller වීම, තේමා සහ ඔබට අවශ්‍ය දේ සොයාගැනීමට මට උදව් කළ හැක. මම English, සිංහල සහ தமிழ் තේරුම් ගන්නවා.',
    fallback: 'ඒ ගැන මට තාම හරියටම දන්නේ නැහැ 🤔 — ඒත් ස්ථාන එක් කිරීම, ලකුණු, Play & Earn, Seller වීම, තේමා ගැන මට උදව් කළ හැක. පහත යෝජනා එකක් උත්සාහ කරන්න!'
  },
  Tamil: {
    points: 'புள்ளிகள் ⭐ நீங்கள் சேர்க்கும் இடத்தை நிர்வாகி அங்கீகரித்த பின் +1 புள்ளியும், சரியாகத் தீர்க்கும் ஒவ்வொரு Play & Earn புதிருக்கும் +1 புள்ளியும் கிடைக்கும் (ஒரு பிரிவுக்கு தினமும் அதிகபட்சம் 3). உங்கள் மொத்தப் புள்ளிகள் ஒவ்வொரு பிரிவுப் பக்கத்தின் மேல் வலதுபுறத்தில் தெரியும். 😊',
    play: 'Play & Earn 🎮 ஒவ்வொரு பிரிவுக்கும் (உணவு, ஹோட்டல்கள், Dayout, பயணம், திரையரங்கு, விழாக்கள், கிளப்புகள்) தனித்தனி புதிர்கள் உண்டு — எண் தொடர்கள், ரகசியக் குறியீடுகள், பணக் கணக்குகள், மாயச் சதுரங்கள், நினைவாற்றல் விளையாட்டுகள். ஒன்றைச் சரியாகத் தீர்த்தால் +1 புள்ளி! பிரிவுப் பக்கத்தில் ஊதா நிற "Play & Earn" பொத்தானை அழுத்தவும். வாழ்த்துகள்! 🍀',
    seller: 'Seller ஆவது 🏪 மேல் வலதுபுற மெனுவிலிருந்து "Account Settings" ஐத் திறந்து, "Become a Seller" படிவத்தை நிரப்பி கோரிக்கையை அனுப்பவும். நிர்வாகி அங்கீகரித்ததும் Seller Portal உங்களுக்குத் திறக்கும்.',
    theme: 'வண்ணத் தீம்கள் 🎨 மேல் பட்டையில் உள்ள தட்டு ஐகானைத் தொட்டு ஒரு நிறத்தைத் தேர்ந்தெடுங்கள் — முழுச் செயலிக்கும் அதன் மென்மையான நிழல் கிடைக்கும். சூரியன் / நிலா சுவிட்ச் இருண்ட மற்றும் ஒளி பயன்முறையை மாற்றும்.',
    tour: 'வழிகாட்டிச் சுற்றுப்பயணம் 🧭 உங்களுக்கு எல்லாவற்றையும் காட்ட விரும்புகிறேன்! பயிற்சிப் பக்கத்தைத் திறந்து "Start guided tour" ஐ அழுத்தவும் — அல்லது கீழுள்ள பொத்தானைத் தொடவும்.',
    hotels: 'ஹோட்டல்கள் 🏨 இடதுபுறப் பிரிவுப் பட்டியலைப் பயன்படுத்துங்கள்: உட்புறம் / வெளிப்புறம், பின் குறைந்த செலவு / சொகுசு, பின் தங்குமிட வகை. ஹோட்டல் பக்கத்தில் ஒவ்வொரு வசதியும் அதற்கான ஐகானுடன் தெரியும்.',
    booking: 'திரையரங்கு முன்பதிவு 🎬 திரையரங்கு பக்கத்தில் "Book online" பொத்தானை அழுத்தவும் — அது திரையரங்கின் சொந்த முன்பதிவு இணையதளத்தைப் புதிய tab இல் திறக்கும்.',
    thanks: 'எப்போதும் மகிழ்ச்சி! 😊 வேறு எதுவானாலும் எப்போது வேண்டுமானாலும் கேளுங்கள்.',
    bye: 'மீண்டும் சந்திப்போம்! 👋 இலங்கையை ஆராய்ந்து மகிழுங்கள்.',
    who: 'நான் NearbyMe உதவியாளர் 🤖 — உங்கள் நட்பு வழிகாட்டி. இடங்களைச் சேர்த்தல், புள்ளிகள், Play & Earn, Seller ஆவது, தீம்கள் மற்றும் வழி தேடுவதில் உதவுவேன். நான் English, සිංහල, தமிழ் புரிந்துகொள்வேன்.',
    fallback: 'அதைப் பற்றி எனக்கு இன்னும் சரியாகத் தெரியவில்லை 🤔 — ஆனால் இடங்களைச் சேர்த்தல், புள்ளிகள், Play & Earn, Seller ஆவது, தீம்கள் பற்றி உதவ முடியும். கீழுள்ள பரிந்துரைகளை முயற்சிக்கவும்!'
  }
};
Object.keys(EXTRA).forEach((l) => Object.assign(T[l], EXTRA[l]));

export const GREETINGS = {
  English: (name) => `Hi${name ? ` ${name}` : ''}! 👋 I'm your NearbyMe Assistant. Ask me anything — adding places, points, Play & Earn puzzles, becoming a seller, themes… I'm happy to help in English, සිංහල or தமிழ்! 😊`,
  Sinhala: (name) => `ආයුබෝවන්${name ? ` ${name}` : ''}! 👋 මම ඔබේ NearbyMe සහායකයා. ඕනෑම දෙයක් අසන්න — ස්ථාන එක් කිරීම, ලකුණු, Play & Earn ප්‍රහේලිකා, Seller වීම, තේමා… English, සිංහල හෝ தமிழ் වලින් උදව් කරන්න මම සතුටින් සිටිමි! 😊`,
  Tamil: (name) => `வணக்கம்${name ? ` ${name}` : ''}! 👋 நான் உங்கள் NearbyMe உதவியாளர். எதையும் கேளுங்கள் — இடங்களைச் சேர்த்தல், புள்ளிகள், Play & Earn புதிர்கள், Seller ஆவது, தீம்கள்… English, සිංහල அல்லது தமிழில் உதவ மகிழ்ச்சி! 😊`
};

// ── Singlish (Sinhala typed with English letters) ───────────────────────────────
// Common romanised Sinhala words. If a message written in English letters contains some of
// them it is treated as Sinhala: the bot understands it and answers in Sinhala script.
const SINGLISH_WORDS = [
  'mama', 'mata', 'mage', 'maage', 'oya', 'oyaa', 'oyata', 'oyage', 'api', 'apita', 'ape', 'eka', 'ekak', 'ekata', 'eke', 'eken', 'ekai', 'meka', 'meke', 'meken',
  'kohomada', 'kohomd', 'kohomda', 'kmd', 'monawada', 'mokakda', 'mokada', 'mokakd', 'kauda', 'kawda', 'koheda', 'kothanada', 'kiyada', 'kiyanna', 'kiyala', 'kiyapan', 'kiyanawa',
  'karanna', 'karanawa', 'karanne', 'karamu', 'wenna', 'wenawa', 'wenne', 'thiyenawa', 'thiyanawa', 'tiyenawa', 'thiyenne', 'thiyanne', 'nathi', 'naha', 'nehe', 'nea', 'ow', 'ooh',
  'puluwan', 'puluwanda', 'plwn', 'denna', 'dennada', 'ganna', 'gannada', 'hadanna', 'hadanne', 'dakwanna', 'pennanna', 'penwanna', 'penwanawa', 'balanna', 'hoyanna', 'yanna', 'enna', 'innawa', 'inne',
  'dan', 'eth', 'nam', 'nathnam', 'hari', 'honda', 'lassana', 'wada', 'wadak', 'epa', 'oni', 'oneda', 'ayubowan', 'sthuthi', 'istuti', 'suba', 'karunakara', 'ithin', 'nisa', 'wage', 'wagema',
  'lakunu', 'lakuna', 'prahelika', 'prahelikawak', 'kaamara', 'kamara', 'sellam', 'pahasuwa', 'pahasukam', 'vikunanna', 'wikunanna', 'adhikari', 'anumathi', 'anumatha', 'gewanna', 'gewala',
  'kalin', 'passe', 'iwara', 'iwarada', 'harida', 'hariyata', 'bahinawa', 'balamu', 'danna', 'danne', 'dannawada', 'kiyannako', 'kiyanawada', 'ahanna', 'ahamu', 'udaw', 'udawwak', 'udawwa', 'sahaya'
];
const SINGLISH_SET = new Set(SINGLISH_WORDS);
// ── Tanglish (Tamil typed with English letters) ────────────────────────────────
const TANGLISH_WORDS = [
  'enna', 'ennada', 'eppadi', 'epdi', 'evvalavu', 'evlo', 'venum', 'venumna', 'venam', 'illa', 'illai', 'irukku', 'iruku', 'irukka', 'irukkum', 'sollunga', 'sollu', 'solla', 'pannunga', 'pannanum', 'pannalam', 'panna', 'panren', 'seyya', 'seiyya',
  'vanga', 'vaanga', 'nandri', 'vanakkam', 'naan', 'nan', 'unga', 'ungal', 'ungalukku', 'enakku', 'yaar', 'yaaru', 'enga', 'engae', 'epo', 'eppo', 'romba', 'rombha', 'nalla', 'nallaa', 'sari', 'seri', 'inge', 'inga', 'ange', 'anga',
  'theriyum', 'theriyala', 'theriyuma', 'puriyala', 'puriyuma', 'mudiyuma', 'mudiyum', 'kudunga', 'kodunga', 'paarunga', 'paaru', 'podunga', 'ketkanum', 'kekkanum', 'kaattunga', 'katunga', 'vendum', 'vendaam', 'thevai', 'ulla', 'ullathu',
  'enakku', 'unakku', 'avanga', 'nama', 'namma', 'oru', 'ithu', 'idhu', 'athu', 'adhu', 'inniku', 'indru', 'naalaiku', 'eppadi', 'serkka', 'serkanum', 'uthavi', 'udhavi', 'pulli', 'puthir', 'vilayattu', 'mozhi', 'niram'
];
const TANGLISH_SET = new Set(TANGLISH_WORDS);
const countHits = (tokens, set) => tokens.filter((w) => set.has(w)).length;
export const isTanglish = (text) => {
  const t = String(text || '').toLowerCase();
  if (/[\u0D80-\u0DFF\u0B80-\u0BFF]/.test(t)) return false;
  const tokens = t.match(/[a-z]+/g) || [];
  if (!tokens.length) return false;
  const hits = countHits(tokens, TANGLISH_SET);
  return hits >= 2 || (hits === 1 && tokens.length <= 6);
};

export const isSinglish = (text) => {
  const t = String(text || '').toLowerCase();
  if (/[\u0D80-\u0DFF\u0B80-\u0BFF]/.test(t)) return false;
  const tokens = t.match(/[a-z]+/g) || [];
  if (!tokens.length) return false;
  const hits = tokens.filter((w) => SINGLISH_SET.has(w)).length;
  // 1 strong hit in a short message, or 2+ hits in a longer one; when Tamil words win it is Tanglish instead
  if (countHits(tokens, TANGLISH_SET) > hits) return false;
  return hits >= 2 || (hits === 1 && tokens.length <= 6);
};

// Replies in the language the user is typing in (script detection), falling back to the app language.
export const detectLanguage = (text, fallback = 'English') => {
  const t = String(text || '');
  if (/[\u0D80-\u0DFF]/.test(t)) return 'Sinhala';
  if (/[\u0B80-\u0BFF]/.test(t)) return 'Tamil';
  if (isSinglish(t)) return 'Sinhala';
  if (isTanglish(t)) return 'Tamil';
  if (/[A-Za-z]{3,}/.test(t)) return 'English';
  return fallback;
};

const SMALLTALK = {
  greet: /^\s*(hi+|hello+|hey+|hiya|hola|ayubowan|vanakkam|kohomada|kohomd|suba udasanak|suba sandawak|good\s*(morning|evening|afternoon|night)|howdy|sup)\b|^\s*(හායි|හලෝ|හෙලෝ|ආයුබෝවන්|සුභ)|^\s*(வணக்கம்|ஹாய்|ஹலோ)/i,
  thanks: /(thank|thanks|thx|cheers|nandri|romba nandri|istuti|sthuthi|bohoma stuti|bohoma istuti|ස්තූති|ස්තුති|ඔයාට ස්තු|நன்றி|நன்றிகள்)/i,
  bye: /^\s*(bye|goodbye|see you|cya|good bye|poitu varen|poitu varaen|ayubowan wenna|yanawa mama|ටාටා|ගිහින් එන්නම්|பை|போய் வருகிறேன்)/i,
  who: /(who are you|what are you|your name|neenga yaaru|nee yaaru|ungal peyar|oya kauda|oyage nama|oyaa kauda|ඔයා කවුද|ඔබ කවුද|ඔයාගේ නම|நீ யார்|நீங்கள் யார்|உன் பெயர்)/i
};


export const TOPIC_CHIPS = {
  English: [['How do points work?', 'points'], ['Tell me about Play & Earn', 'play'], ['How do I become a seller?', 'seller'], ['Show me around the app', 'tour'], ['How do I add a place?', 'add'], ['How do I change the theme?', 'theme']],
  Sinhala: [['ලකුණු ක්‍රියා කරන්නේ කොහොමද?', 'points'], ['Play & Earn ගැන කියන්න', 'play'], ['Seller කෙනෙක් වෙන්නේ කොහොමද?', 'seller'], ['යෙදුම පෙන්වන්න', 'tour'], ['ස්ථානයක් එක් කරන්නේ කොහොමද?', 'add'], ['තේමාව වෙනස් කරන්නේ කොහොමද?', 'theme']],
  Tamil: [['புள்ளிகள் எப்படி வேலை செய்கின்றன?', 'points'], ['Play & Earn பற்றிச் சொல்லுங்கள்', 'play'], ['Seller ஆவது எப்படி?', 'seller'], ['செயலியைச் சுற்றிக் காட்டுங்கள்', 'tour'], ['இடத்தை எப்படிச் சேர்ப்பது?', 'add'], ['தீமை எப்படி மாற்றுவது?', 'theme']]
};

export const smallTalk = (message, language = 'English', name = '') => {
  const lang = T[language] ? language : 'English';
  const text = String(message || '');
  if (SMALLTALK.thanks.test(text)) return T[lang].thanks;
  if (SMALLTALK.bye.test(text)) return T[lang].bye;
  if (SMALLTALK.who.test(text)) return T[lang].who;
  if (SMALLTALK.greet.test(text) && text.trim().length < 40) return GREETINGS[lang](name);
  return '';
};

export const topicAnswer = (key, language = 'English') => (T[language] || T.English)[key] || '';
export const fallbackText = (language = 'English') => (T[language] || T.English).fallback;

const FIELD_INTRO = {
  English: (title, names) => `When adding a ${title} place, besides the common details you can enter: ${names}.`,
  Sinhala: (title, names) => `${title} ස්ථානයක් එක් කිරීමේදී පොදු විස්තර වලට අමතරව මෙම විස්තර ඇතුළත් කළ හැක: ${names}.`,
  Tamil: (title, names) => `${title} இடத்தைச் சேர்க்கும்போது பொதுவான விவரங்களுடன் இவற்றையும் உள்ளிடலாம்: ${names}.`
};

const KEYWORDS = {
  points: ['point', 'ලකුණු', 'புள்ளி', 'coin'],
  add: ['add', 'submit', 'create', 'new place', 'එක් ක', 'ඇතුළත් ක', 'සේව', 'சேர்', 'இடம்'],
  common: ['detail', 'enter', 'need', 'require', 'fill', 'field', 'විස්තර', 'අවශ්‍ය', 'ඇතුළත්', 'தேவை', 'விவரங்கள்', 'உள்ளிட'],
  hours: ['hour', 'open', 'close', 'time', 'වේලා', 'විවෘත', 'நேரம்', 'திறக்க'],
  review: ['review', 'rating', 'comment', 'star', 'සමාලෝචන', 'අදහස', 'மதிப்புரை', 'கருத்து'],
  age: ['18', 'age', 'room', 'club', 'adult', 'වයස', 'කාමර', 'ක්ලබ්', 'வயது', 'அறை', 'கிளப்'],
  lang: ['language', 'dark', 'light', 'theme', 'sinhala', 'tamil', 'භාෂා', 'සිංහල', 'මොඩ්', 'மொழி', 'தமிழ்', 'தீம்'],
  search: ['search', 'filter', 'find', 'location', 'district', 'සොයන', 'පෙර', 'ස්ථාන', 'தேட', 'வடிகட்'],
  tutorial: ['tutorial', 'guide', 'how to use', 'step', 'නිබන්ධන', 'මාර්ගෝපදේශ', 'පියවර', 'பயிற்சி', 'வழிகாட்டி', 'படி']
};

KEYWORDS.play = ['play', 'earn', 'puzzle', 'game', 'challenge', 'quiz', 'ප්‍රහේලිකා', 'ක්‍රීඩා', 'සෙල්ලම්', 'අභියෝග', 'புதிர்', 'விளையாட', 'சவால்'];
KEYWORDS.seller = ['seller', 'sell', 'business', 'portal', 'become a', 'apply', 'merchant', 'විකුණ', 'ව්‍යාපාර', 'අයදුම්', 'விற்பன', 'வணிகம்', 'விண்ணப்'];
KEYWORDS.theme = ['theme', 'colour', 'color', 'shade', 'dark mode', 'light mode', 'තේමා', 'වර්ණ', 'தீம்', 'நிறம்', 'வண்ண'];
KEYWORDS.tour = ['tour', 'guide me', 'show me around', 'walkthrough', 'tutorial', 'චාරිකා', 'පෙන්වන්න', 'சுற்றுப்பயண', 'காட்டு'];
KEYWORDS.hotels = ['hotel filter', 'indoor', 'outdoor', 'budget', 'luxury', 'ඇතුළත', 'එළිමහන', 'සුඛෝපභෝගී', 'உட்புற', 'வெளிப்புற', 'சொகுசு'];
KEYWORDS.booking = ['book', 'booking', 'ticket', 'reserve', 'වෙන්කර', 'ටිකට්', 'முன்பதிவு', 'டிக்கெட்'];
KEYWORDS.play.push('prahelika', 'sellam', 'game eka', 'challenge eka', 'puthir', 'vilayattu', 'vilaiyaadu');
KEYWORDS.seller.push('seller aaga', 'seller aaganum', 'vilpanai', 'seller ah');
KEYWORDS.theme.push('niram', 'color maatha', 'theme maatha', 'theme maatru');
KEYWORDS.tour.push('kaattunga', 'katunga', 'sutri', 'epdi use', 'eppadi use');
KEYWORDS.points.push('pulli', 'pulligal');
KEYWORDS.add.push('serkkanum', 'serkka', 'add pannanum', 'add panna', 'idam serkka');
KEYWORDS.lang.push('mozhi');
KEYWORDS.seller.push('seller wenna', 'seller kenek', 'vikunanna', 'wikunanna', 'seller apply', 'business eka');
KEYWORDS.theme.push('warna', 'varna', 'colour eka', 'color eka', 'theme eka', 'dark mode eka');
KEYWORDS.tour.push('pennanna', 'penwanna', 'pennapan', 'balanna ona', 'app eka pennanna', 'kohomada use');
KEYWORDS.points.push('lakunu', 'lakuna', 'point eka', 'points monawada', 'points kohomada');
KEYWORDS.add.push('add karanna', 'ekathu karanna', 'place ekak', 'add kranna');
KEYWORDS.points.push('earn point', 'reward', 'ලකුණු', 'புள்ளி');

export const QUICK_QUESTIONS = {
  English: ['How do points work?', 'Tell me about Play & Earn', 'How do I become a seller?', 'Show me around the app'],
  Sinhala: ['ලකුණු ක්‍රියා කරන්නේ කොහොමද?', 'Play & Earn ගැන කියන්න', 'Seller කෙනෙක් වෙන්නේ කොහොමද?', 'යෙදුම පෙන්වන්න'],
  Tamil: ['புள்ளிகள் எப்படி வேலை செய்கின்றன?', 'Play & Earn பற்றிச் சொல்லுங்கள்', 'Seller ஆவது எப்படி?', 'செயலியைச் சுற்றிக் காட்டுங்கள்']
};

export const answerLocally = (message, language = 'English') => {
  const lang = T[language] ? language : 'English';
  const text = String(message || '').toLowerCase();

  // category specific question? ("restaurant", "hotel", "club" ...)
  const catWords = {
    'food-hub': ['restaurant', 'food', 'cafe', 'අවන්හල', 'ආහාර', 'உணவக', 'உணவு'],
    hotels: ['hotel', 'හෝටල', 'ஹோட்டல்'],
    rooms: ['room', 'කාමර', 'அறை'],
    dayout: ['dayout', 'day out', 'විනෝද', 'உல்லாச'],
    travel: ['travel', 'tour', 'trip', 'සංචාර', 'பயண'],
    'movie-theater': ['movie', 'cinema', 'theater', 'theatre', 'සිනමා', 'திரையரங்'],
    functions: ['function', 'event', 'wedding', 'hall', 'උත්සව', 'ශාලා', 'விழா', 'மண்டப'],
    offers: ['offer', 'discount', 'deal', 'දීමනා', 'වට්ටම', 'சலுகை'],
    club: ['club', 'night', 'ක්ලබ්', 'கிளப்']
  };
  for (const id of CATEGORY_ORDER) {
    if ((catWords[id] || []).some((w) => text.includes(w)) && /(enter|add|detail|field|need|what|ඇතුළත්|විස්තර|එක් ක|உள்ளிட|சேர்|விவரம்)/.test(text)) {
      const cfg = CATEGORY_CONFIG[id];
      const names = cfg.fields.map((f) => pick(f.label, lang)).join(', ');
      return `${FIELD_INTRO[lang](pick(cfg.title, lang), names)}\n\n${T[lang].common}`;
    }
  }

  let best = null; let bestScore = 0;
  Object.entries(KEYWORDS).forEach(([key, words]) => {
    const score = words.reduce((s, w) => s + (text.includes(w) ? 1 : 0), 0);
    if (score > 0 && score >= bestScore) { best = key; bestScore = score; } // later (newer, more specific) topics win ties
  });
  return best ? T[lang][best] : '';
};
