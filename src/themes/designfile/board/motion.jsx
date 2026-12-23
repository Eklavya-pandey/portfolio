import React, { useEffect, useRef, useState } from 'react';

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Pieces marked data-rise or data-drop arrive when they come into view.
 * State lives in data attributes, because React rewrites class names on selection.
 */
export function useArrivals(ref, key) {
  useEffect(() => {
    const board = ref.current;
    if (!board || isStill() || typeof IntersectionObserver === 'undefined') return undefined;
    board.dataset.motion = 'on';
    const io = new IntersectionObserver(
      (items) => items.forEach((it) => {
        if (!it.isIntersecting) return;
        it.target.dataset.in = '';
        io.unobserve(it.target);
      }),
      { rootMargin: '0px 0px -7% 0px' }
    );
    board.querySelectorAll('[data-rise]:not([data-in]), [data-drop]:not([data-in])').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
}

/** Objects lean a little towards the pointer, the near ones more than the far ones */
export function lean(e) {
  if (e.pointerType !== 'mouse' || isStill()) return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  e.currentTarget.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
}

/** Counts up once, when it is first seen */
export function Count({ to, suffix = '' }) {
  const ref = useRef(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    if (isStill() || typeof IntersectionObserver === 'undefined') return undefined;
    let frame = 0;
    const io = new IntersectionObserver(([it]) => {
      if (!it.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 1100);
        setN(Math.round(to * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);
  return <b ref={ref}>{n}{suffix}</b>;
}

/** The grey pill in the menu slides to whatever is under the pointer */
export function useSlidingPill() {
  const ref = useRef(null);
  const slide = (link) => {
    const nav = ref.current;
    if (!nav) return;
    nav.style.setProperty('--pill-o', link ? 1 : 0);
    if (!link) return;
    nav.style.setProperty('--pill-x', `${link.offsetLeft}px`);
    nav.style.setProperty('--pill-w', `${link.offsetWidth}px`);
  };
  const rest = () => slide(ref.current?.querySelector('[aria-current]'));
  useEffect(() => {
    rest();
    document.fonts?.ready.then(rest);
  }, []);
  return { ref, onPointerOver: (e) => slide(e.target.closest('a') || ref.current.querySelector('[aria-current]')), onPointerLeave: rest };
}

/** A named cursor follows the pointer over a project card */
export const follow = (e) => {
  const card = e.currentTarget;
  const r = card.getBoundingClientRect();
  const zoom = r.width / card.offsetWidth || 1;
  card.style.setProperty('--cx', `${(e.clientX - r.left) / zoom}px`);
  card.style.setProperty('--cy', `${(e.clientY - r.top) / zoom}px`);
};
