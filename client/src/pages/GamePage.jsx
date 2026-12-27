import { motion, useScroll, useTransform } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import BuyButton from '../components/BuyButton.jsx';
import Cover, { GameLogo } from '../components/Cover.jsx';
import { ConfirmDialog } from '../components/Dialog.jsx';
import Gallery from '../components/Gallery.jsx';
import { GameGrid, tilt } from '../components/GameCard.jsx';
import { EditIcon } from '../components/Icons.jsx';
import PriceTag from '../components/PriceTag.jsx';
import Reviews, { Score } from '../components/Reviews.jsx';
import { ErrorState } from '../components/Screen.jsx';
import WishButton from '../components/WishButton.jsx';
import { games } from '../lib/api.js';
import { formatDate } from '../lib/format.js';
import { colorOf, heroOf, sameId } from '../lib/game.js';
import { notify } from '../lib/notify.js';
import { useCanEdit } from '../lib/session.js';
import { forgetGame, rememberVisit } from '../lib/storage.js';
import { useTint } from '../lib/tint.js';
import { useGames } from '../lib/useGames.js';
import { useResource } from '../lib/useResource.js';

const NEEDS = [
  ['os', 'System'],
  ['cpu', 'Processor'],
  ['memory', 'Memory'],
  ['graphics', 'Graphics'],
  ['storage', 'Storage'],
];

function OwnerTools({ game }) {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await games.remove(game.id);
      forgetGame(game.id);
      notify(`${game.title} is deleted`);
      navigate('/browse', { replace: true, viewTransition: true });
    } catch (error) {
      notify(error.message, { tone: 'bad' });
      setBusy(false);
      setAsking(false);
    }
  }

  return (
    <div className="owner-tools">
      <Link to={`/games/${game.id}/edit`} viewTransition className="button"><EditIcon />Edit</Link>
      <button type="button" className="button button-danger" onClick={() => setAsking(true)}>Delete</button>
      <ConfirmDialog
        open={asking}
        title={`Delete ${game.title}?`}
        text="It will disappear from the store. This cannot be undone."
        action="Delete the game"
        busy={busy}
        onConfirm={remove}
        onClose={() => setAsking(false)}
      />
    </div>
  );
}

function Similar({ game }) {
  const { list } = useGames({ genre: game.genre });
  const { list: all } = useGames({});
  const others = [...(list?.items ?? []), ...(all?.items ?? [])].filter((item) => !sameId(item.id, game.id));
  const picked = [...new Map(others.map((item) => [String(item.id), item])).values()].slice(0, 5);
  if (picked.length === 0) return null;
  return (
    <section className="block" aria-labelledby="similar-title">
      <div className="block-head">
        <h2 id="similar-title">Play next</h2>
        <Link to={`/browse?genre=${encodeURIComponent(game.genre)}`} viewTransition className="text-link">More {game.genre}</Link>
      </div>
      <GameGrid games={picked} morph={false} />
    </section>
  );
}

export default function GamePage() {
  const { id } = useParams();
  const { data: game, error, reload } = useResource(`game:${id}`, (signal) => games.get(id, signal));
  const canEdit = useCanEdit(game);
  const { scrollY } = useScroll();
  const artY = useTransform(scrollY, [0, 700], [0, 170]);
  useTint(game && colorOf(game));

  useEffect(() => {
    if (game) rememberVisit(id);
  }, [id, Boolean(game)]);

  if (error) {
    return (
      <div className="wrap page">
        <ErrorState error={error} onRetry={reload}>
          <Link to="/browse" viewTransition className="button">All games</Link>
        </ErrorState>
      </div>
    );
  }
  if (!game) return <div className="game-top over-picture stage-loading" role="status" aria-label="Loading the game" />;

  const pictures = game.screenshots?.length ? game.screenshots : [game.hero].filter(Boolean);
  const facts = [
    ['Studio', game.studioName && <Link to={`/studios/${game.studioId}`} viewTransition className="text-link">{game.studioName}</Link>],
    ['Released', formatDate(game.releaseDate)],
    ['Genre', <Link key="genre" to={`/browse?genre=${encodeURIComponent(game.genre)}`} viewTransition className="text-link">{game.genre}</Link>],
    ['Players', game.players],
  ].filter(([, value]) => value);
  const needs = NEEDS.filter(([key]) => game.requirements?.[key]);

  return (
    <article className="game" data-game>
      <div className="game-top over-picture" data-theme="dark">
        {heroOf(game) && <motion.img className="game-art" src={heroOf(game)} alt="" style={{ y: artY }} fetchPriority="high" />}
        <div className="game-shade" />
        <div className="wrap game-heading">
          <h1><GameLogo game={game} /></h1>
          {game.tagline && <p>{game.tagline}</p>}
        </div>
      </div>

      <div className="wrap game-body">
        <aside className="buy-box">
          <div className="buy-cover" {...tilt}>
            <Cover game={game} lazy={false} style={{ viewTransitionName: 'cover' }}><span className="cover-light" /></Cover>
          </div>
          <PriceTag game={game} big />
          <BuyButton game={game} />
          <WishButton game={game} withText />
          {game.reviewCount > 0 && (
            <p className="buy-score">
              <Score positive={game.positive} />
              <span>{game.positive}% recommend it</span>
            </p>
          )}
          <dl className="facts">
            {facts.map(([name, value]) => (
              <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          {canEdit && <OwnerTools game={game} />}
        </aside>

        <div className="game-main">
          <Gallery images={[...new Set(pictures)]} title={game.title} />
          {game.description && (
            <section className="about">
              {game.description.split(/\n{2,}/).map((part, i) => <p key={i}>{part}</p>)}
            </section>
          )}
          {game.tags?.length > 0 && (
            <ul className="tags" aria-label="Tags">
              {game.tags.map((tag) => (
                <li key={tag}><Link to={`/browse?search=${encodeURIComponent(tag)}`} viewTransition className="tag">{tag}</Link></li>
              ))}
            </ul>
          )}
          {needs.length > 0 && (
            <section className="needs" aria-labelledby="needs-title">
              <h2 id="needs-title">What it needs</h2>
              <dl>
                {needs.map(([key, name]) => (
                  <div key={key}><dt>{name}</dt><dd>{game.requirements[key]}</dd></div>
                ))}
              </dl>
            </section>
          )}
          <Reviews key={id} game={game} />
        </div>
      </div>
      <div className="wrap"><Similar game={game} /></div>
    </article>
  );
}
