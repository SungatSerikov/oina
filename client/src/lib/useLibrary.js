import { getLibrary, toArray } from './api.js';
import { sameId } from './game.js';
import { useUser } from './session.js';
import { useResource } from './useResource.js';

// The games of the person who is signed in. owns() stays false while the server has no library.
export function useLibrary() {
  const user = useUser();
  const library = useResource(user ? `library:${user.id}` : null, (signal) => getLibrary(signal).then(toArray));
  return { ...library, owns: (id) => Boolean(library.data?.some((game) => sameId(game.id, id))) };
}