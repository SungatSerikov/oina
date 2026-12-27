import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { colorOf, heroOf } from '../lib/game.js';
import { prefersStill } from '../lib/motion.js';
import { useTint } from '../lib/tint.js';
import { prime } from '../lib/useResource.js';
import BuyButton from './BuyButton.jsx';
import Cover, { GameLogo } from './Cover.jsx';
import { PauseIcon, PlayIcon } from './Icons.jsx';
import PriceTag from './PriceTag.jsx';

const EASE = [0.76, 0, 0.18, 1];

// The new picture is uncovered by a slanted edge that comes from the side of the chosen game.
const art = {
  hidden: (side) => ({
    clipPath: side > 0 ? 'polygon(125% 0%, 125% 0%, 100% 100%, 100% 100%)' : 'polygon(0% 0%, 0% 0%, -25% 100%, -25% 100%)',
  }),
  shown: { clipPath: 'polygon(0% 0%, 125% 0%, 100% 100%, -25% 100%)', transition: { duration: 1, ease: EASE } },
  // The old picture stays under the new one until it is covered.
  gone: { scale: 1.1, transition: { duration: 1.05, ease: EASE } },
};

const text = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07, delayChildren: 0.3 } },
  gone: { opacity: 0, transition: { duration: 0.2 } },
};
const line = {
  hidden: { y: 34, opacity: 0 },
  shown: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 240, damping: 26 } },
};

export default function Stage({ games }) {
  const [index, setIndex] = useState(0);
  const [side, setSide] = useState(1);
  const [paused, setPaused] = useState(prefersStill);
  const [held, setHeld] = useState(false);
  const game = games[index % games.length];
  const next = games[(index + 1) % games.length];
  useTint(colorOf(game));

  // The picture leans a little after the pointer.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const slow = { stiffness: 60, damping: 20 };
  const moveX = useSpring(useTransform(x, [-1, 1], [18, -18]), slow);
  const moveY = useSpring(useTransform(y, [-1, 1], [10, -10]), slow);

  useEffect(() => {
    const image = new Image();
    image.src = heroOf(next) ?? '';
  }, [next]);

  function show(position, from = Math.sign(position - index) || 1) {
    setSide(from);
    setIndex((position + games.length) % games.length);
  }

  function handleMove(event) {
    if (event.pointerType !== 'mouse' || prefersStill()) return;
    x.set((event.clientX / window.innerWidth) * 2 - 1);
    y.set((event.clientY / window.innerHeight) * 2 - 1);
  }

  function handleKey(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    show(index + step, step);
    event.currentTarget.querySelectorAll('button')[(index + step + games.length) % games.length]?.focus();
  }

  return (
    <section className="stage over-picture" data-theme="dark" aria-roledescription="carousel" aria-label="Featured games" onPointerMove={handleMove}>
      <motion.div
        className="stage-view"
        onPanEnd={(event, { offset }) => {
          if (event.pointerType !== 'mouse' && Math.abs(offset.x) > 60) show(index - Math.sign(offset.x), -Math.sign(offset.x));
        }}
      >
        <AnimatePresence initial={false} custom={side}>
          <motion.div className="stage-art" key={game.id} custom={side} variants={art} initial="hidden" animate="shown" exit="gone">
            <motion.picture style={{ x: moveX, y: moveY }}>
              {game.cover && <source media="(max-width: 700px) and (orientation: portrait)" srcSet={game.cover} />}
              <img src={heroOf(game)} alt="" draggable="false" fetchPriority="high" />
            </motion.picture>
          </motion.div>
        </AnimatePresence>
        <div className="stage-shade" />
      </motion.div>

      <div className="stage-content" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div className="stage-text" key={game.id} variants={text} initial="hidden" animate="shown" exit="gone" data-game>
            <motion.h1 variants={line}>
              <Link to={`/games/${game.id}`} viewTransition onClick={() => prime(`game:${game.id}`, game)}>
                <GameLogo game={game} />
              </Link>
            </motion.h1>
            <motion.p variants={line} className="stage-tagline">{game.tagline}</motion.p>
            <motion.div variants={line} className="stage-buy">
              <PriceTag game={game} big />
              <BuyButton game={game} />
              <Link to={`/games/${game.id}`} viewTransition className="button button-glass" onClick={() => prime(`game:${game.id}`, game)}>
                Details
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="stage-rail">
          <button type="button" className="round-button stage-pause" aria-label={paused ? 'Play the slideshow' : 'Pause the slideshow'} onClick={() => setPaused(!paused)}>
            {paused ? <PlayIcon /> : <PauseIcon />}
          </button>
          <div className="stage-picks" role="group" aria-label="Choose a game" onKeyDown={handleKey}>
            {games.map((item, position) => (
              <button
                type="button"
                key={item.id}
                className="stage-pick"
                aria-label={item.title}
                aria-current={item.id === game.id}
                onClick={() => show(position)}
              >
                <Cover game={item} lazy={false} />
                {item.id === game.id && (
                  <span className="stage-time">
                    <span
                      key={game.id}
                      style={{ animationPlayState: paused || held ? 'paused' : 'running' }}
                      onAnimationEnd={() => show(index + 1, 1)}
                    />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
