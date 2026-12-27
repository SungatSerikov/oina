import { AnimatePresence, motion } from 'motion/react';
import { spring } from '../lib/motion.js';
import { dismiss, toastStore } from '../lib/notify.js';
import { useStore } from '../lib/storage.js';
import { CloseIcon } from './Icons.jsx';

export default function Toasts() {
  const toasts = useStore(toastStore);

  return (
    <div className="toasts" role="status" aria-live="polite">
      <AnimatePresence mode="popLayout">
        {toasts.map(({ id, text, tone, action }) => (
          <motion.div
            key={id}
            className={`toast toast-${tone}`}
            layout
            initial={{ y: 60, opacity: 0, rotate: -4 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={spring}
          >
            <span>{text}</span>
            {action && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  dismiss(id);
                  action.onClick();
                }}
              >
                {action.label}
              </button>
            )}
            <button type="button" className="toast-close" aria-label="Close" onClick={() => dismiss(id)}>
              <CloseIcon />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
