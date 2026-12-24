<<<<<<< HEAD
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';

// Every mood leads to the matching category of nearbyme.lk
const MOODS = [
  { id: 'food', emoji: '🍛', label: "I'm Hungry", color: 'rgba(245, 158, 11, 0.18)', path: '/food-hub', cat: 'food-hub', place: 'Food Hub', unit: 'restaurants', text: 'Find the tastiest places to eat near you.' },
  { id: 'movie', emoji: '🎬', label: 'Movie Time', color: 'rgba(168, 85, 247, 0.18)', path: '/movie-theaters', cat: 'movie-theater', place: 'Movie Theaters', unit: 'cinemas', text: 'Pick a cinema, check ticket prices and book online.' },
  { id: 'night', emoji: '🌙', label: 'Night Out', color: 'rgba(217, 70, 239, 0.18)', path: '/clubs', cat: 'club', place: 'Clubs', unit: 'clubs', text: 'Nightlife, live music and parties (18+).' },
  { id: 'adventure', emoji: '🏄', label: 'Adventure Awaits', color: 'rgba(14, 165, 233, 0.18)', path: '/dayout', cat: 'dayout', place: 'Dayout', unit: 'activities', text: 'Plan a perfect day out with friends and family.' },
  { id: 'travel', emoji: '🧳', label: "Let's Travel", color: 'rgba(34, 197, 94, 0.18)', path: '/travel', cat: 'travel', place: 'Travel', unit: 'destinations', text: 'Explore the best destinations across Sri Lanka.' },
  { id: 'stay', emoji: '🏨', label: 'Need a Stay', color: 'rgba(99, 102, 241, 0.18)', path: '/hotels', cat: 'hotels', place: 'Hotels', unit: 'hotels', text: 'Hotels and villas for every budget.' },
  { id: 'celebrate', emoji: '💍', label: 'Celebrate', color: 'rgba(244, 114, 182, 0.18)', path: '/functions', cat: 'functions', place: 'Functions & Events', unit: 'venues', text: 'Weddings, parties and events - book the perfect venue.' },
  { id: 'date', emoji: '💜', label: 'Date Night', color: 'rgba(124, 58, 237, 0.18)', path: '/food-hub', cat: 'food-hub', place: 'Food Hub', unit: 'restaurants', text: 'Romantic dinners and cosy spots for two.' },
  { id: 'fun', emoji: '🎉', label: 'Weekend Fun', color: 'rgba(236, 72, 153, 0.18)', path: '/dayout', cat: 'dayout', place: 'Dayout', unit: 'activities', text: 'Weekend plans, outings and events.' },
  { id: 'deals', emoji: '🏷️', label: 'Hunting Deals', color: 'rgba(244, 63, 94, 0.18)', path: '/offers', cat: 'offers', place: 'Offers', unit: 'live offers', text: "See today's discounts and promo codes." }
];

const MoodSelector = ({ counts = {} }) => {
  const navigate = useNavigate();
  const [mood, setMood] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const choose = (m) => {
    setMood(m.id);
    clearTimeout(timer.current);
    // short moment to see the answer, then straight to the category
    timer.current = setTimeout(() => navigate(m.path), 650);
  };
  const active = MOODS.find((m) => m.id === mood);
  const activeCount = active ? (counts[active.cat] || 0) : 0;

  return (
    <section className="py-24 px-4 md:px-10 max-w-7xl mx-auto">
      <motion.div
        className="rounded-[40px] text-center p-8 md:p-12 transition-colors duration-700 border border-white/5 shadow-2xl relative overflow-hidden"
        style={{ background: active ? active.color : 'rgba(255, 255, 255, 0.03)' }}
      >
        <div className="absolute inset-0 backdrop-blur-3xl -z-10 bg-[#0a0a1a]/40" />

        <motion.h2
=======
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const moodData = {
  'food': { color: 'rgba(245, 158, 11, 0.15)', text: "Check out the top-rated seafood restaurants on the coast! 🦐" },
  'adventure': { color: 'rgba(14, 165, 233, 0.15)', text: "Grab your board, the waves in Mirissa are perfect today! 🌊" },
  'date': { color: 'rgba(124, 58, 237, 0.15)', text: "We found 5 romantic rooftop dinners with a view. 🌆" },
  'fun': { color: 'rgba(236, 72, 153, 0.15)', text: "Music festivals and pop-up events happening this weekend! 🎊" }
};

const MoodSelector = () => {
  const [mood, setMood] = useState(null);

  return (
    <section className="py-24 px-4 md:px-10 max-w-7xl mx-auto">
      <motion.div 
        className="rounded-[40px] text-center p-12 transition-colors duration-1000 border border-white/5 shadow-2xl relative overflow-hidden"
        style={{ background: mood ? moodData[mood].color : 'rgba(255, 255, 255, 0.03)' }}
      >
        <div className="absolute inset-0 backdrop-blur-3xl -z-10 bg-[#0a0a1a]/40" />

        <motion.h2 
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-5xl font-poppins font-bold text-white mb-10"
        >
          What are you in the mood for?
        </motion.h2>

<<<<<<< HEAD
        <div className="flex flex-wrap justify-center gap-3 md:gap-4 mb-10">
          {MOODS.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => choose(item)}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.95 }}
              className={`hover-target flex items-center gap-2 px-5 md:px-7 py-3 md:py-4 rounded-full font-poppins font-semibold text-base md:text-lg transition-all duration-300 border ${
                mood === item.id
                  ? 'bg-white/15 border-white/60 scale-105 shadow-[0_10px_30px_rgba(0,0,0,0.4)] text-white'
                  : 'bg-white/5 border-white/10 text-white/75 hover:bg-white/10'
              }`}
            >
              <span>{item.emoji}</span> {item.label}
=======
        <div className="flex flex-wrap justify-center gap-6 mb-12">
          {[
            { id: 'food', label: "🍛 I'm Hungry" },
            { id: 'adventure', label: "🏄 Adventure Awaits" },
            { id: 'date', label: "💜 Date Night" },
            { id: 'fun', label: "🎉 Weekend Fun" }
          ].map((item) => (
            <motion.button
              key={item.id}
              onClick={() => setMood(item.id)}
              whileHover={{ y: -5, background: 'rgba(255,255,255,0.1)' }}
              whileTap={{ scale: 0.95 }}
              className={`hover-target flex items-center gap-3 px-8 py-4 rounded-full font-poppins font-semibold text-lg transition-all duration-300 border ${
                mood === item.id 
                  ? 'bg-white/10 border-white/50 scale-105 shadow-[0_10px_30px_rgba(0,0,0,0.4)] text-white' 
                  : 'bg-white/5 border-white/10 text-white/70'
              }`}
            >
              {item.label}
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
            </motion.button>
          ))}
        </div>

<<<<<<< HEAD
        <div className="min-h-[3.5rem]">
          <AnimatePresence mode="wait">
            {active ? (
              <motion.p
                key={active.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-lg md:text-2xl text-white/90 font-medium font-poppins flex flex-wrap items-center justify-center gap-2"
              >
                {active.text}
                <span className="inline-flex items-center gap-2 text-orange-300 font-bold">
                  {activeCount > 0 ? `${activeCount} ${active.unit} · ` : ''}Opening {active.place} <FaArrowRight />
                </span>
=======
        <div className="h-10">
          <AnimatePresence mode="wait">
            {mood ? (
              <motion.p
                key={mood}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-xl md:text-2xl text-white/80 font-medium font-poppins"
              >
                {moodData[mood].text}
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
              </motion.p>
            ) : (
              <motion.p
                key="default"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
<<<<<<< HEAD
                className="text-lg md:text-xl text-white/45 font-medium"
              >
                Tap a mood and we will take you to the right place
=======
                className="text-xl text-white/40 font-medium"
              >
                Select a mood to get personalized recommendations
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
};

export default MoodSelector;
