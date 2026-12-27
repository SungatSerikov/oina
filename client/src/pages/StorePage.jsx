import { useRef } from 'react';
import { Link } from 'react-router';
import BuyButton from '../components/BuyButton.jsx';
import { GameLogo } from '../components/Cover.jsx';
import { GameGrid } from '../components/GameCard.jsx';
import { BackIcon, NextIcon } from '../components/Icons.jsx';
import PriceTag from '../components/PriceTag.jsx';
import { EmptyState, ErrorState } from '../components/Screen.jsx';
import Stage from '../components/Stage.jsx';
import { colorOf, discountOf, heroOf, isFree, wideOf } from '../lib/game.js';
import { prefersStill } from '../lib/motion.js';
import { tintStyle } from '../lib/tint.js';
import { useGames } from '../lib/useGames.js';
import { useGenres } from '../lib/useGenres.js';
import { prime } from '../lib/useResource.js';

const NEWEST = {};
const STAGE_SIZE = 6;
const NEW_SIZE = 10;

function pickForStage(games) {
  const withArt = games.filter(heroOf);
  const featured = withArt.filter((game) => game.featured);
  return (featured.length > 1 ? featured : withArt).slice(0, STAGE_SIZE);
}

function WideCard({ game }) {
  return (
    <li className="wide" data-game data-tint style={tintStyle(colorOf(game))}>
      <Link to={`/games/${game.id}`} viewTransition onClick={() => prime(`game:${game.id}`, game)}>
        <span className="wide-art">
          {wideOf(game) && <img src={wideOf(game)} alt="" loading="lazy" draggable="false" />}
          <GameLogo game={game} />
          <span className="wide-cut">−{discountOf(game)}%</span>
        </span>
        <span className="wide-text">
          <span className="wide-tagline">{game.tagline || game.title}</span>
          <PriceTag game={game} />
        </span>
      </Link>
    </li>
  );
}

function Sale({ games }) {
  const row = useRef(null);
  const slide = (side) =>
    row.current.scrollBy({ left: side * row.current.clientWidth * 0.8, behavior: prefersStill() ? 'auto' : 'smooth' });

  return (
    <section className="block" aria-labelledby="sale-title">
      <div className="block-head">
        <h2 id="sale-title">On sale this week</h2>
        <div className="block-arrows">
          <button type="button" className="round-button" aria-label="Previous offers" onClick={() => slide(-1)}><BackIcon /></button>
          <button type="button" className="round-button" aria-label="More offers" onClick={() => slide(1)}><NextIcon /></button>
        </div>
        <Link to="/browse?sale=1" viewTransition className="text-link">All offers</Link>
      </div>
      <ul className="wide-row" ref={row} tabIndex={0} aria-label="Games on sale">
        {games.map((game) => <WideCard key={game.id} game={game} />)}
      </ul>
    </section>
  );
}

// Big words. The one under the pointer is filled with a picture from its own genre.
function GenreIndex({ games }) {
  const genres = useGenres();
  return (
    <section className="block" aria-labelledby="genres-title">
      <h2 id="genres-title" className="visually-hidden">Genres</h2>
      <ul className="genre-index">
        {genres.map(({ id, name }) => {
          const picture = games.filter((game) => game.genre === name).map(wideOf).find(Boolean);
          return (
            <li key={id}>
              <Link
                to={`/browse?genre=${encodeURIComponent(name)}`}
                viewTransition
                style={picture ? { '--art': `url("${picture}")` } : undefined}
                data-art={Boolean(picture)}
              >
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function FreeGame({ game }) {
  return (
    <section className="free" data-game data-theme="dark" data-tint style={tintStyle(colorOf(game))} aria-label={`Free game: ${game.title}`}>
      {heroOf(game) && <img className="free-art" src={heroOf(game)} alt="" loading="lazy" />}
      <div className="free-text">
        <GameLogo game={game} />
        <p>{game.tagline}</p>
        <div className="actions">
          <BuyButton game={game} />
          <Link to={`/games/${game.id}`} viewTransition className="button button-glass" onClick={() => prime(`game:${game.id}`, game)}>
            About the game
          </Link>
        </div>
      </div>
      <span className="free-word" aria-hidden="true">free</span>
    </section>
  );
}

export default function StorePage() {
  const { list, error, reload } = useGames(NEWEST);

  if (error) {
    return (
      <div className="wrap page">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );
  }
  if (!list) return <div className="stage over-picture stage-loading" role="status" aria-label="Loading the store" />;
  if (list.items.length === 0) {
    return (
      <div className="wrap page">
        <EmptyState
          prop="crate"
          title="The shelves are still empty"
          actions={<Link to="/games/new" viewTransition className="button button-buy">Publish a game</Link>}
        >
          The first published game will take this whole screen.
        </EmptyState>
      </div>
    );
  }

  const games = list.items;
  const stage = pickForStage(games);
  const sale = games.filter((game) => discountOf(game) > 0).sort((a, b) => discountOf(b) - discountOf(a));
  const free = games.find((game) => isFree(game) && heroOf(game));

  return (
    <>
      {stage.length > 0 ? <Stage games={stage} /> : <h1 className="wrap page-title">Store</h1>}
      <div className="wrap store">
        {sale.length > 0 && <Sale games={sale} />}
        <GenreIndex games={games} />
        {free && <FreeGame game={free} />}
        <section className="block" aria-labelledby="new-title">
          <div className="block-head">
            <h2 id="new-title">New in the store</h2>
            <Link to="/browse" viewTransition className="text-link">All games</Link>
          </div>
          <GameGrid games={games.slice(0, NEW_SIZE)} />
        </section>
      </div>
    </>
  );
}
