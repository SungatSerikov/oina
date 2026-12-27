import { useState } from 'react';
import { colorOf } from '../lib/game.js';
import { tintStyle } from '../lib/tint.js';

// The title as the game writes it. A game without a logo gets its name in plain type.
export function GameLogo({ game, className = '' }) {
  const [failed, setFailed] = useState(null);
  if (!game.logo || failed === game.logo) return <span className={`game-name ${className}`}>{game.title}</span>;
  return (
    <img
      className={`game-logo ${className}`}
      src={game.logo}
      alt={game.title}
      draggable="false"
      onError={() => setFailed(game.logo)}
    />
  );
}

// A portrait box cover. When there is no picture the title itself fills the box.
export default function Cover({ game, className = '', lazy = true, style, children }) {
  const [failed, setFailed] = useState(null);
  const hasPicture = game.cover && failed !== game.cover;

  return (
    <span className={`cover ${hasPicture ? '' : 'cover-plain'} ${className}`} data-tint style={{ ...tintStyle(colorOf(game)), ...style }}>
      {hasPicture && (
        <img
          className="cover-art"
          src={game.cover}
          alt=""
          loading={lazy ? 'lazy' : 'eager'}
          draggable="false"
          onError={() => setFailed(game.cover)}
        />
      )}
      <span className="cover-title">
        <GameLogo game={game} />
      </span>
      {children}
    </span>
  );
}
