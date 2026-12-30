// Pictures are finished paintings (art/<name>.webp), except these: the dots of the cloth, and the khakhra, which still waits for its painting (art/<name>.svg).
export const DRAWN = new Set(['dots', 'food-khakhra']);
export const art = name => `art/${name}.${DRAWN.has(name) ? 'svg' : 'webp'}`;
