import { auth, NotConnectedError } from './api.js';
import { sameId } from './game.js';
import { sessionStore, useStore } from './storage.js';
import { clearCache, useResource } from './useResource.js';

export const useUser = () => useStore(sessionStore)?.user ?? null;

export function signIn({ token, user }) {
  clearCache();
  sessionStore.set({ token, user });
}

export function signOut() {
  clearCache();
  sessionStore.set(null);
}

export function updateUser(user) {
  sessionStore.set({ ...sessionStore.get(), user });
}

// Does the server have accounts at all? Before it does, anyone may change any game.
let answer = null;

function askOnce() {
  answer ??= auth
    .me()
    .then(() => true)
    .catch((error) => {
      if (error instanceof NotConnectedError) return false;
      answer = null;
      return true;
    });
  return answer;
}

export function useHasAccounts() {
  const user = useUser();
  const { data } = useResource(user ? null : 'accounts', askOnce);
  return user ? true : data;
}

// The server has the last word. This only decides whether to show the buttons.
export function useCanEdit(game) {
  const user = useUser();
  const hasAccounts = useHasAccounts();
  if (!game || hasAccounts === undefined || hasAccounts === null) return false;
  if (!hasAccounts) return true;
  return Boolean(user) && (!game.ownerId || sameId(game.ownerId, user.id));
}
