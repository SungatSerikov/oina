import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { createStore, useStore } from '../lib/storage.js';
import { fetchPage } from '../lib/useGames.js';
import { useGenres } from '../lib/useGenres.js';
import { prime } from '../lib/useResource.js';
import Cover from './Cover.jsx';
import Dialog from './Dialog.jsx';
import { CloseIcon, SearchIcon } from './Icons.jsx';
import PriceTag from './PriceTag.jsx';

const openStore = createStore(false);
export const openSearch = () => openStore.set(true);

const PAUSE_MS = 220;
const MAX_FOUND = 6;

const PAGES = [
  { label: 'Library', to: '/library' },
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'Cart', to: '/cart' },
  { label: 'Profile', to: '/account' },
  { label: 'Publish a game', to: '/games/new' },
  { label: 'Manage the store', to: '/manage' },
];

// With an empty field it offers the newest games.
function useFound(text) {
  const [found, setFound] = useState({ text: null, items: [], error: null });

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      () => {
        fetchPage(text ? { search: text } : {}, 1, MAX_FOUND, controller.signal)
          .then(({ items }) => setFound({ text, items: items.slice(0, MAX_FOUND), error: null }))
          .catch((error) => {
            if (!controller.signal.aborted) setFound({ text, items: [], error });
          });
      },
      text ? PAUSE_MS : 0
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text]);

  return found;
}

function Palette({ close }) {
  const navigate = useNavigate();
  const genres = useGenres();
  const list = useRef(null);
  const [value, setValue] = useState('');
  const [active, setActive] = useState(0);
  const text = value.trim();
  const found = useFound(text);
  const matches = (label) => label.toLowerCase().includes(text.toLowerCase());

  const groups = [
    {
      title: text ? 'Games' : 'New games',
      items: [
        ...found.items.map((game) => ({ key: `game-${game.id}`, label: game.title, to: `/games/${game.id}`, game })),
        ...(text ? [{ key: 'all', label: `All results for “${text}”`, to: `/browse?search=${encodeURIComponent(text)}` }] : []),
      ],
    },
    {
      title: 'Genres',
      items: text
        ? genres.filter(({ name }) => matches(name)).map(({ name }) => ({ key: `genre-${name}`, label: name, to: `/browse?genre=${encodeURIComponent(name)}` }))
        : [],
    },
    { title: 'Go to', items: PAGES.filter(({ label }) => matches(label)).map((page) => ({ key: page.to, ...page })) },
  ].filter((group) => group.items.length > 0);

  const options = groups.flatMap((group) => group.items);
  const current = Math.min(active, options.length - 1);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [current]);

  function choose(option) {
    if (!option) return;
    if (option.game) prime(`game:${option.game.id}`, option.game);
    close();
    navigate(option.to, { viewTransition: true });
  }

  function handleKeyDown(event) {
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (move && options.length > 0) {
      event.preventDefault();
      setActive((current + move + options.length) % options.length);
    }
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      choose(options[current]);
    }
  }

  let index = -1;
  return (
    <>
      <div className="palette-field">
        <SearchIcon />
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={options[current] ? `option-${current}` : undefined}
          aria-label="Search games, genres and pages"
          placeholder="Search games, genres, studios"
          autoComplete="off"
          enterKeyHint="search"
          autoFocus
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setActive(0);
          }}
          onKeyDown={handleKeyDown}
        />
        <button type="button" className="round-button" aria-label="Close search" onClick={close}>
          <CloseIcon />
        </button>
      </div>
      {found.text === text && found.error && <p className="palette-note">{found.error.message}</p>}
      <div className="palette-list" id="palette-list" role="listbox" aria-label="Results" ref={list}>
        {groups.map((group) => (
          <div role="group" aria-label={group.title} key={group.title}>
            <p className="palette-group">{group.title}</p>
            {group.items.map((option) => {
              index += 1;
              const position = index;
              return (
                <div
                  className="palette-option"
                  role="option"
                  id={`option-${position}`}
                  aria-selected={position === current}
                  key={option.key}
                  onPointerMove={() => setActive(position)}
                  onClick={() => choose(option)}
                >
                  {option.game && <Cover game={option.game} lazy={false} />}
                  <span className="palette-label">
                    {option.label}
                    {option.game && <span>{option.game.genre}</span>}
                  </span>
                  {option.game && <PriceTag game={option.game} />}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}

export default function SearchPalette() {
  const open = useStore(openStore);
  const close = () => openStore.set(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.code === 'KeyK') {
        event.preventDefault();
        openStore.set(!openStore.get());
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <Dialog open={open} onClose={close} label="Search" className="palette">
      {open && <Palette close={close} />}
    </Dialog>
  );
}
