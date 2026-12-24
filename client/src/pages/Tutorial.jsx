import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useLang from '../utils/useLang';
import { startGuidedTour } from '../components/GuidedTour';
import { pick, tr } from '../utils/categoryConfig';
import foodHubImage from '../assets/card_food_hub.png';
import hotelImage from '../assets/sigiriya.png';
import dayoutImage from '../assets/card_dayout.png';
import travelImage from '../assets/card_travel.png';
import movieImage from '../assets/card_movies.png';
import functionsImage from '../assets/card_functions.png';

const STEPS = [
  { icon: '📝', title: tr('Create an account & log in', 'ගිණුමක් සාදා ඇතුල් වන්න', 'கணக்கை உருவாக்கி உள்நுழையவும்'),
    body: tr('Register with your name, email and password, then log in. You need an account to add places, write reviews and earn points.',
      'ඔබේ නම, ඊමේල් සහ මුරපදය සමඟ ලියාපදිංචි වී ඇතුල් වන්න. ස්ථාන එක් කිරීමට, සමාලෝචන ලිවීමට සහ ලකුණු උපයා ගැනීමට ගිණුමක් අවශ්‍යයි.',
      'உங்கள் பெயர், மின்னஞ்சல், கடவுச்சொல்லுடன் பதிவு செய்து உள்நுழையவும். இடங்களைச் சேர்க்க, மதிப்புரை எழுத, புள்ளிகள் பெற கணக்கு தேவை.') },
  { icon: '🎨', title: tr('Set language, mode & theme', 'භාෂාව, මොඩ් සහ තේමාව තෝරන්න', 'மொழி, பயன்முறை & தீமைத் தேர்ந்தெடுக்கவும்'),
    body: tr('Use the top bar to choose English, Sinhala or Tamil, switch dark / light mode and pick a colour theme. Everything on the page changes instantly.',
      'ඉහළ තීරුවෙන් English, සිංහල හෝ தமிழ் තෝරන්න, dark / light mode මාරු කරන්න සහ වර්ණ තේමාවක් තෝරන්න. පිටුවේ සියල්ල එකවර වෙනස් වේ.',
      'மேல் பட்டையில் English, சிங்களம் அல்லது தமிழைத் தேர்ந்தெடுக்கவும்; dark / light mode மாற்றவும்; வண்ணத் தீமைத் தேர்வு செய்யவும். பக்கம் உடனே மாறும்.') },
  { icon: '🧭', title: tr('Pick a category', 'ප්‍රවර්ගයක් තෝරන්න', 'ஒரு பிரிவைத் தேர்ந்தெடுக்கவும்'),
    body: tr('Food Hub, Hotels, Dayout, Travel, Movie Theaters, Functions, Clubs and Offers are in the category bar. Rooms (inside Hotels) and Clubs are 18+ only.',
      'ආහාර, හෝටල්, Dayout, සංචාර, සිනමාහල්, උත්සව, ක්ලබ් සහ දීමනා ප්‍රවර්ග තීරුවේ ඇත. කාමර (හෝටල් තුළ) සහ ක්ලබ් වයස 18+ සඳහා පමණි.',
      'உணவு, ஹோட்டல்கள், Dayout, பயணம், திரையரங்குகள், விழாக்கள், கிளப்புகள், சலுகைகள் பிரிவுப் பட்டையில் உள்ளன. அறைகள் (ஹோட்டல்களுக்குள்) மற்றும் கிளப்புகள் 18+ மட்டும்.') },
  { icon: '🔎', title: tr('Search & filter', 'සොයන්න සහ පෙරන්න', 'தேடி வடிகட்டவும்'),
    body: tr('Type in the search box, choose a district and city (the places of that location appear as a list), and tap the sub category chips to narrow the results.',
      'සෙවුම් කොටුවේ ටයිප් කරන්න, දිස්ත්‍රික්කයක් සහ නගරයක් තෝරන්න (ඒ ස්ථානයේ තැන් ලැයිස්තුවක් ලෙස පෙනේ), ප්‍රතිඵල අඩු කිරීමට උප ප්‍රවර්ග chips ඔබන්න.',
      'தேடல் பெட்டியில் தட்டச்சு செய்யவும்; மாவட்டம், நகரத்தைத் தேர்ந்தெடுக்கவும் (அந்த இடத்தின் இடங்கள் பட்டியலாகத் தெரியும்); துணைப் பிரிவு chips ஐ அழுத்தி முடிவுகளைக் குறைக்கவும்.') },
  { icon: '📍', title: tr('Open a place', 'ස්ථානයක් විවෘත කරන්න', 'ஒரு இடத்தைத் திறக்கவும்'),
    body: tr('Tap a card to see photos, videos, menu or packages, price range, open / close hours with a live Open now badge, the map preview, social links, visitor videos and reviews.',
      'ඡායාරූප, වීඩියෝ, මෙනුව හෝ පැකේජ, මිල පරාසය, විවෘත-වසන වේලාවන් (දැන් විවෘතයි සලකුණ සමඟ), සිතියම් පෙරදසුන, සමාජ මාධ්‍ය සබැඳි, පැමිණි අයගේ වීඩියෝ සහ සමාලෝචන බැලීමට කාඩ්පතක් ඔබන්න.',
      'படங்கள், வீடியோக்கள், மெனு அல்லது தொகுப்புகள், விலை வரம்பு, திறக்கும்/மூடும் நேரங்கள் (இப்போது திறந்துள்ளது குறியீட்டுடன்), வரைபட முன்னோட்டம், சமூக ஊடக இணைப்புகள், வருகையாளர் வீடியோக்கள், மதிப்புரைகளைப் பார்க்க அட்டையை அழுத்தவும்.') },
  { icon: '⭐', title: tr('Write a review', 'සමාලෝචනයක් ලියන්න', 'மதிப்புரை எழுதவும்'),
    body: tr('Choose stars, write your comment and attach photos or videos if you like. Your name is filled in automatically from your account.',
      'තරු තෝරා, ඔබේ අදහස ලියා, කැමති නම් ඡායාරූප හෝ වීඩියෝ එක් කරන්න. ඔබේ නම ගිණුමෙන් ස්වයංක්‍රීයව පිරේ.',
      'நட்சத்திரங்களைத் தேர்ந்தெடுத்து, கருத்தை எழுதி, விருப்பப்பட்டால் படங்கள் அல்லது வீடியோக்களை இணைக்கவும். உங்கள் பெயர் கணக்கிலிருந்து தானாக நிரம்பும்.') },
  { icon: '➕', title: tr('Add a place & earn points', 'ස්ථානයක් එක් කර ලකුණු උපයන්න', 'இடத்தைச் சேர்த்து புள்ளிகள் பெறவும்'),
    body: tr('Press the Add button on a category page and fill in the form. Each category asks for its own details (for a restaurant: price range per person, cuisines, service options…). The admin approves it before it goes public, and then you get +1 point.',
      'ප්‍රවර්ග පිටුවේ "එක් කරන්න" බොත්තම ඔබා ෆෝමය පුරවන්න. සෑම ප්‍රවර්ගයක්ම තමන්ටම අදාළ විස්තර ඉල්ලයි (අවන්හලකට: පුද්ගලයෙකුට මිල පරාසය, ආහාර වර්ග, සේවා විකල්ප…). පරිපාලක අනුමත කළ පසු එය සැමට පෙනෙන අතර, එවිට ඔබට ලකුණු +1 ක් ලැබේ.',
      'பிரிவுப் பக்கத்தில் "சேர்க்க" பொத்தானை அழுத்திப் படிவத்தை நிரப்பவும். ஒவ்வொரு பிரிவும் அதற்கே உரிய விவரங்களைக் கேட்கும் (உணவகத்திற்கு: ஒருவருக்கான விலை வரம்பு, உணவு வகைகள், சேவை வகைகள்…). நிர்வாகி அங்கீகரித்த பின் அது அனைவருக்கும் தெரியும்; அப்போது உங்களுக்கு +1 புள்ளி கிடைக்கும்.') },
  { icon: '🎮', title: tr('Play & Earn', 'Play & Earn', 'Play & Earn'),
    body: tr('Every category page has a purple Play & Earn button with its own puzzles and challenges — number patterns, secret codes, money problems, magic squares and memory games. Solve one correctly and earn +1 point (up to 3 per category each day).',
      'සෑම ප්‍රවර්ග පිටුවකම දම් පාට Play & Earn බොත්තමක් ඇත; එයට තමන්ගේම ප්‍රහේලිකා සහ අභියෝග ඇත — සංඛ්‍යා රටා, රහස් කේත, මුදල් ගැටළු, මැජික් චතුරශ්‍ර සහ මතක ක්‍රීඩා. එකක් නිවැරදිව විසඳා ලකුණු +1 ක් උපයන්න (ප්‍රවර්ගයකට දිනකට උපරිම 3).',
      'ஒவ்வொரு பிரிவுப் பக்கத்திலும் ஊதா நிற Play & Earn பொத்தான் உண்டு; அதற்கே உரிய புதிர்கள், சவால்கள் — எண் தொடர்கள், ரகசியக் குறியீடுகள், பணக் கணக்குகள், மாயச் சதுரங்கள், நினைவாற்றல் விளையாட்டுகள். ஒன்றைச் சரியாகத் தீர்த்து +1 புள்ளி பெறுங்கள் (ஒரு பிரிவுக்கு தினமும் அதிகபட்சம் 3).') },
  { icon: '🏪', title: tr('Become a seller', 'Seller කෙනෙක් වන්න', 'Seller ஆகுங்கள்'),
    body: tr('Want to manage your own listings? Open Account Settings from the menu at the top right, fill in the Become a Seller form and send your request. When the admin approves it, the Seller Portal opens for you.',
      'ඔබේම ලැයිස්තු කළමනාකරණය කිරීමට අවශ්‍යද? ඉහළ දකුණේ මෙනුවෙන් Account Settings විවෘත කර, Become a Seller ෆෝමය පුරවා ඉල්ලීම යවන්න. පරිපාලක අනුමත කළ පසු Seller Portal එක ඔබට විවෘත වේ.',
      'சொந்தப் பட்டியல்களை நிர்வகிக்க வேண்டுமா? மேல் வலதுபுற மெனுவிலிருந்து Account Settings ஐத் திறந்து, Become a Seller படிவத்தை நிரப்பிக் கோரிக்கையை அனுப்புங்கள். நிர்வாகி அங்கீகரித்ததும் Seller Portal உங்களுக்குத் திறக்கும்.') },
  { icon: '🤖', title: tr('Ask the assistant', 'සහායකයාගෙන් අහන්න', 'உதவியாளரிடம் கேளுங்கள்'),
    body: tr('Not sure what to enter? Tap the robot button at the top right and ask. It knows the required details of every category and how points work.',
      'මොනවා ඇතුළත් කරන්නදැයි විශ්වාස නැද්ද? ඉහළ දකුණේ රොබෝ බොත්තම ඔබා අහන්න. සෑම ප්‍රවර්ගයකම අවශ්‍ය විස්තර සහ ලකුණු ක්‍රියා කරන හැටි එයා දන්නවා.',
      'என்ன உள்ளிடுவது எனத் தெரியவில்லையா? மேல் வலப்பக்கத்தில் உள்ள ரோபோ பொத்தானை அழுத்திக் கேளுங்கள். ஒவ்வொரு பிரிவுக்குத் தேவையான விவரங்களும் புள்ளிகள் செயல்படும் விதமும் அதற்குத் தெரியும்.') }
];

const STEP_IMAGES = [foodHubImage, travelImage, hotelImage, dayoutImage, movieImage, functionsImage, travelImage, foodHubImage, dayoutImage, hotelImage, travelImage, foodHubImage];

export default function Tutorial() {
  const { ui, language } = useLang();
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <div className="nb-page" style={{ '--nb-accent': 'var(--btn-color)' }}>
      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-black mb-1">{ui.tutorialTitle}</h1>
        <p className="nb-muted mb-4">{ui.tutorialSubtitle}</p>
        <button type="button" className="nb-btn nb-btn-primary mb-6" onClick={startGuidedTour}>
          🧭 {pick({ en: 'Start guided tour', si: 'මඟපෙන්වීමේ චාරිකාව අරඹන්න', ta: 'வழிகாட்டிச் சுற்றுப்பயணத்தைத் தொடங்கு' }, language)}
        </button>

        <div className="flex gap-1.5 mb-6">
          {STEPS.map((_, idx) => (
            <button key={idx} type="button" aria-label={`${ui.step} ${idx + 1}`} onClick={() => setI(idx)}
              className="h-2 flex-1 rounded-full" style={{ background: idx <= i ? 'var(--btn-color)' : 'var(--app-border)' }} />
          ))}
        </div>

        <div className="nb-surface p-6 md:p-8 min-h-[16rem]">
          <img src={STEP_IMAGES[i]} alt="Original NearbyMe category image" className="w-full h-44 sm:h-56 object-cover rounded-2xl mb-5" />
          <div className="text-5xl mb-4">{step.icon}</div>
          <p className="nb-muted text-xs font-bold uppercase tracking-wide">{ui.step} {i + 1} / {STEPS.length}</p>
          <h2 className="text-2xl font-extrabold mt-1 mb-3">{pick(step.title, language)}</h2>
          <p className="leading-relaxed">{pick(step.body, language)}</p>
        </div>

        <div className="flex justify-between mt-5">
          <button type="button" className="nb-btn nb-btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>{ui.previous}</button>
          {last
            ? <button type="button" className="nb-btn nb-btn-primary" onClick={() => navigate('/home')}>{ui.startExploring}</button>
            : <button type="button" className="nb-btn nb-btn-primary" onClick={() => setI(i + 1)}>{ui.next}</button>}
        </div>
      </div>
    </div>
  );
}
