import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { orders } from '../lib/api.js';
import { isFree } from '../lib/game.js';
import { flyTo } from '../lib/motion.js';
import { notify } from '../lib/notify.js';
import { useUser } from '../lib/session.js';
import { addToCart, cartStore, useStore } from '../lib/storage.js';
import { useLibrary } from '../lib/useLibrary.js';
import { CartIcon, CheckIcon, ShelfIcon } from './Icons.jsx';

// One button that always offers the next step: get a free game, add to the cart, open the cart or the library.
export default function BuyButton({ game, className = '' }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useUser();
  const { owns, reload } = useLibrary();
  const inCart = useStore(cartStore).includes(String(game.id));
  const [busy, setBusy] = useState(false);
  const go = (to, options) => navigate(to, { viewTransition: true, ...options });

  async function getFree() {
    if (!user) return go('/login', { state: { from: pathname } });
    setBusy(true);
    try {
      await orders.create([game.id]);
      reload();
      notify(`${game.title} is in your library.`, { action: { label: 'Open', onClick: () => go('/library') } });
    } catch (error) {
      notify(error.message, { tone: 'bad' });
    }
    setBusy(false);
    return undefined;
  }

  function add(event) {
    const area = event.currentTarget.closest('[data-game]');
    flyTo('cart', area?.querySelector('.cover-art') ?? document.querySelector('[data-game] .cover-art'));
    addToCart(game.id);
    notify(`${game.title} is in your cart.`, { action: { label: 'Open cart', onClick: () => go('/cart') } });
  }

  if (owns(game.id)) {
    return (
      <button type="button" className={`button button-glass ${className}`} onClick={() => go('/library')}>
        <ShelfIcon />
        In your library
      </button>
    );
  }
  if (isFree(game)) {
    return (
      <button type="button" className={`button button-buy ${className}`} onClick={getFree} disabled={busy}>
        <ShelfIcon />
        {busy ? 'Adding…' : 'Add to library'}
      </button>
    );
  }
  return inCart ? (
    <button type="button" className={`button button-glass ${className}`} onClick={() => go('/cart')}>
      <CheckIcon />
      In your cart
    </button>
  ) : (
    <button type="button" className={`button button-buy ${className}`} onClick={add}>
      <CartIcon />
      Add to cart
    </button>
  );
}
