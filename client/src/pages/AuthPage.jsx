import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import Gamepad from '../components/Gamepad.jsx';
import { FormError } from '../components/Screen.jsx';
import { auth, NotConnectedError } from '../lib/api.js';
import { NAME } from '../lib/brand.js';
import { notify } from '../lib/notify.js';
import { signIn, useUser } from '../lib/session.js';

const MIN_PASSWORD = 8;
const BUTTONS = ['button_a', 'button_x', 'button_b', 'button_y', 'dpad'];

export default function AuthPage({ mode }) {
  const isNew = mode === 'register';
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/';
  const user = useUser();
  const pad = useRef(null);
  const errorBox = useRef(null);
  const pressed = useRef(0);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user && !busy) return <Navigate to={from} replace />;

  // Every typed letter presses the next button on the gamepad.
  function handleInput() {
    pad.current?.press(BUTTONS[pressed.current % BUTTONS.length]);
    pressed.current += 1;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError(null);
    pad.current?.press('trigger_left');
    pad.current?.press('trigger_right');
    try {
      const result = isNew ? await auth.register(fields) : await auth.login(fields);
      // Some servers answer to a registration with the person only, without a token.
      const session = result.token ? result : await auth.login({ email: fields.email, password: fields.password });
      pad.current?.light('#5dff7a');
      signIn(session);
      notify(isNew ? `Welcome to ${NAME}, ${session.user.name}` : `Hello again, ${session.user.name}`);
      navigate(from, { replace: true, viewTransition: true });
    } catch (failure) {
      pad.current?.light('#ff3b30');
      setError(failure);
      setBusy(false);
      requestAnimationFrame(() => errorBox.current?.focus());
    }
  }

  return (
    <div className="auth">
      <Gamepad ref={pad} className="auth-pad" />
      <div className="auth-side">
        <h1>{isNew ? 'New player' : 'Welcome back'}</h1>
        <form className="auth-form" onSubmit={handleSubmit} onInput={handleInput}>
          {isNew && (
            <label className="field">
              <span className="field-label">Name</span>
              <input name="name" required autoComplete="name" maxLength="60" />
            </label>
          )}
          <label className="field">
            <span className="field-label">Email</span>
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label className="field">
            <span className="field-label">Password</span>
            <input
              name="password"
              type="password"
              required
              minLength={isNew ? MIN_PASSWORD : undefined}
              autoComplete={isNew ? 'new-password' : 'current-password'}
              aria-describedby={isNew ? 'password-hint' : undefined}
            />
            {isNew && <span className="field-hint" id="password-hint">At least {MIN_PASSWORD} characters</span>}
          </label>
          <FormError
            error={error instanceof NotConnectedError ? { status: 0, message: `Accounts are not connected yet. Waiting for the server to support ${error.endpoint}.` } : error}
            ref={errorBox}
            offerSignIn={false}
          />
          <button type="submit" className="button button-buy" disabled={busy}>
            {busy ? 'One moment…' : isNew ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="note">
          {isNew ? 'Already have an account?' : 'No account yet?'}{' '}
          <Link to={isNew ? '/login' : '/register'} state={location.state} viewTransition className="text-link">
            {isNew ? 'Sign in' : 'Create one'}
          </Link>
        </p>
      </div>
    </div>
  );
}
