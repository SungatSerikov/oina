import { useState } from 'react';
import { Link } from 'react-router';
import Cover from '../components/Cover.jsx';
import { EmptyState, ErrorState, SignInLink } from '../components/Screen.jsx';
import { formatDate, plural } from '../lib/format.js';
import { colorOf } from '../lib/game.js';
import { useUser } from '../lib/session.js';
import { tintStyle, useTint } from '../lib/tint.js';
import { useLibrary } from '../lib/useLibrary.js';
import { prime } from '../lib/useResource.js';

// Boxes stand on a shelf with their spines out. The chosen one slides out and turns its cover to you.
function Shelf({ games, chosen, onChoose }) {
  return (
    <ul className="shelf">
      {games.map((game) => (
        <li key={game.id} className="box" data-open={game.id === chosen.id} data-tint style={tintStyle(colorOf(game))}>
          <button type="button" aria-label={game.title} aria-pressed={game.id === chosen.id} onClick={() => onChoose(game)}>
            <span className="box-body">
              <span className="box-spine">
                {game.cover && <img src={game.cover} alt="" />}
                <span className="box-name">{game.title}</span>
              </span>
              <span className="box-front"><Cover game={game} lazy={false} /></span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Chosen({ game }) {
  return (
    <section className="chosen" key={game.id} aria-live="polite">
      <h2>{game.title}</h2>
      {game.tagline && <p>{game.tagline}</p>}
      {game.purchasedAt && <p className="note">Yours since {formatDate(game.purchasedAt)}</p>}
      <div className="actions">
        <Link to={`/games/${game.id}`} viewTransition className="button button-buy" onClick={() => prime(`game:${game.id}`, game)}>
          Game page and reviews
        </Link>
      </div>
    </section>
  );
}

export default function LibraryPage() {
  const user = useUser();
  const { data, error, reload } = useLibrary();
  const [chosenId, setChosenId] = useState(null);
  const chosen = data?.find((game) => game.id === chosenId) ?? data?.[0];
  useTint(chosen && colorOf(chosen));

  if (!user) {
    return (
      <div className="wrap page">
        <EmptyState prop="keys" title="Your shelf is behind this door" actions={<SignInLink />}>
          Sign in to see the games you own.
        </EmptyState>
      </div>
    );
  }
  if (error) return <div className="wrap page"><ErrorState error={error} onRetry={reload} /></div>;
  if (!data) return <div className="wrap page"><div className="shelf shelf-loading" role="status" aria-label="Loading your library" /></div>;
  if (data.length === 0) {
    return (
      <div className="wrap page">
        <EmptyState prop="chest" title="An empty shelf is a good start" actions={<Link to="/browse?maxPrice=0" viewTransition className="button button-buy">Get a free game</Link>}>
          Every game you buy will stand here.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="wrap page library">
      <header className="browse-head">
        <h1>Library</h1>
        <p>{plural(data.length, 'game', 'games')}</p>
      </header>
      <Shelf games={data} chosen={chosen} onChoose={(game) => setChosenId(game.id)} />
      <Chosen game={chosen} key={chosen.id} />
    </div>
  );
}
