import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Cover from '../components/Cover.jsx';
import ImageField from '../components/ImageField.jsx';
import PriceTag from '../components/PriceTag.jsx';
import { EmptyState, ErrorState, FormError, SignInLink } from '../components/Screen.jsx';
import { games, NotConnectedError, studios, toArray } from '../lib/api.js';
import { colorOf } from '../lib/game.js';
import { notify } from '../lib/notify.js';
import { useHasAccounts, useUser } from '../lib/session.js';
import { draftStore } from '../lib/storage.js';
import { useTint } from '../lib/tint.js';
import { useGenres } from '../lib/useGenres.js';
import { prime, useResource } from '../lib/useResource.js';

const MAX_SHOTS = 8;
const today = () => new Date().toISOString().slice(0, 10);
const EMPTY = { title: '', tagline: '', description: '', genre: '', studioId: '', price: '', discount: '', releaseDate: '', players: '', tags: '', color: '' };
const NEEDS = [
  ['os', 'System', 'Windows 11'],
  ['cpu', 'Processor', 'Intel Core i5-9400F'],
  ['memory', 'Memory', '8 GB'],
  ['graphics', 'Graphics', 'GeForce GTX 1660'],
  ['storage', 'Storage', '12 GB'],
];

const toFields = (game) => ({
  ...Object.fromEntries(Object.keys(EMPTY).map((key) => [key, String(game[key] ?? '')])),
  tags: (game.tags ?? []).join(', '),
  releaseDate: String(game.releaseDate ?? '').slice(0, 10),
  requirements: game.requirements ?? {},
});

// Empty fields are left out, so the server gets only what the person wrote.
function toBody(fields, screenshots) {
  const needs = Object.fromEntries(Object.entries(fields.requirements).filter(([, value]) => value?.trim()));
  return {
    title: fields.title.trim(),
    genre: fields.genre,
    price: Number(fields.price),
    discount: Number(fields.discount || 0),
    description: fields.description.trim(),
    tagline: fields.tagline.trim(),
    players: fields.players.trim(),
    tags: fields.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    releaseDate: fields.releaseDate || today(),
    ...(fields.studioId && { studioId: Number(fields.studioId) || fields.studioId }),
    ...(fields.color && { color: fields.color }),
    ...(Object.keys(needs).length > 0 && { requirements: needs }),
    ...(screenshots && { screenshots }),
  };
}

function GameForm({ game }) {
  const navigate = useNavigate();
  const genres = useGenres();
  const { data: studioList } = useResource('studios', (signal) => studios.list({ limit: 100 }, signal).then(toArray));
  const [fields, setFields] = useState(() => (game ? toFields(game) : { ...EMPTY, requirements: {}, ...draftStore.get() }));
  const [cover, setCover] = useState(() => (game?.cover ? [{ url: game.cover }] : []));
  const [hero, setHero] = useState(() => (game?.hero ? [{ url: game.hero }] : []));
  const [shots, setShots] = useState(() => (game?.screenshots ?? []).map((url) => ({ url })));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const errorBox = useRef(null);

  // What is written in a new game stays in the browser until it is published.
  useEffect(() => {
    if (!game) draftStore.set(fields);
  }, [game, fields]);

  const set = (name) => (event) => {
    const { value } = event.target;
    setFields((all) => ({ ...all, [name]: value }));
  };
  const setNeed = (name) => (event) => {
    const { value } = event.target;
    setFields((all) => ({ ...all, requirements: { ...all.requirements, [name]: value } }));
  };

  const preview = { ...toBody(fields), title: fields.title || 'Your game', cover: cover[0]?.url, logo: game?.logo, color: fields.color || undefined };
  useTint(colorOf(preview));

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const kept = shots.filter((shot) => !shot.file).map((shot) => shot.url);
      const body = {
        ...toBody(fields, game && kept),
        ...(game?.cover && cover.length === 0 && { cover: null }),
        ...(game?.hero && hero.length === 0 && { hero: null }),
      };
      let saved = game ? await games.update(game.id, body) : await games.create(body);
      const images = { cover: cover[0]?.file, hero: hero[0]?.file, screenshots: shots.filter((shot) => shot.file).map((shot) => shot.file) };
      if (images.cover || images.hero || images.screenshots.length > 0) {
        try {
          saved = { ...saved, ...(await games.addImages(saved.id, images)) };
        } catch (failure) {
          notify(failure instanceof NotConnectedError ? 'The game is saved. Uploading pictures is not connected yet.' : `The game is saved, but not its pictures. ${failure.message}`, { tone: 'bad' });
        }
      }
      if (!game) draftStore.set(null);
      prime(`game:${saved.id}`, saved);
      notify(game ? 'Changes saved' : `${saved.title} is published`);
      navigate(`/games/${saved.id}`, { replace: Boolean(game), viewTransition: true });
    } catch (failure) {
      setError(failure);
      setBusy(false);
      requestAnimationFrame(() => errorBox.current?.focus());
    }
  }

  return (
    <div className="wrap page publish">
      <form onSubmit={handleSubmit}>
        <h1>{game ? `Edit ${game.title}` : 'Publish a game'}</h1>
        <label className="field">
          <span className="field-label">Title</span>
          <input value={fields.title} onChange={set('title')} required maxLength="80" />
        </label>
        <label className="field">
          <span className="field-label">One line about it</span>
          <input value={fields.tagline} onChange={set('tagline')} maxLength="120" placeholder="A fox wakes a giant that slept for a thousand years." />
        </label>
        <label className="field">
          <span className="field-label">Description</span>
          <textarea rows="6" value={fields.description} onChange={set('description')} maxLength="4000" />
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field-label">Genre</span>
            <span className="select">
              <select value={fields.genre} onChange={set('genre')} required>
                <option value="" disabled>Choose</option>
                {genres.map(({ id, name }) => <option key={id}>{name}</option>)}
              </select>
            </span>
          </label>
          <label className="field">
            <span className="field-label">Price, ₸</span>
            <input type="number" inputMode="numeric" min="0" step="1" value={fields.price} onChange={set('price')} required aria-describedby="price-hint" />
            <span className="field-hint" id="price-hint">0 makes it free</span>
          </label>
          <label className="field">
            <span className="field-label">Discount, %</span>
            <input type="number" inputMode="numeric" min="0" max="90" step="1" value={fields.discount} onChange={set('discount')} />
          </label>
        </div>
        <div className="field-row">
          {studioList?.length > 0 && (
            <label className="field">
              <span className="field-label">Studio</span>
              <span className="select">
                <select value={fields.studioId} onChange={set('studioId')}>
                  <option value="">None</option>
                  {studioList.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </span>
            </label>
          )}
          <label className="field">
            <span className="field-label">Release date</span>
            <input type="date" value={fields.releaseDate} onChange={set('releaseDate')} />
          </label>
          <label className="field">
            <span className="field-label">Players</span>
            <input value={fields.players} onChange={set('players')} placeholder="1 to 4 players" maxLength="40" />
          </label>
        </div>
        <label className="field">
          <span className="field-label">Tags</span>
          <input value={fields.tags} onChange={set('tags')} placeholder="Co-op, Funny, Short" aria-describedby="tags-hint" />
          <span className="field-hint" id="tags-hint">Separate them with commas</span>
        </label>

        <div className="image-fields">
          <ImageField label="Cover" hint="Portrait, 3:4" shape="tall" items={cover} onAdd={setCover} onRemove={() => setCover([])} />
          <ImageField label="Big picture" hint="Wide, 16:9" items={hero} onAdd={setHero} onRemove={() => setHero([])} />
        </div>
        <ImageField
          label="Screenshots"
          hint={`Up to ${MAX_SHOTS}`}
          max={MAX_SHOTS}
          items={shots}
          onAdd={(added) => setShots((all) => [...all, ...added])}
          onRemove={(item) => setShots((all) => all.filter((shot) => shot !== item))}
        />

        <details className="more-fields">
          <summary>What it needs to run</summary>
          <div className="field-row">
            {NEEDS.map(([key, name, example]) => (
              <label className="field" key={key}>
                <span className="field-label">{name}</span>
                <input value={fields.requirements[key] ?? ''} onChange={setNeed(key)} placeholder={example} />
              </label>
            ))}
          </div>
        </details>

        <FormError error={error} ref={errorBox} />
        <div className="actions">
          <button type="submit" className="button button-buy" disabled={busy}>
            {busy ? 'Saving…' : game ? 'Save changes' : 'Publish game'}
          </button>
          {game && <Link to={`/games/${game.id}`} viewTransition className="button">Cancel</Link>}
        </div>
      </form>

      <aside className="publish-side" aria-label="Preview">
        <Cover game={preview} lazy={false} />
        {fields.price !== '' && <PriceTag game={preview} big />}
        <label className="color-field">
          <input type="color" value={colorOf(preview)} onChange={set('color')} />
          <span>
            Page colour
            <span className="field-hint">The whole page takes it</span>
          </span>
        </label>
      </aside>
    </div>
  );
}

export default function GameFormPage() {
  const { id } = useParams();
  const user = useUser();
  const hasAccounts = useHasAccounts();
  const { data: game, error, reload } = useResource(id ? `game:${id}` : null, (signal) => games.get(id, signal));

  if (hasAccounts && !user) {
    return (
      <div className="wrap page">
        <EmptyState prop="keys" title="Sign in to publish" actions={<SignInLink />}>
          A game belongs to the person who published it.
        </EmptyState>
      </div>
    );
  }
  if (error) return <div className="wrap page"><ErrorState error={error} onRetry={reload} /></div>;
  if (id && !game) return <div className="wrap page" role="status" aria-label="Loading the game" />;
  return <GameForm key={id ?? 'new'} game={id ? game : null} />;
}
