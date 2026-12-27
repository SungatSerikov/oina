import { MotionConfig } from 'motion/react';
import { useRef } from 'react';
import { Link, Outlet, ScrollRestoration } from 'react-router';
import { Dock, Header, Logo } from './components/Header.jsx';
import { EmptyState } from './components/Screen.jsx';
import SearchPalette from './components/SearchPalette.jsx';
import Toasts from './components/Toasts.jsx';
import { MEANING, NAME } from './lib/brand.js';
import { useGenres } from './lib/useGenres.js';

const PLACES = [
  ['/browse', 'All games'],
  ['/browse?sale=1', 'On sale'],
  ['/browse?maxPrice=0', 'Free games'],
  ['/games/new', 'Publish a game'],
  ['/manage', 'Manage the store'],
];

function Footer() {
  const genres = useGenres();
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-about">
          <Logo />
          <p>{MEANING}</p>
        </div>
        <nav aria-label="Genres">
          {genres.slice(0, 8).map(({ id, name }) => (
            <Link key={id} to={`/browse?genre=${encodeURIComponent(name)}`} viewTransition>{name}</Link>
          ))}
        </nav>
        <nav aria-label="Pages">
          {PLACES.map(([to, text]) => <Link key={to} to={to} viewTransition>{text}</Link>)}
        </nav>
      </div>
      <p className="footer-word" aria-hidden="true">{NAME}</p>
    </footer>
  );
}

// An address typed by hand has no key of its own, so its path is used instead.
const scrollKey = ({ key, pathname, search }) => (key === 'default' ? pathname + search : key);

export default function App() {
  const main = useRef(null);

  return (
    <MotionConfig reducedMotion="user">
      <button type="button" className="skip" onClick={() => main.current.focus()}>
        Skip to the page
      </button>
      <Header />
      <main ref={main} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <Dock />
      <SearchPalette />
      <Toasts />
      <ScrollRestoration getKey={scrollKey} />
    </MotionConfig>
  );
}

export function NotFoundPage() {
  return (
    <div className="wrap page">
      <EmptyState prop="lantern" title="No such page" actions={<Link to="/" viewTransition className="button button-buy">Open the store</Link>}>
        The address may be old or mistyped.
      </EmptyState>
    </div>
  );
}

// Shown when a page breaks because of a mistake in its own code or unexpected data.
export function CrashPage() {
  return (
    <div className="wrap page">
      <EmptyState
        role="alert"
        prop="lander"
        title="This page broke"
        actions={
          <button type="button" className="button button-buy" onClick={() => window.location.reload()}>
            Reload
          </button>
        }
      >
        The details are in the browser console.
      </EmptyState>
    </div>
  );
}
