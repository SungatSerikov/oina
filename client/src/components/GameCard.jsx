import { motion } from 'motion/react';
import { Link, useViewTransitionState } from 'react-router';
import { prefersStill, spring } from '../lib/motion.js';
import { prime } from '../lib/useResource.js';
import Cover from './Cover.jsx';
import PriceTag from './PriceTag.jsx';
import WishButton from './WishButton.jsx';

const MAX_TILT = 11;

// The box turns towards the pointer and catches the light. CSS does the drawing.
export const tilt = {
  onPointerMove(event) {
    if (event.pointerType !== 'mouse' || prefersStill()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const { style } = event.currentTarget;
    style.setProperty('--turn-y', `${(x - 0.5) * 2 * MAX_TILT}deg`);
    style.setProperty('--turn-x', `${(0.5 - y) * 2 * MAX_TILT}deg`);
    style.setProperty('--light-x', `${x * 100}%`);
    style.setProperty('--light-y', `${y * 100}%`);
  },
  onPointerLeave({ currentTarget: { style } }) {
    for (const name of ['--turn-x', '--turn-y', '--light-x', '--light-y']) style.removeProperty(name);
  },
};

// morph: the cover grows into the cover on the game's own page. That page has one already, so there it is off.
export default function GameCard({ game, lazy = true, morph = true }) {
  const to = `/games/${game.id}`;
  const opening = useViewTransitionState(to) && morph;

  return (
    <motion.li layout="position" className="card" data-game transition={spring}>
      <Link to={to} viewTransition className="card-link" onClick={() => prime(`game:${game.id}`, game)} {...tilt}>
        <Cover game={game} lazy={lazy} style={opening ? { viewTransitionName: 'cover' } : undefined}>
          <span className="cover-light" />
        </Cover>
        <span className="card-text">
          <span className="card-title">{game.title}</span>
          <span className="card-meta">{game.genre}</span>
        </span>
      </Link>
      <div className="card-bottom">
        <PriceTag game={game} />
        <WishButton game={game} />
      </div>
    </motion.li>
  );
}

export function GameGrid({ games, loading = false, eager = 0, morph = true }) {
  return (
    <ul className="grid" aria-busy={loading}>
      {games.map((game, index) => (
        <GameCard key={game.id} game={game} lazy={index >= eager} morph={morph} />
      ))}
    </ul>
  );
}

export const GridSkeleton = ({ count = 10 }) => (
  <div className="grid" role="status" aria-label="Loading games">
    {Array.from({ length: count }, (_, i) => (
      <span className="card-skeleton" key={i} style={{ '--i': i }} />
    ))}
  </div>
);
