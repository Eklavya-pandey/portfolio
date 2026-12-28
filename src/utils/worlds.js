import { THEMES } from '../context/ThemeContext';

/* Which themes a visitor has been to, and whether they still want invites to the others.
   The storage keys are shared with fullscreen-mario/Theme/india/worlds.js. */
const SEEN = 'naveen_worlds_seen'; // stays between visits
const OFF = 'naveen_invites_off'; // this visit only: an invite was closed
const SHOWN = 'naveen_invites_shown'; // this visit only: themes that already asked

export const WORLDS = [
  [THEMES.GAMING, 'Super Naveen'],
  [THEMES.EDITORIAL, 'Futuristic'],
  [THEMES.WINDOWS98, 'Windows 98'],
  [THEMES.DESIGNFILE, 'Design File'],
  [THEMES.SCROLL3D, '3D Scroll']
];

const read = (store, key) => {
  try {
    const list = JSON.parse(store().getItem(key));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};
const add = (store, key, id) => {
  const list = read(store, key);
  if (list.includes(id)) return;
  try {
    store().setItem(key, JSON.stringify([...list, id]));
  } catch {
    // Private windows may refuse storage; the invite then just forgets
  }
};
const local = () => window.localStorage;
const session = () => window.sessionStorage;

export const worldsSeen = () => read(local, SEEN).filter((id) => WORLDS.some(([w]) => w === id));
export const markWorldSeen = (id) => add(local, SEEN, id);
export const markInviteShown = (id) => add(session, SHOWN, id);
export const canInvite = (id) => {
  try {
    return session().getItem(OFF) !== '1' && !read(session, SHOWN).includes(id);
  } catch {
    return false;
  }
};
export const stopInvites = () => {
  try {
    session().setItem(OFF, '1');
  } catch {
    // Same as above
  }
};
