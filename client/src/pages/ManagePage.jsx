import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import Cover from '../components/Cover.jsx';
import { ConfirmDialog } from '../components/Dialog.jsx';
import { EditIcon } from '../components/Icons.jsx';
import PriceTag from '../components/PriceTag.jsx';
import { ErrorState, FormError } from '../components/Screen.jsx';
import { genres, studios, toArray } from '../lib/api.js';
import { spring } from '../lib/motion.js';
import { notify } from '../lib/notify.js';
import { useGames } from '../lib/useGames.js';
import { useResource } from '../lib/useResource.js';

const TABS = ['Games', 'Genres', 'Studios'];
const NEWEST = {};

function GamesTab() {
  const { list, error, loading, reload, showMore } = useGames(NEWEST);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  return (
    <>
      <Link to="/games/new" viewTransition className="button button-buy">Publish a game</Link>
      <ul className="records">
        {list?.items.map((game) => (
          <li key={game.id} className="record">
            <Link to={`/games/${game.id}`} viewTransition className="record-game">
              <Cover game={game} />
              <span className="record-name">{game.title}<span className="field-hint">{game.genre}</span></span>
            </Link>
            <PriceTag game={game} />
            <Link to={`/games/${game.id}/edit`} viewTransition className="round-button" aria-label={`Edit ${game.title}`}><EditIcon /></Link>
          </li>
        ))}
      </ul>
      {list?.hasMore && <div className="more"><button type="button" className="button" disabled={loading} onClick={showMore}>Show more</button></div>}
    </>
  );
}

function RecordForm({ record, fields, action, onSave, onCancel }) {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    setBusy(true);
    setError(null);
    try {
      await onSave(body);
      form.reset();
    } catch (failure) {
      setError(failure);
    }
    setBusy(false);
  }

  return (
    <form className="record-form" onSubmit={handleSubmit}>
      {fields.map(({ name, label, required, maxLength = 80 }) => (
        <label className="field" key={name}>
          <span className="field-label">{label}</span>
          <input name={name} defaultValue={record?.[name] ?? ''} required={required} maxLength={maxLength} autoFocus={Boolean(record) && name === 'name'} />
        </label>
      ))}
      <div className="actions">
        <button type="submit" className="button" disabled={busy}>{busy ? 'Saving…' : action}</button>
        {onCancel && <button type="button" className="text-button" onClick={onCancel}>Cancel</button>}
      </div>
      <FormError error={error} />
    </form>
  );
}

// Genres and studios differ only in their fields.
function RecordsTab({ name, api, one, fields, linkTo }) {
  const { data, error, reload } = useResource(name, (signal) => api.list({ limit: 100 }, signal).then(toArray));
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  if (error) return <ErrorState error={error} onRetry={reload} />;

  async function remove() {
    setBusy(true);
    try {
      await api.remove(deleting.id);
      notify(`${deleting.name} is deleted`);
      reload();
    } catch (failure) {
      notify(failure.message, { tone: 'bad' });
    }
    setBusy(false);
    setDeleting(null);
  }

  return (
    <>
      <RecordForm
        fields={fields}
        action={`Add ${one}`}
        onSave={async (body) => {
          await api.create(body);
          notify(`${body.name} is added`);
          reload();
        }}
      />
      <ul className="records">
        <AnimatePresence initial={false}>
          {data?.map((record) => (
            <motion.li key={record.id} layout="position" exit={{ opacity: 0 }} transition={spring} className="record">
              {editing === record.id ? (
                <RecordForm
                  record={record}
                  fields={fields}
                  action="Save"
                  onCancel={() => setEditing(null)}
                  onSave={async (body) => {
                    await api.update(record.id, body);
                    notify(`${body.name} is saved`);
                    setEditing(null);
                    reload();
                  }}
                />
              ) : (
                <>
                  <span className="record-name">
                    {linkTo ? <Link to={linkTo(record)} viewTransition>{record.name}</Link> : record.name}
                    {record.about && <span className="field-hint">{record.about}</span>}
                  </span>
                  <button type="button" className="round-button" aria-label={`Edit ${record.name}`} onClick={() => setEditing(record.id)}><EditIcon /></button>
                  <button type="button" className="text-button text-bad" onClick={() => setDeleting(record)}>Delete</button>
                </>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete ${deleting?.name ?? one}?`}
        text={`Games that use this ${one} keep the old name until somebody edits them.`}
        action={`Delete ${one}`}
        busy={busy}
        onConfirm={remove}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

const GENRE_FIELDS = [{ name: 'name', label: 'New genre', required: true, maxLength: 40 }];
const STUDIO_FIELDS = [
  { name: 'name', label: 'Studio', required: true },
  { name: 'city', label: 'City' },
  { name: 'about', label: 'About', maxLength: 300 },
];

export default function ManagePage() {
  const [tab, setTab] = useState(TABS[0]);

  function handleKey(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length];
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <div className="wrap page manage">
      <h1 className="page-title">Manage the store</h1>
      <div className="tabs" role="tablist" aria-label="What to manage" onKeyDown={handleKey}>
        {TABS.map((name) => (
          <button key={name} type="button" role="tab" id={`tab-${name}`} className="chip" aria-selected={tab === name} aria-controls="tab-panel" tabIndex={tab === name ? 0 : -1} onClick={() => setTab(name)}>
            {tab === name && <motion.span layoutId="tab" className="chip-back" transition={spring} />}
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="tab-panel" aria-labelledby={`tab-${tab}`}>
        {tab === 'Games' && <GamesTab />}
        {tab === 'Genres' && <RecordsTab key="genres" name="genres" api={genres} one="genre" fields={GENRE_FIELDS} linkTo={({ name }) => `/browse?genre=${encodeURIComponent(name)}`} />}
        {tab === 'Studios' && <RecordsTab key="studios" name="studios" api={studios} one="studio" fields={STUDIO_FIELDS} linkTo={({ id }) => `/studios/${id}`} />}
      </div>
    </div>
  );
}
