import { Link, useParams } from 'react-router';
import { GameGrid, GridSkeleton } from '../components/GameCard.jsx';
import { EmptyState, ErrorState } from '../components/Screen.jsx';
import { studios } from '../lib/api.js';
import { plural } from '../lib/format.js';
import { colorOf, heroOf } from '../lib/game.js';
import { useTint } from '../lib/tint.js';
import { useGames } from '../lib/useGames.js';
import { useResource } from '../lib/useResource.js';

export default function StudioPage() {
  const { id } = useParams();
  const { data: studio, error, reload } = useResource(`studio:${id}`, (signal) => studios.get(id, signal));
  const { list, error: gamesError, reload: reloadGames } = useGames({ studioId: id });
  const games = list?.items ?? [];
  const best = games.find(heroOf);
  useTint(best && colorOf(best));

  if (error) {
    return (
      <div className="wrap page">
        <ErrorState error={error} onRetry={reload}>
          <Link to="/browse" viewTransition className="button">All games</Link>
        </ErrorState>
      </div>
    );
  }

  return (
    <>
      <header className="studio-top over-picture" data-theme="dark">
        {best && <img src={heroOf(best)} alt="" />}
        <div className="wrap">
          <h1>{studio?.name ?? <span className="line-skeleton" />}</h1>
          {studio?.about && <p>{studio.about}</p>}
          <p className="note">{[studio?.city, list && plural(list.total, 'game', 'games')].filter(Boolean).join(', ')}</p>
        </div>
      </header>
      <div className="wrap page">
        {gamesError && <ErrorState error={gamesError} onRetry={reloadGames} />}
        {!gamesError && !list && <GridSkeleton count={5} />}
        {list?.items.length === 0 && <EmptyState prop="crate" title="No games yet">This studio has not published anything.</EmptyState>}
        {games.length > 0 && <GameGrid games={games} />}
      </div>
    </>
  );
}
