import { useEffect, useRef } from 'react';

// The browser's own dialog: it keeps focus inside, closes with Escape and returns focus after.
export default function Dialog({ open, onClose, label, className = '', children }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  function handleClick(event) {
    if (event.target === dialog.current) onClose();
  }

  return (
    <dialog className={`dialog ${className}`} aria-label={label} ref={dialog} onClose={onClose} onClick={handleClick}>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}

export function ConfirmDialog({ open, title, text, action, busy, onConfirm, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} label={title}>
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="actions">
        <button type="button" className="button button-danger" onClick={onConfirm} disabled={busy}>
          {action}
        </button>
        <button type="button" className="button" onClick={onClose}>
          Keep it
        </button>
      </div>
    </Dialog>
  );
}
