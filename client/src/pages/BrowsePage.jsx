import { AnimatePresence, motion } from 'motion/react';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { GameGrid, GridSkeleton } from '../components/GameCard.jsx';
import { CloseIcon } from '../components/Icons.jsx';
import { EmptyState, ErrorState } from '../components/Screen.jsx';
import { formatNumber, plural } from '../lib/format.js';
import { colorOf } from '../lib/game.js';
import { spring } from '../lib/motion.js';
import { notify } from '../lib/notify.js';
import { useTint } from '../lib/tint.js';
import { gameQuery, useGames } from '../lib/useGames.js';
import { useGenres } from '../lib/useGenres.js';

const PRICES = [
  ['', 'Any price'],
  ['0', 'Free'],
  ...[3000, 5000, 10000].map((price) => [String(price), `Under ${formatNumber(price)} ₸`]),
];
const SORTS = [
  ['', 'Newest first'],
  ['rating', 'Best rated'],
  ['price_asc', 'Cheapest first'],
  ['price_desc', 'Most expensive first'],
];

function Select({ label, value, options, onChange }) {
  return (
    <label className="select">
      <span className="visually-hidden">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </label>
  );
}

export default function BrowsePage() {
  const [params, setParams] = useSearchParams();
  const query = useMemo(() => gameQuery(params), [params]);
  const { list, error, loading, showMore, reload } = useGames(query);
  const genres = useGenres();
  useTint(query.genre ? colorOf({ genre: query.genre }) : null);

  function change(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  async function handleMore() {
    const failure = await showMore();
    if (failure) notify(failure.message, { tone: 'bad' });
  }

  const title = query.search ? `“${query.search}”` : query.genre || (query.sale ? 'On sale' : 'All games');
  const filtered = Object.keys(query).some((name) => name !== 'sort');

  return (
    <div className="wrap page">
      <header className="browse-head">
        <h1 key={title}>{title}</h1>
        {list && !error && <p aria-live="polite">{plural(list.total, 'game', 'games')}</p>}
      </header>

      <div className="filters">
        <ul className="chips" aria-label="Genre">
          {[{ id: 'all', name: '' }, ...genres].map(({ id, name }) => {
            const isOn = (query.genre ?? '') === name;
            return (
              <li key={id}>
                <button type="button" className="chip" aria-pressed={isOn} onClick={() => change('genre', name)}>
                  {isOn && <motion.span layoutId="chip" className="chip-back" transition={spring} />}
                  <span>{name || 'All'}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="filters-end">
          <button type="button" className="switch" role="switch" aria-checked={Boolean(query.sale)} onClick={() => change('sale', query.sale ? '' : '1')}>
            <span className="switch-track"><span /></span>
            On sale
          </button>
          <Select label="Price" value={query.maxPrice ?? ''} options={PRICES} onChange={(value) => change('maxPrice', value)} />
          <Select label="Order" value={query.sort ?? ''} options={SORTS} onChange={(value) => change('sort', value)} />
          <AnimatePresence>
            {filtered && (
              <motion.button
                type="button"
                className="text-button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setParams({}, { replace: true, preventScrollReset: true })}
              >
                <CloseIcon />
                Reset
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!error && !list && <GridSkeleton />}
      {!error && list?.items.length === 0 && !loading && (
        <EmptyState
          prop="lantern"
          title="No games like this"
          actions={
            filtered && (
              <button type="button" className="button button-buy" onClick={() => setParams({}, { replace: true })}>
                Show all games
              </button>
            )
          }
        >
          {filtered ? 'Try another genre or a higher price.' : 'Published games will appear here.'}
        </EmptyState>
      )}
      {!error && list?.items.length > 0 && (
        <>
          <GameGrid games={list.items} loading={loading} eager={6} />
          {list.hasMore && (
            <div className="more">
              <button type="button" className="button" onClick={handleMore} disabled={loading}>
                {loading ? 'Loading…' : 'Show more'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
