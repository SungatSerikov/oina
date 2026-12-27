import { useState } from 'react';
import { Link } from 'react-router';
import { GameGrid, GridSkeleton } from '../components/GameCard.jsx';
import { EmptyState, ErrorState } from '../components/Screen.jsx';
import { plural } from '../lib/format.js';
import { discountOf, sameId } from '../lib/game.js';
import { recentStore, useStore, wishStore } from '../lib/storage.js';
import { useGamesById } from '../lib/useGames.js';

function Recent({ except }) {
  const ids = useStore(recentStore).filter((id) => !except.includes(id)).slice(0, 5);
  const { data } = useGamesById(ids);
  if (!data?.length) return null;
  return (
    <section className="block">
      <h2>Seen recently</h2>
      <GameGrid games={data} />
    </section>
  );
}

export default function WishlistPage() {
  const ids = useStore(wishStore);
  const { data, error, reload } = useGamesById(ids);
  const [seen, setSeen] = useState([]);

  if (data && data !== seen) setSeen(data);
  const games = seen.filter((game) => ids.some((id) => sameId(id, game.id))).sort((a, b) => discountOf(b) - discountOf(a));
  const onSale = games.filter((game) => discountOf(game) > 0).length;

  return (
    <div className="wrap page">
      <header className="browse-head">
        <h1>Wishlist</h1>
        {games.length > 0 && <p>{plural(games.length, 'game', 'games')}{onSale > 0 && `, ${onSale} on sale now`}</p>}
      </header>
      {ids.length === 0 ? (
        <EmptyState prop="lantern" title="Nothing on the list yet" actions={<Link to="/browse" viewTransition className="button button-buy">Look around</Link>}>
          Press the heart on a game to keep an eye on its price.
        </EmptyState>
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : games.length > 0 ? (
        <GameGrid games={games} />
      ) : (
        <GridSkeleton count={ids.length} />
      )}
      <Recent except={ids} />
    </div>
  );
}
