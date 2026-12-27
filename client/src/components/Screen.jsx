import { Link, useLocation } from 'react-router';
import { NotConnectedError } from '../lib/api.js';

// A whole screen, or a part of it, that has one object, a short text and what to do next.
// The objects are in public/props.
export function EmptyState({ prop, title, children, actions, role }) {
  return (
    <div className="empty" role={role}>
      <img className="empty-prop" src={`/props/${prop}.webp`} alt="" />
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {actions && <div className="actions">{actions}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, children }) {
  if (error instanceof NotConnectedError) {
    return (
      <EmptyState
        prop="drill"
        title="This part is not connected yet"
        role="status"
        actions={onRetry && <button type="button" className="button" onClick={onRetry}>Try again</button>}
      >
        Waiting for the server to support <code>{error.endpoint}</code>.
      </EmptyState>
    );
  }

  const isMissing = error.status === 404;
  const offline = error.status === 0 || error.status === 502;
  return (
    <EmptyState
      role="alert"
      prop={error.status === 401 ? 'keys' : isMissing ? 'lantern' : 'lander'}
      title={isMissing ? 'Nothing here' : offline ? 'Server unavailable' : 'Something went wrong'}
      actions={
        <>
          {onRetry && !isMissing && error.status !== 400 && (
            <button type="button" className="button button-buy" onClick={onRetry}>
              Try again
            </button>
          )}
          {error.status === 401 && <SignInLink />}
          {children}
        </>
      }
    >
      {error.message}
      {error.status > 0 && <span className="code">Error {error.status}</span>}
    </EmptyState>
  );
}

// After signing in the person comes back to the page they were on.
export function SignInLink({ className = 'button button-buy' }) {
  const { pathname } = useLocation();
  return (
    <Link to="/login" state={{ from: pathname }} viewTransition className={className}>
      Sign in
    </Link>
  );
}

// An error next to a form. It names the status, because the server decides what is valid.
export function FormError({ error, ref, offerSignIn = true }) {
  if (!error) return null;
  return (
    <div className="form-error" role="alert" tabIndex={-1} ref={ref}>
      <span>{error.message}</span>
      {error.status > 0 && <span className="code">Error {error.status}</span>}
      {error.status === 401 && offerSignIn && <SignInLink className="" />}
    </div>
  );
}
