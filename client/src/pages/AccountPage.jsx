import { useState } from 'react';
import { Link } from 'react-router';
import Price from '../components/Price.jsx';
import { EmptyState, FormError, SignInLink } from '../components/Screen.jsx';
import { auth, NotConnectedError, orders, toArray } from '../lib/api.js';
import { formatDate, initials } from '../lib/format.js';
import { notify } from '../lib/notify.js';
import { signOut, updateUser, useUser } from '../lib/session.js';
import { useResource } from '../lib/useResource.js';

function NameForm({ user }) {
  const [name, setName] = useState(user.name);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const changed = name.trim() && name.trim() !== user.name;

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      updateUser({ ...user, ...(await auth.updateMe({ name: name.trim() })) });
      notify('Name saved');
    } catch (failure) {
      setError(failure);
    }
    setBusy(false);
  }

  return (
    <form className="name-form" onSubmit={handleSubmit}>
      <label className="field">
        <span className="field-label">Name in reviews</span>
        <input value={name} maxLength="60" required autoComplete="name" onChange={(event) => setName(event.target.value)} />
      </label>
      <button type="submit" className="button" disabled={!changed || busy}>{busy ? 'Saving…' : 'Save name'}</button>
      <FormError error={error} />
    </form>
  );
}

function Orders({ user }) {
  const { data, error, reload } = useResource(`orders:${user.id}`, (signal) => orders.list(signal).then(toArray));
  return (
    <section aria-labelledby="orders-title" className="orders">
      <h2 id="orders-title">Orders</h2>
      {error instanceof NotConnectedError && <p className="note">Orders are not connected yet. Waiting for the server to support <code>{error.endpoint}</code>.</p>}
      {error && !(error instanceof NotConnectedError) && (
        <p className="note">{error.message} <button type="button" className="text-button" onClick={reload}>Try again</button></p>
      )}
      {data?.length === 0 && <p className="note">You have not bought anything yet.</p>}
      <ul>
        {data?.map((order) => (
          <li key={order.id} className="order">
            <time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time>
            <span>{(order.items ?? []).map((item) => item.title).join(', ')}</span>
            <Price value={order.total} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AccountPage() {
  const user = useUser();

  if (!user) {
    return (
      <div className="wrap page">
        <EmptyState prop="keys" title="You are not signed in" actions={<SignInLink />}>
          An account keeps your library, orders and reviews.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="wrap page account">
      <header className="account-head">
        <span className="avatar avatar-big">{initials(user.name)}</span>
        <div>
          <h1>{user.name}</h1>
          <p className="note">{user.email}</p>
        </div>
      </header>
      <div className="account-body">
        <Orders user={user} />
        <aside>
          <NameForm key={user.name} user={user} />
          <div className="account-links">
            <Link to="/games/new" viewTransition className="button">Publish a game</Link>
            <Link to="/manage" viewTransition className="button">Manage the store</Link>
            <button type="button" className="button button-danger" onClick={() => { signOut(); notify('You are signed out'); }}>Sign out</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
