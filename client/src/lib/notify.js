import { createStore } from './storage.js';

export const toastStore = createStore([]);

const VISIBLE_MS = 5000;
let nextId = 1;

export function dismiss(id) {
  toastStore.set(toastStore.get().filter((toast) => toast.id !== id));
}

// tone is "good" or "bad"; action is an optional { label, onClick }.
export function notify(text, { tone = 'good', action } = {}) {
  const id = nextId++;
  toastStore.set([...toastStore.get().slice(-2), { id, text, tone, action }]);
  setTimeout(() => dismiss(id), VISIBLE_MS);
}
