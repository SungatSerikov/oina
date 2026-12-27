import { AnimatePresence, motion } from 'motion/react';
import { rateStore } from '../lib/currency.js';
import { formatDollars, formatNumber } from '../lib/format.js';
import { spring } from '../lib/motion.js';
import { useStore } from '../lib/storage.js';

function toText(value, rate) {
  const price = Number(value);
  if (value === '' || value === null || value === undefined) return null;
  if (Number.isNaN(price)) return { key: 'raw', text: String(value) };
  if (price === 0) return { key: 'free', text: 'Free' };
  if (rate) return { key: 'usd', text: formatDollars(price, rate) };
  return { key: 'kzt', text: formatNumber(price), unit: '₸' };
}

export default function Price({ value }) {
  const rate = useStore(rateStore);
  const price = toText(value, rate);
  if (!price) return null;

  return (
    <span className="price">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={price.key}
          className={`price-value ${price.key === 'free' ? 'price-free' : ''}`}
          initial={{ y: '-70%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '70%', opacity: 0 }}
          transition={spring}
        >
          {price.text}
          {price.unit && <span className="price-unit">{price.unit}</span>}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
