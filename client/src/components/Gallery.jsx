import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import Dialog from './Dialog.jsx';
import { BackIcon, CloseIcon, NextIcon } from './Icons.jsx';

export default function Gallery({ images, title }) {
  const [index, setIndex] = useState(0);
  const [side, setSide] = useState(1);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState([]);
  const good = images.filter((url) => !failed.includes(url));
  if (good.length === 0) return null;
  const current = Math.min(index, good.length - 1);

  function show(next, from = Math.sign(next - current) || 1) {
    setSide(from);
    setIndex((next + good.length) % good.length);
  }

  function handleKey(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step || good.length < 2) return;
    event.preventDefault();
    show(current + step, step);
  }

  const picture = (big) => (
    <AnimatePresence initial={false} custom={side} mode="popLayout">
      <motion.img
        key={good[current]}
        src={good[current]}
        alt={`${title}, picture ${current + 1} of ${good.length}`}
        custom={side}
        variants={{ from: (s) => ({ x: `${s * 40}%`, opacity: 0 }), in: { x: 0, opacity: 1 }, out: (s) => ({ x: `${s * -40}%`, opacity: 0 }) }}
        initial="from"
        animate="in"
        exit="out"
        transition={{ type: 'spring', stiffness: 260, damping: 32 }}
        drag={big && good.length > 1 ? 'x' : false}
        dragSnapToOrigin
        onDragEnd={(_, { offset }) => Math.abs(offset.x) > 80 && show(current - Math.sign(offset.x), -Math.sign(offset.x))}
        onError={() => setFailed((list) => [...list, good[current]])}
        draggable="false"
      />
    </AnimatePresence>
  );

  const arrows = good.length > 1 && (
    <>
      <button type="button" className="round-button gallery-back" aria-label="Previous picture" onClick={() => show(current - 1, -1)}><BackIcon /></button>
      <button type="button" className="round-button gallery-next" aria-label="Next picture" onClick={() => show(current + 1, 1)}><NextIcon /></button>
    </>
  );

  return (
    <div className="gallery" role="group" aria-label="Pictures of the game" onKeyDown={handleKey}>
      <div className="gallery-main">
        <button type="button" className="gallery-open" aria-label="Open the picture on the whole screen" onClick={() => setOpen(true)}>
          {picture(false)}
        </button>
        {arrows}
      </div>
      {good.length > 1 && (
        <ul className="gallery-row">
          {good.map((url, position) => (
            <li key={url}>
              <button type="button" aria-label={`Picture ${position + 1}`} aria-current={position === current} onClick={() => show(position)}>
                <img src={url} alt="" loading="lazy" />
                {position === current && <motion.span layoutId="gallery-mark" className="gallery-mark" />}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} label={`Pictures of ${title}`} className="gallery-full">
        {open && (
          <>
            {picture(true)}
            {arrows}
            <button type="button" className="round-button gallery-close" aria-label="Close" onClick={() => setOpen(false)}><CloseIcon /></button>
          </>
        )}
      </Dialog>
    </div>
  );
}
