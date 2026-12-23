import React, { useEffect, useRef, useState } from 'react';
import { CaretRightIcon, CheckIcon } from './figmaIcons';

/**
 * Figma's dark dropdown menu. Submenus fly out on desktop and unfold in place on touch layouts.
 * item: { label, shortcut?, checked?, action?, href?, items?, divider? }
 */
function MenuList({ items, onClose, inline, label, nested }) {
  const [openIndex, setOpenIndex] = useState(null);
  const hasChecks = items.some((i) => i.checked !== undefined);

  return (
    <div
      className={`df-menu ${nested ? 'nested' : ''} ${inline ? 'inline' : ''}`}
      role="menu"
      aria-label={label}
    >
      {items.map((item, i) => {
        if (item.divider) return <div key={`d${i}`} className="df-menu-line" role="separator" />;
        const isOpen = openIndex === i;
        const body = (
          <>
            {hasChecks && <span className="df-menu-check">{item.checked && <CheckIcon />}</span>}
            <span className="df-menu-label">{item.label}</span>
            {item.shortcut && <span className="df-menu-shortcut">{item.shortcut}</span>}
            {item.items && <CaretRightIcon className={`df-menu-caret ${isOpen ? 'open' : ''}`} />}
          </>
        );
        if (item.href) {
          return (
            <a
              key={item.label}
              className="df-menu-row"
              role="menuitem"
              href={item.href}
              download
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => !inline && setOpenIndex(null)}
              onClick={onClose}
            >
              {body}
            </a>
          );
        }
        return (
          <div
            key={item.label}
            className="df-menu-item-wrap"
            onMouseEnter={() => !inline && setOpenIndex(item.items ? i : null)}
          >
            <button
              type="button"
              className={`df-menu-row ${isOpen ? 'open' : ''}`}
              role={item.checked !== undefined ? 'menuitemradio' : 'menuitem'}
              aria-checked={item.checked}
              aria-haspopup={item.items ? 'menu' : undefined}
              aria-expanded={item.items ? isOpen : undefined}
              onClick={() => {
                if (item.items) {
                  setOpenIndex(isOpen && inline ? null : i);
                  return;
                }
                onClose();
                if (item.action) item.action();
              }}
            >
              {body}
            </button>
            {item.items && isOpen && (
              <MenuList items={item.items} onClose={onClose} inline={inline} label={item.label} nested />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function FigmaMenu({ items, onClose, inline = false, label = 'Menu', className = '' }) {
  const ref = useRef(null);

  // Focus the first row on open, then give focus back to the button that opened the menu
  useEffect(() => {
    const opener = document.activeElement;
    ref.current?.querySelector('.df-menu-row')?.focus({ preventScroll: true });
    return () => opener?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onDown = (e) => {
      // The wrapper also holds the button that opened this menu, which toggles it by itself
      const host = ref.current?.parentElement;
      if (host && !host.contains(e.target)) onClose();
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [onClose]);

  const onKeyDown = (e) => {
    const handled = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Escape'];
    if (!handled.includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') return onClose();
    const menu = e.target.closest('.df-menu');
    if (e.key === 'ArrowRight') {
      if (e.target.getAttribute('aria-haspopup')) {
        if (e.target.getAttribute('aria-expanded') !== 'true') e.target.click();
        const wrap = e.target.parentElement;
        setTimeout(() => wrap.querySelector('.df-menu .df-menu-row')?.focus(), 0);
      }
      return undefined;
    }
    if (e.key === 'ArrowLeft') {
      menu.parentElement.closest('.df-menu-item-wrap')?.querySelector('.df-menu-row')?.focus();
      return undefined;
    }
    const rows = [...menu.querySelectorAll('.df-menu-row')].filter((r) => r.closest('.df-menu') === menu);
    const at = rows.indexOf(e.target);
    rows[(at + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length]?.focus();
    return undefined;
  };

  return (
    <div ref={ref} className={`df-menu-pop ${className}`} onKeyDown={onKeyDown}>
      <MenuList items={items} onClose={onClose} inline={inline} label={label} />
    </div>
  );
}
