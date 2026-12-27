import { useState } from 'react';
import { CameraIcon, CloseIcon } from './Icons.jsx';

// items are { url } for pictures on the server and { url, file } for the ones just chosen.
export default function ImageField({ label, hint, items, max = 1, shape = 'wide', onAdd, onRemove }) {
  const [over, setOver] = useState(false);
  const isFull = items.length >= max;

  function add(files) {
    const images = [...files].filter((file) => file.type.startsWith('image/')).slice(0, Math.max(max - items.length, 1));
    if (images.length > 0) onAdd(images.map((file) => ({ file, url: URL.createObjectURL(file) })));
  }

  return (
    <fieldset
      className="field image-field"
      data-over={over}
      data-shape={shape}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        add(event.dataTransfer.files);
      }}
    >
      <legend className="field-label">{label}</legend>
      <ul>
        {items.map((item, index) => (
          <li key={item.url} className="image-item">
            <img src={item.url} alt={`${label}, ${index + 1}`} />
            <button type="button" className="round-button" aria-label={`Remove ${label.toLowerCase()} ${index + 1}`} onClick={() => onRemove(item)}>
              <CloseIcon />
            </button>
          </li>
        ))}
        {!isFull && (
          <li>
            <label className="image-add">
              <CameraIcon />
              <span>{hint}</span>
              <input
                type="file"
                accept="image/*"
                multiple={max > 1}
                className="visually-hidden"
                onChange={(event) => {
                  add(event.target.files);
                  event.target.value = '';
                }}
              />
            </label>
          </li>
        )}
      </ul>
    </fieldset>
  );
}
