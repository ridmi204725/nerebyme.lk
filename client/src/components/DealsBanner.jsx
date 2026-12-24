import React from 'react';
<<<<<<< HEAD
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaTag, FaClock } from 'react-icons/fa';

const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

// Banner that shows TODAY'S REAL OFFERS (discount, place, valid until) and takes the visitor
// straight to the Offers page.
const DealsBanner = ({ offers = [], offersCount = 0 }) => {
  const navigate = useNavigate();
  const top = offers.slice(0, 4);
  const has = top.length > 0;

  return (
    <section className="py-24 px-4 md:px-10 max-w-7xl mx-auto">
      <motion.div
=======
import { motion } from 'framer-motion';

const DealsBanner = () => {
  return (
    <section className="py-24 px-4 md:px-10 max-w-7xl mx-auto">
      <motion.div 
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
<<<<<<< HEAD
        className="relative overflow-hidden rounded-[40px] p-8 md:p-14 text-center shadow-[0_20px_50px_rgba(236,72,153,0.3)] bg-gradient-to-r from-orange-500 via-pink-500 to-fuchsia-600"
      >
        <div className="relative z-10 font-poppins">
          <div className="inline-flex items-center gap-2 bg-white/20 text-white text-xs md:text-sm font-bold tracking-widest px-4 py-1.5 rounded-full mb-5">
            <FaTag /> DAILY OFFERS
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-white mb-3">
            {has ? "Today's Deals" : 'Great deals are coming'}
          </h2>
          <p className="text-lg md:text-xl font-semibold text-white/90 mb-8">
            {has
              ? `${offersCount} live ${offersCount === 1 ? 'offer' : 'offers'} on nearbyme.lk right now`
              : 'No live offers today yet. Businesses can add their discounts and reach thousands of people.'}
          </p>

          {has && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-9 text-left">
              {top.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => navigate(`/offers/${o.id}`)}
                  className="hover-target rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-md p-4 transition text-white"
                >
                  <div className="text-2xl md:text-3xl font-black leading-none mb-1">{o.discount || 'Deal'}</div>
                  <div className="font-bold leading-snug line-clamp-2">{o.name}</div>
                  <div className="text-xs mt-2 text-white/80 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {o.partner && <span>{o.partner}</span>}
                    {o.validTo && <span className="inline-flex items-center gap-1"><FaClock /> until {fmtDate(o.validTo)}</span>}
                  </div>
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('/offers')}
            className="hover-target group relative overflow-hidden bg-white text-purple-600 px-10 py-4 rounded-full font-extrabold text-lg transition-all duration-300 hover:text-white shadow-xl"
          >
            <span className="relative z-10 flex items-center gap-2">
              {has ? 'See all offers' : 'Explore Offers'} <FaArrowRight />
            </span>
            <div className="absolute inset-0 bg-[#0a0a1a] -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out z-0" />
          </button>
        </div>
      </motion.div>
=======
        className="relative overflow-hidden rounded-[40px] p-12 md:p-20 text-center shadow-[0_20px_50px_rgba(236,72,153,0.3)] bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 animate-[gradientFlow_5s_ease_infinite] bg-[length:200%_200%]"
      >
        {/* Floating Particles */}
        {['🎁', '✨', '🔥', '🎁', '✨'].map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl pointer-events-none"
            initial={{ y: 50, scale: 0.8, opacity: 0, rotate: 0 }}
            animate={{ 
              y: -150, 
              scale: 1.2, 
              opacity: [0, 0.8, 0],
              rotate: 45
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: i * 1.5,
              ease: "linear"
            }}
            style={{ left: `${15 + i * 18}%` }}
          >
            {emoji}
          </motion.div>
        ))}

        <div className="relative z-10 font-poppins">
          <h2 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-pink-100 to-white bg-[length:200%_auto] animate-[shine_3s_linear_infinite] mb-4">
            UP TO 60% OFF
          </h2>
          <p className="text-2xl font-bold text-white mb-10">
            500+ Deals Available Nationwide
          </p>
          
          <button className="group relative overflow-hidden bg-white text-purple-600 px-10 py-5 rounded-full font-extrabold text-lg transition-all duration-300 hover:text-white">
            <span className="relative z-10 flex items-center gap-2">
              Explore Offers <span className="text-2xl leading-none">&rarr;</span>
            </span>
            <div className="absolute inset-0 bg-[#0a0a1a] -translate-x-full group-hover:translate-x-0 transition-transform duration-400 ease-out z-0" />
          </button>
        </div>
      </motion.div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes gradientFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes shine {
          to { background-position: 200% center; }
        }
      `}} />
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    </section>
  );
};

export default DealsBanner;
