import React, { useLayoutEffect, useRef } from 'react';

const px = (v) => (v === '' || v === undefined || Number.isNaN(Number(v)) ? v : `${v}px`);

/* Path data for a list of pen points: { x, y, hx, hy } (hx/hy: the curve handle, relative to the point) */
export const penPath = (points, closed) => {
  const curve = (a, b) =>
    a.hx || a.hy || b.hx || b.hy
      ? `C${a.x + (a.hx || 0)} ${a.y + (a.hy || 0)} ${b.x - (b.hx || 0)} ${b.y - (b.hy || 0)} ${b.x} ${b.y}`
      : `L${b.x} ${b.y}`;
  const d = points.map((p, i) => (i ? curve(points[i - 1], p) : `M${p.x} ${p.y}`));
  if (closed) d.push(curve(points[points.length - 1], points[0]), 'Z');
  return d.join(' ');
};

/** Changes made to the layers of the page itself, written as CSS, so undoing one is simply leaving it out */
export function layerCss(styles, frameIds, drawnIds, hiddenIds, deletedIds) {
  const at = (id) => `.df-canvas-transform #${CSS.escape(id)}`;
  const rules = Object.entries(styles)
    .filter(([id]) => !drawnIds.includes(id))
    .map(([id, s]) => {
      const css = [];
      const add = (name, value) => value !== undefined && value !== '' && css.push(`${name}:${value} !important`);
      if (!frameIds.includes(id)) {
        // The label of a frame moves with it, so the frame's wrapper takes these two
        if (s.x || s.y) add('translate', `${s.x || 0}px ${s.y || 0}px`);
        add('opacity', s.opacity);
      }
      add('width', px(s.width));
      add('height', px(s.height));
      if (s.width !== undefined) add('max-width', 'none');
      add('background', s.backgroundColor);
      add('color', s.color);
      add('font-size', px(s.fontSize));
      add('border', s.border);
      add('border-radius', px(s.borderRadius));
      add('display', s.display);
      add('flex-direction', s.flexDirection);
      add('gap', px(s.gap));
      add('padding', px(s.padding));
      const own = `${at(id)}{${css.join(';')}}`;
      // Headlines carry their own size and colour, so these two have to reach them as well
      const inner = [];
      if (s.color) inner.push(`color:${s.color} !important`);
      if (s.fontSize) inner.push(`font-size:${s.fontSize}px !important`);
      return inner.length ? `${own}${at(id)} :is(h1,h2,h3,p,span,li,a){${inner.join(';')}}` : own;
    });
  hiddenIds.forEach((id) => rules.push(`${at(id)}{visibility:hidden !important}`));
  deletedIds.forEach((id) => rules.push(`${at(id)}{display:none !important}`));
  return rules.join('\n');
}

const CORNERS = ['tl', 'tr', 'bl', 'br'];

/** A frame, rectangle, text or pen drawing made by the visitor */
export default function Drawn({ elem, style = {}, isSelected, isTyping, scale, onType, onTypeEnd, onResizeStart }) {
  const textRef = useRef(null);
  const x = elem.x + (style.x || 0);
  const y = elem.y + (style.y || 0);
  const isText = elem.type === 'text';
  const isPath = elem.type === 'path';
  const w = Number(style.width) || elem.w;
  const h = Number(style.height) || elem.h;

  // The browser owns the text while it is being typed
  useLayoutEffect(() => {
    if (textRef.current && textRef.current.textContent !== elem.text) textRef.current.textContent = elem.text;
  }, [elem.text]);
  useLayoutEffect(() => {
    const el = textRef.current;
    if (!isTyping || !el) return;
    el.focus({ preventScroll: true });
    const range = document.createRange();
    range.selectNodeContents(el);
    const picked = window.getSelection();
    picked.removeAllRanges();
    picked.addRange(range);
  }, [isTyping]);

  const box = {
    left: x,
    top: y,
    opacity: style.opacity,
    '--one': `${1 / scale}px` // one pixel on the screen at any zoom
  };
  if (!isText || style.width) box.width = w;
  if (!isText || style.height) box.height = h;
  if (!isPath) {
    box.background = style.backgroundColor || (elem.type === 'frame' ? '#FFFFFF' : elem.type === 'rect' ? '#D9D9D9' : 'transparent');
    box.border = style.border;
    box.borderRadius = style.borderRadius;
    box.padding = style.padding;
  }
  if (isText) {
    box.fontSize = style.fontSize || 24;
    box.color = style.color || '#1E1E1E';
  }

  return (
    <div id={elem.id} data-fig-node={elem.type} className={`df-drawn is-${elem.type} ${isSelected ? 'is-picked' : ''}`} style={box}>
      {elem.type === 'frame' && <span className="df-drawn-name">{elem.name}</span>}
      {isText && (
        <div
          ref={textRef}
          className="df-drawn-text"
          contentEditable={isTyping ? 'plaintext-only' : false}
          suppressContentEditableWarning
          spellCheck={false}
          role={isTyping ? 'textbox' : undefined}
          aria-label={isTyping ? 'Text layer' : undefined}
          onPointerDown={isTyping ? (e) => e.stopPropagation() : undefined}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              e.currentTarget.blur();
            }
          }}
          onBlur={(e) => {
            if (!isTyping) return;
            onType(elem.id, e.currentTarget.textContent);
            onTypeEnd();
          }}
        />
      )}
      {isPath && (
        <svg width={w} height={h} viewBox={`0 0 ${elem.w} ${elem.h}`} preserveAspectRatio="none" aria-hidden="true">
          <path
            d={penPath(elem.points, elem.closed)}
            fill={style.backgroundColor || (elem.closed ? '#D9D9D9' : 'none')}
            stroke={style.borderColor || '#1E1E1E'}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {isSelected && !isTyping && (
        <>
          {!isText && CORNERS.map((c) => (
            <i key={c} className={`df-grip ${c}`} onPointerDown={(e) => onResizeStart(e, elem.id, c, { x: style.x || 0, y: style.y || 0, w, h })} />
          ))}
          {!isText && <span className="df-drawn-size">{Math.round(w)} × {Math.round(h)}</span>}
        </>
      )}
    </div>
  );
}
