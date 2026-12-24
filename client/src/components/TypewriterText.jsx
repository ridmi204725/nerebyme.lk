import React, { useState, useEffect } from 'react';

<<<<<<< HEAD
const WORDS = ['Experiences', 'Food', 'Travel', 'Movies', 'Events', 'Adventures', 'Weddings', 'Nightlife'];

// The line keeps its height even while the word is empty, and the caret is a normal inline element
// (it used to be absolutely positioned and landed on top of the paragraph below).
const TypewriterText = () => {
=======
const TypewriterText = () => {
  const words = ["Experiences", "Food", "Travel", "Movies", "Events", "Adventures"];
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
<<<<<<< HEAD
    const currentWord = WORDS[wordIndex];
    let speed = isDeleting ? 45 : 110;
    if (!isDeleting && text === currentWord) speed = 1800;
    if (isDeleting && text === '') speed = 400;

    const timer = setTimeout(() => {
      if (!isDeleting && text === currentWord) { setIsDeleting(true); return; }
      if (isDeleting && text === '') { setIsDeleting(false); setWordIndex((i) => (i + 1) % WORDS.length); return; }
      setText(currentWord.substring(0, text.length + (isDeleting ? -1 : 1)));
    }, speed);
    return () => clearTimeout(timer);
  }, [text, isDeleting, wordIndex]);

  return (
    <span className="nb-typewriter">
      <span className="nb-typewriter-word">{text || '\u200B'}</span>
      <span className="nb-typewriter-caret" aria-hidden="true" />
=======
    let timer;
    const currentWord = words[wordIndex];

    const type = () => {
      setText(currentWord.substring(0, text.length + (isDeleting ? -1 : 1)));

      let speed = isDeleting ? 50 : 120;

      if (!isDeleting && text === currentWord) {
        speed = 2000;
        setIsDeleting(true);
      } else if (isDeleting && text === '') {
        setIsDeleting(false);
        setWordIndex((prev) => (prev + 1) % words.length);
        speed = 500;
      }

      timer = setTimeout(type, speed);
    };

    timer = setTimeout(type, isDeleting ? 50 : 120);
    return () => clearTimeout(timer);
  }, [text, isDeleting, wordIndex, words]);

  return (
    <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-orange-500 after:content-['|'] after:animate-[blink_0.8s_infinite] after:text-orange-500 after:absolute after:-right-4">
      {text}
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    </span>
  );
};

export default TypewriterText;
