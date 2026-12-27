import { useCallback, useEffect, useState } from 'react';

// Data already seen is shown at once and refreshed in the background.
// This is what lets a card turn into its page without a loading screen in between.
const cache = new Map();

export const prime = (key, data) => cache.set(key, data);
export const peek = (key) => cache.get(key);
export const clearCache = () => cache.clear();

const start = (key) => ({ key, data: cache.get(key) ?? null, error: null, loading: true });

export function useResource(key, load) {
  const [state, setState] = useState(() => start(key));
  const [attempt, setAttempt] = useState(0);

  if (state.key !== key) setState(start(key));

  useEffect(() => {
    if (key === null) return undefined;
    const controller = new AbortController();
    const isCurrent = () => !controller.signal.aborted;

    load(controller.signal)
      .then((data) => {
        cache.set(key, data);
        if (isCurrent()) setState({ key, data, error: null, loading: false });
      })
      .catch((error) => {
        if (!isCurrent()) return;
        cache.delete(key);
        setState({ key, data: null, error, loading: false });
      });

    return () => controller.abort();
  }, [key, attempt]);

  const reload = useCallback(() => {
    setState((previous) => ({ ...previous, error: null, loading: true }));
    setAttempt((n) => n + 1);
  }, []);

  const setData = useCallback(
    (change) =>
      setState((previous) => {
        const data = change(previous.data);
        cache.set(previous.key, data);
        return { ...previous, data };
      }),
    []
  );

  return { ...state, reload, setData };
}
