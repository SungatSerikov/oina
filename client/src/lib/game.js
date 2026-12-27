// What the screens need to know about a game. Only id, title, genre and price are always there.

const GENRE_COLORS = {
  Action: '#5a35b8',
  Adventure: '#8c4a86',
  RPG: '#b5442a',
  Strategy: '#2f7fc4',
  Racing: '#b02f8f',
  Puzzle: '#4f8a3f',
  Simulation: '#1f8f6a',
  Horror: '#3a51b8',
};

export const colorOf = (game) => game?.color || GENRE_COLORS[game?.genre] || '#4a5f8f';

export const isFree = (game) => Number(game.price) === 0;
export const discountOf = (game) => (isFree(game) ? 0 : Math.min(Math.max(Number(game.discount) || 0, 0), 99));
export const finalPrice = (game) => Math.round(Number(game.price) * (1 - discountOf(game) / 100));

// The widest picture there is, for a background.
export const heroOf = (game) => game.hero || game.screenshots?.[0] || game.cover || null;
export const wideOf = (game) => game.screenshots?.[0] || game.hero || game.cover || null;

export const sameId = (a, b) => String(a) === String(b);