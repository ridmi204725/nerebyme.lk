import React, { useEffect, useRef } from 'react';

// Custom cursor glow. It follows the real mouse with ZERO delay (same speed as the pointer): the position
// is written straight to the element on every mouse move - no easing, no trailing dots and no CSS
// transition on the transform (that transition was what made it feel slow).
const LiquidCursor = () => {
  const dotRef = useRef(null);
  const enabled = typeof window !== 'undefined' && window.innerWidth > 768 && window.matchMedia?.('(pointer: fine)').matches !== false;

  useEffect(() => {
    if (!enabled) return undefined;
    const dot = dotRef.current;
    if (!dot) return undefined;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let raf = 0;

    const paint = () => {
      raf = 0;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };
    const onMove = (e) => {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onOver = (e) => dot.setAttribute('data-hover', e.target.closest?.('button, a, .hover-target') ? 'true' : 'false');

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    paint();
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={dotRef} className="nb-cursor" data-hover="false" />;
};

export default LiquidCursor;
