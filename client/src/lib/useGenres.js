import { genres, toArray } from './api.js';
import { useResource } from './useResource.js';

export const DEFAULT_GENRES = ['Action', 'Adventure', 'RPG', 'Strategy', 'Racing', 'Puzzle', 'Simulation', 'Horror'];

// Until the server has genres of its own, the usual ones are offered.
export function useGenres() {
  const { data } = useResource('genres', (signal) => genres.list({ limit: 100 }, signal).then(toArray));
  return data?.length ? data : DEFAULT_GENRES.map((name) => ({ id: name, name }));
}