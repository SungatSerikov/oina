export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const spring = { type: 'spring', stiffness: 420, damping: 32 };

// A cover flies from its place to a link in the header, so it is clear where to find the game.
export function flyTo(name, source) {
  const targets = [...document.querySelectorAll(`[data-target='${name}']`)];
  const target = targets.find((element) => element.offsetParent !== null || element.getClientRects().length > 0);
  if (!source || !target || prefersStill()) return;

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const copy = source.cloneNode(true);
  copy.removeAttribute('class');
  Object.assign(copy.style, {
    position: 'fixed',
    zIndex: 100,
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    objectFit: 'cover',
    borderRadius: '12px',
    pointerEvents: 'none',
  });
  document.body.append(copy);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  copy
    .animate(
      [
        { transform: 'none' },
        { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 80}px) scale(0.7) rotate(-14deg)`, offset: 0.4 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.08) rotate(20deg)` },
      ],
      { duration: 650, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' }
    )
    .finished.then(() => {
      copy.remove();
      target.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 280, easing: 'ease-out' });
    });
}

// The new theme spreads from the button that was pressed.
export function spreadFrom(button, change) {
  if (!document.startViewTransition || prefersStill()) return change();

  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;

  root.dataset.spreading = '';
  const transition = document.startViewTransition(change);
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    )
    .catch(() => {});
  transition.finished.finally(() => delete root.dataset.spreading);
}
