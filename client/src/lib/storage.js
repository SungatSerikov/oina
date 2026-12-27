import { useSyncExternalStore } from 'react';

// Small shared values. With a key they are kept in the browser between visits,
// without one they live until the tab closes. Components read them with useStore.

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function createStore(fallback, key) {
  let value = key ? read(key, fallback) : fallback;
  const listeners = new Set();

  return {
    get: () => value,
    set(next) {
      value = next;
      try {
        if (key) localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Private mode or a full disk: the value still works until the tab closes.
      }
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const useStore = (store) => useSyncExternalStore(store.subscribe, store.get);

export const wishStore = createStore([], 'oina.wishlist');
export const cartStore = createStore([], 'oina.cart');
export const recentStore = createStore([], 'oina.recent');
export const themeStore = createStore('dark', 'oina.theme');
export const draftStore = createStore(null, 'oina.draft');
export const sessionStore = createStore(null, 'oina.session'); // { token, user }

const RECENT_LIMIT = 8;

const without = (ids, id) => ids.filter((item) => item !== String(id));

export function toggleWish(id) {
  const ids = wishStore.get();
  wishStore.set(ids.includes(String(id)) ? without(ids, id) : [String(id), ...ids]);
}

export const addToCart = (id) => cartStore.set([...without(cartStore.get(), id), String(id)]);
export const removeFromCart = (id) => cartStore.set(without(cartStore.get(), id));

export function rememberVisit(id) {
  recentStore.set([String(id), ...without(recentStore.get(), id)].slice(0, RECENT_LIMIT));
}

// After a game is deleted, nothing kept in the browser should point to it.
export function forgetGame(id) {
  for (const store of [wishStore, cartStore, recentStore]) store.set(without(store.get(), id));
}
