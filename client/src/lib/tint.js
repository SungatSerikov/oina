import { useEffect } from 'react';

// The whole page takes its colour from the game on screen. Every surface in base.css is made of --tint.
export function useTint(color) {
  useEffect(() => {
    const root = document.documentElement;
    if (color) root.style.setProperty('--tint', color);
    else root.style.removeProperty('--tint');
  }, [color]);
}

export const tintStyle = (color) => ({ '--tint': color });