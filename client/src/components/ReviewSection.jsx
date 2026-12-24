import React, { useState } from 'react';
import axios from 'axios';
import { FaStar, FaUserCircle } from 'react-icons/fa';
import { API_BASE_URL } from '../utils/api';
import useLang from '../utils/useLang';
import MediaUploader from './MediaUploader';
import { MediaGrid, Section, Stars } from './DetailParts';

const ReviewCard = ({ review, ui }) => {
  const [expanded, setExpanded] = useState(false);
  const text = review.comment || review.review || '';
  const long = text.length > 220;
  const name = review.name || review.userName || 'User';
  return (
    <div className="nb-fact flex-col" style={{ display: 'block' }}>
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <FaUserCircle className="text-2xl nb-accent flex-shrink-0" />
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">{name}</p>
            <p className="nb-muted text-[11px]">{review.date || (review.createdAt ? new Date(review.createdAt).toLocaleDateString() : '')}</p>
          </div>
        </div>
        <Stars value={Number(review.rating) || 0} />
      </div>
      <p className="text-sm leading-relaxed">{expanded || !long ? text : `${text.slice(0, 220)}…`}</p>
      {long && <button type="button" className="text-xs font-bold nb-accent mt-1" onClick={() => setExpanded(!expanded)}>{expanded ? ui.showLess : ui.readMore}</button>}
      {Array.isArray(review.media) && review.media.length > 0 && <div className="mt-3"><MediaGrid media={review.media} /></div>}
    </div>
  );
};

export default function ReviewSection({ itemId, reviews, onReviews, title }) {
  const { ui } = useLang();
  const token = localStorage.getItem('token');
  const userName = localStorage.getItem('registeredUser') || '';
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [media, setMedia] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const avg = reviews.length ? reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length : 0;

  const submit = async (e) => {
    e.preventDefault();
    if (!token) { setMsg({ type: 'error', text: ui.loginToReview }); return; }
    if (!comment.trim()) return;
    setBusy(true); setMsg({ type: '', text: '' });
    try {
      const res = await axios.post(`${API_BASE_URL}/api/admin/items/${itemId}/reviews`, { rating, comment: comment.trim(), media }, { headers: { Authorization: `Bearer ${token}` } });
      onReviews(res.data?.data || []);
      setComment(''); setMedia([]); setRating(5);
      setMsg({ type: 'ok', text: ui.reviewPosted });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || ui.reviewFailed });
    } finally { setBusy(false); }
  };

  return (
    <Section title={title || ui.guestNotes} right={reviews.length > 0 && (
      <span className="flex items-center gap-2 text-sm font-bold"><FaStar className="nb-star" /> {avg.toFixed(1)} <span className="nb-muted font-normal">({reviews.length})</span></span>
    )}>
      <form onSubmit={submit} className="nb-fact mb-5" style={{ display: 'block' }}>
        <p className="font-bold text-sm mb-3">{ui.writeReview}</p>
        <div className="flex flex-wrap items-center gap-4 mb-3">
          <div>
            <span className="nb-label">{ui.yourName}</span>
            <div className="nb-input flex items-center gap-2" style={{ opacity: .85 }}><FaUserCircle className="nb-accent" /> {userName || '—'}</div>
          </div>
          <div>
            <span className="nb-label">{ui.yourRating}</span>
            <div className="flex gap-1 text-2xl">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n}`}>
                  <FaStar className={n <= rating ? 'nb-star' : 'nb-muted'} style={n <= rating ? undefined : { opacity: .35 }} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <textarea rows={3} className="nb-textarea mb-3" placeholder={ui.yourReview} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} />
        <span className="nb-label">{ui.attachMedia}</span>
        <MediaUploader kind="both" max={4} value={media} onChange={setMedia} />
        <div className="flex items-center gap-3 mt-4">
          <button type="submit" className="nb-btn nb-btn-primary" disabled={busy || !comment.trim()}>{busy ? ui.postingReview : ui.shareReview}</button>
          {msg.text && <span className="text-sm" style={{ color: msg.type === 'ok' ? '#10b981' : '#ef4444' }}>{msg.text}</span>}
        </div>
      </form>

      {reviews.length === 0
        ? <p className="nb-muted text-sm">{ui.noReviews}</p>
        : <div className="space-y-3">{reviews.map((r, i) => <ReviewCard key={r._id || i} review={r} ui={ui} />)}</div>}
    </Section>
  );
}
