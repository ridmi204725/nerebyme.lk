import React, { useState, useEffect } from 'react';

const WORDS = ['Experiences', 'Food', 'Travel', 'Movies', 'Events', 'Adventures', 'Weddings', 'Nightlife'];

// The line keeps its height even while the word is empty, and the caret is a normal inline element
// (it used to be absolutely positioned and landed on top of the paragraph below).
const TypewriterText = () => {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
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
    </span>
  );
};

export default TypewriterText;
