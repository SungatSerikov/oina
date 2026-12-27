import { motion } from 'motion/react';
import { flyTo } from '../lib/motion.js';
import { toggleWish, useStore, wishStore } from '../lib/storage.js';
import { HeartIcon } from './Icons.jsx';

export default function WishButton({ game, withText = false, className = '' }) {
  const isWished = useStore(wishStore).includes(String(game.id));

  function handleClick(event) {
    if (!isWished) flyTo('wishlist', event.currentTarget.closest('[data-game]')?.querySelector('.cover-art'));
    toggleWish(game.id);
  }

  return (
    <motion.button
      type="button"
      className={`${withText ? 'button' : 'round-button'} wish ${className}`}
      aria-pressed={isWished}
      aria-label={withText ? undefined : `Wishlist ${game.title}`}
      onClick={handleClick}
      whileTap={{ scale: 0.88 }}
    >
      <motion.span className="wish-heart" animate={{ scale: isWished ? [1, 1.45, 1] : 1 }} initial={false}>
        <HeartIcon filled={isWished} />
      </motion.span>
      {withText && (isWished ? 'On your wishlist' : 'Add to wishlist')}
    </motion.button>
  );
}
