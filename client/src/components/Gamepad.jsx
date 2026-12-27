import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { prefersStill } from '../lib/motion.js';

// The 3D gamepad. three.js and the model load only on the page that shows it,
// and the page works the same if they cannot load.
export default function Gamepad({ ref, className = '' }) {
  const canvas = useRef(null);
  const pad = useRef(null);
  const [ready, setReady] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      press: (name) => pad.current?.press(name),
      light: (color) => pad.current?.light(color),
    }),
    []
  );

  useEffect(() => {
    let gone = false;
    import('../lib/gamepad.js')
      .then(({ createGamepad }) => (gone ? null : createGamepad(canvas.current, { still: prefersStill() })))
      .then((made) => {
        if (!made) return;
        if (gone) {
          made.destroy();
          return;
        }
        pad.current = made;
        setReady(true);
      })
      .catch((error) => console.warn('The gamepad did not load:', error));

    return () => {
      gone = true;
      pad.current?.destroy();
      pad.current = null;
    };
  }, []);

  return (
    <div className={`gamepad ${className}`} data-ready={ready} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
