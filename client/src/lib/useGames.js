import { useEffect, useRef, useState } from 'react';
import { games } from './api.js';
import { discountOf, finalPrice, sameId } from './game.js';
import { peek, prime, useResource } from './useResource.js';

export const PAGE_SIZE = 24;
const FILTERS = ['search', 'genre', 'studioId', 'maxPrice', 'sale', 'sort'];

export function gameQuery(params) {
  const query = {};
  for (const name of FILTERS) {
    const value = params.get(name);
    if (value) query[name] = value;
  }
  return query;
}

const byNewest = (a, b) => new Date(b.releaseDate ?? 0) - new Date(a.releaseDate ?? 0) || Number(b.id) - Number(a.id);

const SORTS = {
  newest: byNewest,
  rating: (a, b) => (b.positive ?? 0) - (a.positive ?? 0) || byNewest(a, b),
  price_asc: (a, b) => finalPrice(a) - finalPrice(b) || byNewest(a, b),
  price_desc: (a, b) => finalPrice(b) - finalPrice(a) || byNewest(a, b),
};

// While the server sends a plain array, the page narrows and sorts it here as well.
// Only "search" always stays with the server.
function arrange(items, query) {
  return items
    .filter(
      (game) =>
        (!query.genre || game.genre === query.genre) &&
        (!query.studioId || sameId(game.studioId, query.studioId)) &&
        (!query.sale || discountOf(game) > 0) &&
        (!query.maxPrice || finalPrice(game) <= Number(query.maxPrice))
    )
    .sort(SORTS[query.sort] ?? byNewest);
}

export async function fetchPage(query, page, limit, signal) {
  const result = await games.list({ ...query, page, limit }, signal);

  if (Array.isArray(result)) {
    const items = arrange(result, query);
    return { items, total: items.length, hasMore: result.length === limit, isArray: true, page: 1, limit };
  }
  const total = Number(result.total);
  return { items: result.data, total, hasMore: page * limit < total, isArray: false, page, limit };
}

function remember(key, state) {
  prime(key, state);
  state.items.forEach((game) => prime(`game:${game.id}`, game));
}

// A list of games that grows with "Show more".
// With { data, page, limit, total } it asks for the next page and adds it to the list.
// With a plain array it asks for a longer list, and stops when nothing new comes.
export function useGames(query) {
  const key = `games:${JSON.stringify(query)}`;
  const [state, setState] = useState(() => ({ key, list: peek(key) ?? null, error: null, loading: true }));
  const [attempt, setAttempt] = useState(0);
  const controller = useRef(null);

  // Keep the old covers on screen while the new ones load, so the grid can rearrange itself.
  if (state.key !== key) {
    setState({ key, list: peek(key) ?? state.list, error: null, loading: true });
  }

  useEffect(() => {
    const current = new AbortController();
    controller.current = current;

    fetchPage(query, 1, PAGE_SIZE, current.signal)
      .then((list) => {
        remember(key, list);
        if (!current.signal.aborted) setState({ key, list, error: null, loading: false });
      })
      .catch((error) => {
        if (!current.signal.aborted) setState({ key, list: null, error, loading: false });
      });

    return () => current.abort();
  }, [key, attempt]);

  async function showMore() {
    const { list } = state;
    const { signal } = controller.current;
    setState((previous) => ({ ...previous, loading: true }));

    try {
      const next = list.isArray
        ? await fetchPage(query, 1, list.limit + PAGE_SIZE, signal)
        : await fetchPage(query, list.page + 1, list.limit, signal);

      if (!list.isArray) {
        const known = new Set(list.items.map((game) => game.id));
        next.items = [...list.items, ...next.items.filter((game) => !known.has(game.id))];
      }
      remember(key, next);
      if (!signal.aborted) setState({ key, list: next, error: null, loading: false });
      return null;
    } catch (error) {
      if (!signal.aborted) setState((previous) => ({ ...previous, loading: false }));
      return error;
    }
  }

  function reload() {
    setState((previous) => ({ ...previous, error: null, loading: true }));
    setAttempt((n) => n + 1);
  }

  return { ...state, showMore, reload };
}

// Games by their ids, in the same order. A game that no longer exists is left out.
export function useGamesById(ids) {
  return useResource(ids.length > 0 ? `games-by-id:${ids.join()}` : null, async (signal) => {
    const found = await Promise.all(
      ids.map((id) =>
        games.get(id, signal).catch((error) => {
          if (error.status === 404) return null;
          throw error;
        })
      )
    );
    found.filter(Boolean).forEach((game) => prime(`game:${game.id}`, game));
    return found.filter(Boolean);
  });
}