import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTag, FaClock } from 'react-icons/fa';
import CategoryPage from './CategoryPage';
import SafeImage from '../components/SafeImage';
import useShowcase from '../utils/useShowcase';

const fmtDate = (iso) => {
    if (!iso) return '';
    const d = new Date(`${iso}T00:00:00`);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

// "Today's offers" strip first, then the normal Offers list with its filters
export default function OffersPage() {
    const { offers } = useShowcase();
    const navigate = useNavigate();


    return (
        <>
            {offers.length > 0 && (
                <div className="nb-page" style={{ '--nb-accent': '#f43f5e', minHeight: 0 }}>
                    <div className="max-w-7xl mx-auto px-4 pt-8">
                        <h2 className="text-2xl md:text-3xl font-black flex items-center gap-3 mb-4"><FaTag style={{ color: '#f43f5e' }} /> Today&apos;s offers</h2>
                        <div className="flex gap-4 overflow-x-auto pb-3" style={{ scrollSnapType: 'x mandatory' }}>
                            {offers.map((o) => (
                                <button key={o.id} type="button" onClick={() => navigate(`/offers/${o.id}`)} className="nb-card text-left shrink-0 overflow-hidden" style={{ width: '16rem', scrollSnapAlign: 'start' }}>
                                    <div style={{ height: '8rem' }}>
                                        {o.image ? <SafeImage src={o.image} alt={o.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-4xl" style={{ background: 'linear-gradient(135deg,#f97316,#ec4899)' }}>🏷️</div>}
                                    </div>
                                    <div className="p-3">
                                        <div className="text-xl font-black" style={{ color: '#f43f5e' }}>{o.discount || 'Deal'}</div>
                                        <div className="font-bold leading-snug line-clamp-2">{o.name}</div>
                                        {o.validTo && <div className="nb-muted text-xs mt-1 flex items-center gap-1"><FaClock /> until {fmtDate(o.validTo)}</div>}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            <CategoryPage categoryId="offers" />
        </>
    );
}
