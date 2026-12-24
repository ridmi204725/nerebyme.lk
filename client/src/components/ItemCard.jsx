import React from 'react';
import { FaMapMarkerAlt, FaStar, FaImage } from 'react-icons/fa';
import useLang from '../utils/useLang';
import { getCardFacts, subLabel } from '../utils/categoryConfig';
import { mediaUrl, getItemImage } from '../utils/media';
import HoursBadge from './HoursBadge';
import SafeImage from './SafeImage';

const Rating = ({ item, ui }) => {
  const count = item.reviews?.length || 0;
  if (!count) return <span className="nb-badge nb-unknown">{ui.newPlace}</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold">
      <FaStar className="nb-star" /> {Number(item.rating || 0).toFixed(1)}
      <span className="nb-muted font-normal">({count})</span>
    </span>
  );
};

export function ItemCard({ item, config, onOpen }) {
  const { ui, language } = useLang();
  const facts = getCardFacts(config, item, language, 3);
  const open = () => onOpen(item);
  return (
    <article className="nb-card cursor-pointer flex flex-col" onClick={open} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && open()}>
      <div className="relative h-44 bg-black/10">
        {getItemImage(item)
          ? <SafeImage src={mediaUrl(getItemImage(item))} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
          : <div className="w-full h-full flex items-center justify-center nb-muted text-3xl"><FaImage /></div>}
        <div className="absolute top-2 left-2"><HoursBadge hours={item.openingHours} compact /></div>
        {item.subCategory && (
          <span className="absolute bottom-2 left-2 nb-badge" style={{ background: 'rgba(0,0,0,.65)', color: '#fff' }}>{subLabel(config, item.subCategory, language)}</span>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-extrabold text-base leading-tight line-clamp-2">{item.name}</h3>
          <Rating item={item} ui={ui} />
        </div>
        <p className="nb-muted text-xs flex items-center gap-1"><FaMapMarkerAlt className="nb-accent" /> {item.location}{item.district ? `, ${item.district}` : ''}</p>
        {facts.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-auto pt-1">
            {facts.map((fact) => <span key={fact.key} className="nb-chip nb-chip-static" style={{ fontSize: '.7rem', padding: '.2rem .6rem' }}>{fact.text}</span>)}
          </div>
        )}
      </div>
    </article>
  );
}

export function ItemListRow({ item, config, onOpen }) {
  const { ui, language } = useLang();
  const facts = getCardFacts(config, item, language, 2);
  return (
    <div className="nb-list-row" onClick={() => onOpen(item)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen(item)}>
      <div className="w-24 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-black/10">
        {getItemImage(item) ? <SafeImage src={mediaUrl(getItemImage(item))} alt={item.name} className="w-full h-full object-cover" loading="lazy" /> : <div className="w-full h-full flex items-center justify-center nb-muted"><FaImage /></div>}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-extrabold truncate">{item.name}</h3>
          <HoursBadge hours={item.openingHours} compact />
        </div>
        <p className="nb-muted text-xs mt-0.5 truncate">{subLabel(config, item.subCategory, language)} · {item.location}</p>
        {facts.length > 0 && <p className="text-xs mt-1 nb-accent font-semibold truncate">{facts.map((f) => f.text).join('  •  ')}</p>}
      </div>
      <div className="text-right flex-shrink-0"><Rating item={item} ui={ui} /></div>
    </div>
  );
}
