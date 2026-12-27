import { discountOf, finalPrice } from '../lib/game.js';
import Price from './Price.jsx';

// The discount, the old price and the price to pay.
export default function PriceTag({ game, big = false }) {
  const discount = discountOf(game);
  return (
    <span className={`price-tag ${big ? 'price-tag-big' : ''}`}>
      {discount > 0 && (
        <>
          <span className="discount">−{discount}%</span>
          <span className="visually-hidden">Old price</span>
          <s className="old-price">
            <Price value={game.price} />
          </s>
          <span className="visually-hidden">New price</span>
        </>
      )}
      <Price value={finalPrice(game)} />
    </span>
  );
}
