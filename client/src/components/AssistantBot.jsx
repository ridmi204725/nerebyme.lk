import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  FaRobot, FaTimes, FaPaperPlane, FaTrashAlt, FaMapSigns, FaMicrophone, FaStop,
  FaVolumeUp, FaVolumeMute, FaHeadset
} from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import useLang from '../utils/useLang';
import { startGuidedTour } from './GuidedTour';
import {
  answerLocally, smallTalk, detectLanguage, fallbackText, GREETINGS, TOPIC_CHIPS
} from '../utils/assistantKB';

const TOUR_WORDS = /(tour|show me around|walk\s?through|guide me|pennanna|penwanna|චාරිකා|යෙදුම පෙන්වන්න|පෙන්වන්න|சுற்றுப்பயண|சுற்றிக்)/i;

// Speech recognition / speech synthesis language codes
const VOICE_CODES = { English: 'en-US', Sinhala: 'si-LK', Tamil: 'ta-IN' };
const VOICE_LABELS = { English: 'EN', Sinhala: 'සි', Tamil: 'த' };
const SpeechRecognitionAPI = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
const hasSynthesis = typeof window !== 'undefined' && 'speechSynthesis' in window;

const TXT = {
  English: {
    online: 'Online · English · සිංහල · தமிழ் · Singlish · Tanglish', typing: 'typing', clear: 'Clear chat', tour: 'Start guided tour',
    placeholder: 'Type or press the mic…', listening: 'Listening… speak now', tutorial: 'Open tutorial page',
    micOn: 'Speak', micOff: 'Stop', speakOn: 'Read replies aloud: ON', speakOff: 'Read replies aloud: OFF',
    handsFree: 'Hands-free voice chat', handsFreeHint: 'Talk, listen, talk again — no tapping',
    voiceLang: 'Voice language', noMic: 'Voice input is not supported in this browser. Please use Chrome or Edge.',
    micDenied: 'Microphone access was blocked. Allow the microphone in the address bar and try again.',
    noSpeech: 'I did not hear anything. Tap the mic and try again.',
    noVoice: 'This browser has no voice for this language, so I cannot read it aloud (the text is shown above). Tip: Microsoft Edge and Android Chrome include free Sinhala and Tamil voices.'
  },
  Sinhala: {
    online: 'Online · English · සිංහල · தமிழ் · Singlish · Tanglish', typing: 'ටයිප් කරමින්', clear: 'සංවාදය මකන්න', tour: 'මඟපෙන්වීමේ චාරිකාව අරඹන්න',
    placeholder: 'ටයිප් කරන්න හෝ mic එක ඔබන්න…', listening: 'සවන් දෙමින්… කතා කරන්න', tutorial: 'නිබන්ධන පිටුව විවෘත කරන්න',
    micOn: 'කතා කරන්න', micOff: 'නවත්වන්න', speakOn: 'පිළිතුරු හඬින් කියවන්න: ON', speakOff: 'පිළිතුරු හඬින් කියවන්න: OFF',
    handsFree: 'අත් නොගා හඬ සංවාදය', handsFreeHint: 'කතා කරන්න, අහන්න, නැවත කතා කරන්න',
    voiceLang: 'හඬ භාෂාව', noMic: 'මෙම browser එකේ හඬ ආදානය සහාය නොදක්වයි. Chrome හෝ Edge භාවිතා කරන්න.',
    micDenied: 'මයික්‍රොෆෝන් ප්‍රවේශය අවහිරයි. Address bar එකෙන් අවසර දී නැවත උත්සාහ කරන්න.',
    noSpeech: 'මට කිසිවක් ඇසුනේ නැහැ. mic එක ඔබා නැවත උත්සාහ කරන්න.',
    noVoice: 'මෙම browser එකේ මේ භාෂාව සඳහා හඬක් නැති නිසා හඬින් කියවිය නොහැක (පෙළ ඉහත පෙන්වා ඇත). ඉඟිය: Microsoft Edge සහ Android Chrome හි නොමිලේ සිංහල සහ දෙමළ හඬවල් තිබේ.'
  },
  Tamil: {
    online: 'Online · English · සිංහල · தமிழ் · Singlish · Tanglish', typing: 'தட்டச்சு செய்கிறது', clear: 'உரையாடலை அழி', tour: 'வழிகாட்டிச் சுற்றுப்பயணத்தைத் தொடங்கு',
    placeholder: 'தட்டச்சு செய்யுங்கள் அல்லது mic ஐத் தொடுங்கள்…', listening: 'கேட்கிறேன்… பேசுங்கள்', tutorial: 'பயிற்சிப் பக்கத்தைத் திற',
    micOn: 'பேசு', micOff: 'நிறுத்து', speakOn: 'பதில்களை உரக்கப் படி: ON', speakOff: 'பதில்களை உரக்கப் படி: OFF',
    handsFree: 'கைகளின்றி குரல் உரையாடல்', handsFreeHint: 'பேசுங்கள், கேளுங்கள், மீண்டும் பேசுங்கள்',
    voiceLang: 'குரல் மொழி', noMic: 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. Chrome அல்லது Edge பயன்படுத்தவும்.',
    micDenied: 'மைக்ரோஃபோன் அணுகல் தடுக்கப்பட்டுள்ளது. முகவரிப் பட்டியில் அனுமதித்து மீண்டும் முயற்சிக்கவும்.',
    noSpeech: 'எதுவும் கேட்கவில்லை. mic ஐத் தொட்டு மீண்டும் முயற்சிக்கவும்.',
    noVoice: 'இந்த உலாவியில் இந்த மொழிக்கான குரல் இல்லை, அதனால் உரக்கப் படிக்க முடியாது (உரை மேலே உள்ளது). குறிப்பு: Microsoft Edge மற்றும் Android Chrome இல் இலவச சிங்களம் & தமிழ் குரல்கள் உள்ளன.'
  }
};

// Remove emojis / markdown so the voice does not read symbols
const cleanForSpeech = (text) => String(text || '')
  .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{FE0F}]/gu, '')
  .replace(/https?:\/\/\S+/g, '')
  .replace(/[*_`#>•]/g, '')
  .replace(/\s*\n+\s*/g, '. ')
  .replace(/\s{2,}/g, ' ')
  .trim();

const splitSentences = (text) => {
  const parts = text.split(/(?<=[.!?।])\s+/).map((x) => x.trim()).filter(Boolean);
  const chunks = [];
  parts.forEach((p) => {
    if (p.length <= 180) { chunks.push(p); return; }
    p.split(/(?<=[,;:])\s+/).forEach((q) => chunks.push(q));
  });
  return chunks.length ? chunks : [text];
};

export default function AssistantBot() {
  const { language } = useLang();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([]);

  // voice state
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(() => localStorage.getItem('nbBotSpeak') === '1');
  const [handsFree, setHandsFree] = useState(false);
  const [voiceLang, setVoiceLang] = useState(language);
  const [voiceNote, setVoiceNote] = useState('');

  const endRef = useRef(null);
  const recRef = useRef(null);
  const finalRef = useRef('');
  const sendRef = useRef(null);
  const startRef = useRef(null);
  const speakRepliesRef = useRef(speakReplies);
  const handsFreeRef = useRef(handsFree);
  const openRef = useRef(open);
  speakRepliesRef.current = speakReplies || handsFree;
  handsFreeRef.current = handsFree;
  openRef.current = open;

  const T = TXT[language] || TXT.English;
  const firstName = (localStorage.getItem('registeredUser') || '').split(' ')[0];

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, open, busy]);
  useEffect(() => { setVoiceLang(language); }, [language]);
  useEffect(() => { localStorage.setItem('nbBotSpeak', speakReplies ? '1' : '0'); }, [speakReplies]);

  // make sure the voice list is loaded (Chrome fills it asynchronously)
  useEffect(() => {
    if (!hasSynthesis) return undefined;
    const load = () => window.speechSynthesis.getVoices();
    load();
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load);
  }, []);

  const stopSpeaking = useCallback(() => {
    if (hasSynthesis) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    try { recRef.current?.stop(); } catch (e) { /* already stopped */ }
  }, []);

  // stop everything when the panel closes / the component unmounts
  useEffect(() => {
    if (!open) { stopSpeaking(); stopListening(); setHandsFree(false); }
  }, [open, stopSpeaking, stopListening]);
  useEffect(() => () => { stopSpeaking(); try { recRef.current?.abort(); } catch (e) { /* ignore */ } }, [stopSpeaking]);

  // ── speak a reply aloud (sentence by sentence) ──────────────────────────────
  const speak = useCallback((text, lang) => {
    if (!hasSynthesis) return;
    const clean = cleanForSpeech(text);
    if (!clean) return;
    const code = VOICE_CODES[lang] || 'en-US';
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang.replace('_', '-').toLowerCase() === code.toLowerCase())
      || voices.find((v) => v.lang.toLowerCase().startsWith(code.slice(0, 2)));
    if (!voice && lang !== 'English') {
      setVoiceNote((TXT[language] || TXT.English).noVoice);
      if (handsFreeRef.current && openRef.current) setTimeout(() => startRef.current?.(), 400);
      return;
    }
    setVoiceNote('');
    window.speechSynthesis.cancel();
    const chunks = splitSentences(clean);
    setSpeaking(true);
    chunks.forEach((chunk, idx) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.lang = code;
      if (voice) u.voice = voice;
      u.rate = 1; u.pitch = 1;
      if (idx === chunks.length - 1) {
        u.onend = () => {
          setSpeaking(false);
          if (handsFreeRef.current && openRef.current) setTimeout(() => startRef.current?.(), 350);
        };
      }
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    });
  }, [language]);

  const push = (m) => setMessages((list) => [...list, m]);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const send = async (raw, viaVoice = false) => {
    const text = String(raw ?? input).trim();
    if (!text || busy) return;
    setInput('');
    setVoiceNote('');
    stopSpeaking();
    const history = messages.filter((m) => m.text).slice(-8).map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text }));
    push({ role: 'user', text, voice: viaVoice });
    setBusy(true);

    // the bot answers in the language the user is typing / speaking in (Singlish counts as Sinhala)
    const lang = detectLanguage(text, viaVoice ? voiceLang : language);
    let reply = '';
    const chat = smallTalk(text, lang, firstName);
    if (chat) {
      await wait(450);
      reply = chat;
    } else {
      try {
        const res = await axios.post(`${API_BASE_URL}/api/assistant`, { message: text, language: lang, history, name: firstName }, { timeout: 20000 });
        if (res.data?.source === 'ai') reply = res.data.reply;
      } catch (e) { /* offline answer below */ }
      if (!reply) { await wait(350); reply = answerLocally(text, lang) || fallbackText(lang); }
    }
    push({ role: 'bot', text: reply, action: TOUR_WORDS.test(text) ? 'tour' : '' });
    setBusy(false);
    if (speakRepliesRef.current) speak(reply, lang);
    else if (handsFreeRef.current && openRef.current) setTimeout(() => startRef.current?.(), 400);
  };
  sendRef.current = send;

  // ── voice input ─────────────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    const T2 = TXT[language] || TXT.English;
    if (!SpeechRecognitionAPI) { setVoiceNote(T2.noMic); return; }
    if (recRef.current && listening) return;
    stopSpeaking();
    setVoiceNote('');
    finalRef.current = '';
    const rec = new SpeechRecognitionAPI();
    rec.lang = VOICE_CODES[voiceLang] || 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      let text = '';
      let isFinal = false;
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        text += e.results[i][0].transcript;
        if (e.results[i].isFinal) isFinal = true;
      }
      setInput(text);
      if (isFinal) finalRef.current = text;
    };
    rec.onerror = (e) => {
      setListening(false);
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { setHandsFree(false); setVoiceNote(T2.micDenied); }
      else if (e.error === 'no-speech') { setVoiceNote(T2.noSpeech); setHandsFree(false); }
      else if (e.error !== 'aborted') setVoiceNote(`${T2.noSpeech}`);
    };
    rec.onend = () => {
      setListening(false);
      const said = finalRef.current.trim();
      finalRef.current = '';
      if (said) sendRef.current?.(said, true);
    };
    recRef.current = rec;
    try { rec.start(); setListening(true); } catch (err) { setListening(false); }
  }, [language, voiceLang, listening, stopSpeaking]);
  startRef.current = startListening;

  const toggleMic = () => { if (listening) stopListening(); else startListening(); };
  const toggleHandsFree = () => {
    if (handsFree) { setHandsFree(false); stopListening(); stopSpeaking(); return; }
    if (!SpeechRecognitionAPI) { setVoiceNote(T.noMic); return; }
    setHandsFree(true);
    startListening();
  };

  const chips = useMemo(() => (TOPIC_CHIPS[language] || TOPIC_CHIPS.English).map(([label]) => label), [language]);
  const runTour = () => { setOpen(false); startGuidedTour(); };

  return (
    <>
      {open && (
        <div className="nb-bot-panel" role="dialog" aria-label="NearbyMe Assistant">
          <div className="nb-bot-head">
            <div className="nb-bot-avatar"><FaRobot /></div>
            <div className="min-w-0 flex-1">
              <div className="font-extrabold leading-tight">NearbyMe Assistant</div>
              <div className="nb-bot-status"><span className="nb-bot-dot" /> {T.online}</div>
            </div>
            {hasSynthesis && (
              <button type="button" className="nb-bot-iconbtn" data-on={speakReplies} title={speakReplies ? T.speakOn : T.speakOff} aria-label={speakReplies ? T.speakOn : T.speakOff}
                onClick={() => { if (speakReplies) stopSpeaking(); setSpeakReplies(!speakReplies); }}>
                {speakReplies ? <FaVolumeUp /> : <FaVolumeMute />}
              </button>
            )}
            {messages.length > 0 && <button type="button" className="nb-bot-iconbtn" title={T.clear} aria-label={T.clear} onClick={() => { setMessages([]); stopSpeaking(); }}><FaTrashAlt /></button>}
            <button type="button" className="nb-bot-iconbtn" onClick={() => setOpen(false)} aria-label="close"><FaTimes /></button>
          </div>

          <div className="nb-bot-body">
            <div className="nb-bot-row">
              <div className="nb-bot-mini"><FaRobot /></div>
              <div className="nb-bubble nb-bubble-bot">{GREETINGS[language](firstName)}</div>
            </div>

            {messages.map((m, i) => (
              m.role === 'user'
                ? <div key={i} className="nb-bubble nb-bubble-user">{m.voice ? '🎙 ' : ''}{m.text}</div>
                : (
                  <div key={i} className="nb-bot-row">
                    <div className="nb-bot-mini"><FaRobot /></div>
                    <div className="min-w-0">
                      <div className="nb-bubble nb-bubble-bot">{m.text}</div>
                      {m.action === 'tour' && <button type="button" className="nb-chip nb-bot-action" onClick={runTour}><FaMapSigns /> {T.tour}</button>}
                    </div>
                  </div>
                )
            ))}

            {busy && (
              <div className="nb-bot-row">
                <div className="nb-bot-mini"><FaRobot /></div>
                <div className="nb-bubble nb-bubble-bot nb-typing" aria-label={T.typing}><span /><span /><span /></div>
              </div>
            )}
            {voiceNote && <p className="nb-bot-note">{voiceNote}</p>}
            <div ref={endRef} />
          </div>

          <div className="nb-bot-chips">
            {chips.map((q) => <button key={q} type="button" className="nb-chip" disabled={busy} onClick={() => send(q)}>{q}</button>)}
            <button type="button" className="nb-chip" onClick={() => { setOpen(false); navigate('/tutorial'); }}>📘 {T.tutorial}</button>
          </div>

          {/* voice controls: language of the microphone + hands-free mode */}
          <div className="nb-bot-voice">
            <span className="nb-bot-voice-label">🎙 {T.voiceLang}</span>
            <div className="nb-bot-voice-langs">
              {Object.keys(VOICE_CODES).map((l) => (
                <button key={l} type="button" data-active={voiceLang === l} onClick={() => setVoiceLang(l)}>{VOICE_LABELS[l]}</button>
              ))}
            </div>
            <button type="button" className="nb-bot-handsfree" data-active={handsFree} title={T.handsFreeHint} onClick={toggleHandsFree}>
              <FaHeadset /> {T.handsFree}
            </button>
          </div>

          <form className="nb-bot-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input className="nb-input" placeholder={listening ? T.listening : T.placeholder} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} />
            <button type="button" className="nb-bot-mic" data-listening={listening} onClick={toggleMic} title={listening ? T.micOff : T.micOn} aria-label={listening ? T.micOff : T.micOn}>
              {listening ? <FaStop /> : <FaMicrophone />}
            </button>
            <button type="submit" className="nb-bot-send" disabled={busy || !input.trim()} aria-label="send"><FaPaperPlane /></button>
          </form>
          {speaking && (
            <button type="button" className="nb-bot-stopspeak" onClick={stopSpeaking}><FaStop /> {T.micOff}</button>
          )}
        </div>
      )}
      <button type="button" data-tour="bot" className="nb-bot-fab" onClick={() => setOpen(!open)} aria-label="NearbyMe Assistant">{open ? <FaTimes /> : <FaRobot className="text-2xl" />}</button>
    </>
  );
}
