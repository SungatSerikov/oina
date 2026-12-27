import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import Cover from '../components/Cover.jsx';
import { CloseIcon, ShelfIcon } from '../components/Icons.jsx';
import Price from '../components/Price.jsx';
import PriceTag from '../components/PriceTag.jsx';
import { EmptyState, ErrorState, FormError, SignInLink } from '../components/Screen.jsx';
import { orders } from '../lib/api.js';
import { plural } from '../lib/format.js';
import { colorOf, finalPrice, sameId } from '../lib/game.js';
import { spring } from '../lib/motion.js';
import { useUser } from '../lib/session.js';
import { cartStore, removeFromCart, useStore } from '../lib/storage.js';
import { useTint } from '../lib/tint.js';
import { useGamesById } from '../lib/useGames.js';
import { useLibrary } from '../lib/useLibrary.js';

const sum = (games, price) => games.reduce((total, game) => total + price(game), 0);

// The bought boxes fall into place one after another.
function Done({ games }) {
  return (
    <div className="done" role="status">
      <ul className="done-boxes">
        {games.map((game, i) => (
          <motion.li
            key={game.id}
            initial={{ y: -420, rotate: i % 2 ? 24 : -24, opacity: 0 }}
            animate={{ y: 0, rotate: (i - (games.length - 1) / 2) * 5, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 190, damping: 15, delay: 0.1 + i * 0.13 }}
          >
            <Cover game={game} lazy={false} />
          </motion.li>
        ))}
      </ul>
      <h1>{games.length === 1 ? `${games[0].title} is yours` : `${plural(games.length, 'game is', 'games are')} yours`}</h1>
      <p>You will find {games.length === 1 ? 'it' : 'them'} on the shelf in your library.</p>
      <div className="actions">
        <Link to="/library" viewTransition className="button button-buy"><ShelfIcon />Open the library</Link>
        <Link to="/browse" viewTransition className="button">Keep looking</Link>
      </div>
    </div>
  );
}

export default function CartPage() {
  const user = useUser();
  const ids = useStore(cartStore);
  const { data, error, reload } = useGamesById(ids);
  const { reload: reloadLibrary } = useLibrary();
  const [bought, setBought] = useState(null);
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState([]);

  // While a shorter list loads, the games that are left stay on screen.
  if (data && data !== seen) setSeen(data);
  const games = seen.filter((game) => ids.some((id) => sameId(id, game.id)));
  useTint(bought ? colorOf(bought[0]) : games[0] ? colorOf(games[0]) : null);

  async function buy() {
    setBusy(true);
    setProblem(null);
    try {
      await orders.create(games.map((game) => game.id));
      setBought(games);
      cartStore.set([]);
      reloadLibrary();
    } catch (failure) {
      setProblem(failure);
    }
    setBusy(false);
  }

  if (bought) return <div className="wrap page"><Done games={bought} /></div>;
  if (ids.length === 0) {
    return (
      <div className="wrap page">
        <EmptyState prop="crate" title="Your cart is empty" actions={<Link to="/browse" viewTransition className="button button-buy">Find a game</Link>}>
          Games you add will wait here, even if you close the browser.
        </EmptyState>
      </div>
    );
  }
  if (error) return <div className="wrap page"><ErrorState error={error} onRetry={reload} /></div>;

  const full = sum(games, (game) => Number(game.price));
  const total = sum(games, finalPrice);

  return (
    <div className="wrap page">
      <h1 className="page-title">Cart</h1>
      <div className="cart">
        <ul className="cart-list" aria-busy={!data}>
          <AnimatePresence initial={false}>
            {games.map((game) => (
              <motion.li key={game.id} layout exit={{ opacity: 0, x: -60 }} transition={spring} className="cart-line">
                <Link to={`/games/${game.id}`} viewTransition className="cart-game">
                  <Cover game={game} />
                  <span>
                    <strong>{game.title}</strong>
                    <span>{game.genre}</span>
                  </span>
                </Link>
                <PriceTag game={game} />
                <button type="button" className="round-button" aria-label={`Remove ${game.title}`} onClick={() => removeFromCart(game.id)}>
                  <CloseIcon />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <section className="summary" aria-label="Order">
          {full > total && (
            <>
              <p><span>Full price</span><Price value={full} /></p>
              <p className="summary-save"><span>You save</span><Price value={full - total} /></p>
            </>
          )}
          <p className="summary-total"><span>Total</span><Price value={total} /></p>
          <FormError error={problem} />
          {user ? (
            <button type="button" className="button button-buy" onClick={buy} disabled={busy || games.length === 0}>
              {busy ? 'Placing the order…' : 'Place the order'}
            </button>
          ) : (
            <SignInLink />
          )}
          <p className="note">{user ? 'This store does not take real payments.' : 'Sign in to place the order. The cart stays as it is.'}</p>
        </section>
      </div>
    </div>
  );
}
