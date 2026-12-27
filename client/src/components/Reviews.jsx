import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { games, NotConnectedError, toArray } from '../lib/api.js';
import { formatDate, initials, plural } from '../lib/format.js';
import { sameId } from '../lib/game.js';
import { spring } from '../lib/motion.js';
import { notify } from '../lib/notify.js';
import { useUser } from '../lib/session.js';
import { useResource } from '../lib/useResource.js';
import { DislikeIcon, LikeIcon } from './Icons.jsx';
import { ErrorState, FormError, SignInLink } from './Screen.jsx';

const NEEDS_WORDS = { status: 0, message: 'Write a few words about the game.' };
const NEEDS_CHOICE = { status: 0, message: 'Choose whether you recommend the game.' };

function summary(game, reviews) {
  if (game.reviewCount > 0) return { positive: game.positive, count: game.reviewCount };
  if (!reviews?.length) return null;
  const good = reviews.filter((review) => review.recommended).length;
  return { positive: Math.round((good / reviews.length) * 100), count: reviews.length };
}

// Ten marks: the filled ones are the share of people who recommend the game.
export function Score({ positive }) {
  return (
    <span className="score" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => <span key={i} data-on={i < Math.round(positive / 10)} style={{ '--i': i }} />)}
    </span>
  );
}

function ReviewForm({ game, onAdded }) {
  const [recommended, setRecommended] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (recommended === null) return setError(NEEDS_CHOICE);
    if (!text.trim()) return setError(NEEDS_WORDS);
    setBusy(true);
    setError(null);
    try {
      onAdded(await games.addReview(game.id, { recommended, text: text.trim() }));
      setText('');
      setRecommended(null);
      notify('Review published');
    } catch (failure) {
      setError(failure);
    }
    setBusy(false);
    return undefined;
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <fieldset className="votes">
        <legend className="field-label">Do you recommend {game.title}?</legend>
        {[[true, 'Yes', LikeIcon], [false, 'No', DislikeIcon]].map(([value, label, Mark]) => (
          <label key={label} className="vote" data-tone={value ? 'good' : 'bad'}>
            <input type="radio" name="recommended" className="visually-hidden" checked={recommended === value} onChange={() => setRecommended(value)} />
            <Mark filled={recommended === value} />
            {label}
          </label>
        ))}
      </fieldset>
      <label className="field">
        <span className="field-label">Your review</span>
        <textarea rows="3" maxLength="1000" value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <FormError error={error} />
      <button type="submit" className="button" disabled={busy}>{busy ? 'Publishing…' : 'Publish review'}</button>
    </form>
  );
}

export default function Reviews({ game }) {
  const user = useUser();
  const { data, error, loading, reload, setData } = useResource(`reviews:${game.id}`, (signal) => games.reviews(game.id, signal).then(toArray));
  const total = summary(game, data);
  const mine = user && data?.some((review) => sameId(review.userId, user.id));

  async function remove(review) {
    try {
      await games.removeReview(game.id, review.id);
      setData((list) => list.filter((item) => item.id !== review.id));
      notify('Review deleted');
    } catch (failure) {
      notify(failure.message, { tone: 'bad' });
    }
  }

  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Reviews</h2>
      {error ? (
        error instanceof NotConnectedError ? (
          <p className="note">Reviews are not connected yet. Waiting for the server to support <code>{error.endpoint}</code>.</p>
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )
      ) : (
        <>
          {total && (
            <p className="reviews-total">
              <strong>{total.positive}%</strong>
              <Score positive={total.positive} />
              <span>recommend it, out of {plural(total.count, 'review', 'reviews')}</span>
            </p>
          )}
          {!user && !loading && (
            <p className="note"><SignInLink className="text-link" /> to write a review.</p>
          )}
          {user && data && !mine && <ReviewForm game={game} onAdded={(review) => setData((list) => [review, ...(list ?? [])])} />}
          {data?.length === 0 && <p className="note">Nobody has reviewed this game yet.</p>}
          <ul className="review-list">
            <AnimatePresence initial={false}>
              {data?.map((review) => (
                <motion.li key={review.id} layout initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring} className="review">
                  <span className="avatar">{initials(review.userName)}</span>
                  <div>
                    <p className="review-head">
                      <strong>{review.userName}</strong>
                      <span className="review-vote" data-tone={review.recommended ? 'good' : 'bad'}>
                        {review.recommended ? <LikeIcon filled /> : <DislikeIcon filled />}
                        {review.recommended ? 'Recommends' : 'Does not recommend'}
                      </span>
                      <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
                    </p>
                    <p>{review.text}</p>
                    {user && sameId(review.userId, user.id) && (
                      <button type="button" className="text-button" onClick={() => remove(review)}>Delete my review</button>
                    )}
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </>
      )}
    </section>
  );
}
