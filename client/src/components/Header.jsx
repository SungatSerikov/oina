import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { NAME } from '../lib/brand.js';
import { rateStore, toggleCurrency } from '../lib/currency.js';
import { initials } from '../lib/format.js';
import { useUser } from '../lib/session.js';
import { cartStore, useStore, wishStore } from '../lib/storage.js';
import { CartIcon, GridIcon, HeartIcon, LogoMark, SearchIcon, ShelfIcon, StoreIcon, UserIcon } from './Icons.jsx';
import { openSearch } from './SearchPalette.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export const Logo = () => (
  <Link to="/" viewTransition className="logo" aria-label={`${NAME}, store`}>
    <LogoMark />
    {NAME}
  </Link>
);

const Count = ({ value }) =>
  value > 0 && (
    <motion.span className="count" key={value} initial={{ scale: 0.4 }} animate={{ scale: 1 }}>
      {value}
    </motion.span>
  );

function CountedLink({ to, target, label, icon, count, className }) {
  return (
    <NavLink to={to} viewTransition className={className} aria-label={`${label}, ${count}`}>
      <span className="with-count" data-target={target}>
        {icon}
        <Count value={count} />
      </span>
      <span className="link-text">{label}</span>
    </NavLink>
  );
}

const WishLink = ({ className }) => (
  <CountedLink to="/wishlist" target="wishlist" label="Wishlist" icon={<HeartIcon />} count={useStore(wishStore).length} className={className} />
);
const CartLink = ({ className }) => (
  <CountedLink to="/cart" target="cart" label="Cart" icon={<CartIcon />} count={useStore(cartStore).length} className={className} />
);

function AccountLink({ className }) {
  const user = useUser();
  return (
    <NavLink to={user ? '/account' : '/login'} viewTransition className={className} aria-label={user ? 'Profile' : 'Sign in'}>
      {user ? <span className="avatar avatar-small">{initials(user.name)}</span> : <UserIcon />}
      <span className="link-text">{user ? 'Profile' : 'Sign in'}</span>
    </NavLink>
  );
}

function CurrencyButton() {
  const inDollars = Boolean(useStore(rateStore));
  return (
    <button type="button" className="round-button currency" onClick={toggleCurrency} aria-label={`Show prices in ${inDollars ? 'tenge' : 'dollars'}`}>
      {inDollars ? '$' : '₸'}
    </button>
  );
}

// Over a big picture the header is clear, and it gets a background once the page moves.
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 24);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);
  return scrolled;
}

export function Header() {
  return (
    <header className="header" data-scrolled={useScrolled()}>
      <Logo />
      <nav className="nav" aria-label="Main">
        <NavLink to="/" end viewTransition className="nav-link">Store</NavLink>
        <NavLink to="/browse" viewTransition className="nav-link">Browse</NavLink>
        <NavLink to="/library" viewTransition className="nav-link">Library</NavLink>
      </nav>
      <button type="button" className="search-button" onClick={openSearch} aria-label="Search games" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">
        <SearchIcon />
        <span className="search-button-text">Search games</span>
        <kbd>Ctrl K</kbd>
      </button>
      <div className="header-end">
        <CurrencyButton />
        <ThemeToggle />
        <WishLink className="icon-link icon-link-phone" />
        <CartLink className="icon-link" />
        <AccountLink className="icon-link" />
      </div>
    </header>
  );
}

// The same places, within reach of a thumb. Shown on phones only.
export function Dock() {
  return (
    <nav className="dock" aria-label="Main, phone">
      <NavLink to="/" end viewTransition className="dock-link">
        <StoreIcon />
        <span className="link-text">Store</span>
      </NavLink>
      <NavLink to="/browse" viewTransition className="dock-link">
        <GridIcon />
        <span className="link-text">Browse</span>
      </NavLink>
      <NavLink to="/library" viewTransition className="dock-link">
        <ShelfIcon />
        <span className="link-text">Library</span>
      </NavLink>
      <CartLink className="dock-link" />
      <AccountLink className="dock-link" />
    </nav>
  );
}
