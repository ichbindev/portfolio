import { useState } from 'react';
import type { CSSProperties } from 'react';

const SHOPPERS = 100;
/** Out of a hundred on a phone. The result is 27% more, so a little over 25. */
export const PAID = { before: 20, after: 25.4 };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const Person = () => (
  <svg viewBox="0 0 12 22" aria-hidden="true">
    <circle cx="6" cy="3" r="3" />
    <path d="M2 7h8a2 2 0 0 1 2 2v6h-2v7H2v-7H0V9a2 2 0 0 1 2-2z" />
  </svg>
);

/** ZenBusiness: a hundred people on their phones, and how many check out. */
const MobileCheckout = () => {
  const [isReworked, setIsReworked] = useState(false);
  const paid = isReworked ? PAID.after : PAID.before;

  return (
    <div className="checkout">
      <ul className="checkout__people" aria-hidden="true">
        {Array.from({ length: SHOPPERS }, (_, i) => (
          <li
            key={i}
            style={
              {
                '--rest': `${(1 - clamp(paid - i)) * 100}%`,
                '--turn': Math.max(0, i - PAID.before),
              } as CSSProperties
            }
          >
            <Person />
            <Person />
          </li>
        ))}
      </ul>
      <div className="demo-controls">
        <button
          type="button"
          className="button"
          onClick={() => setIsReworked(!isReworked)}
        >
          {isReworked ? 'Put the old one back' : 'Rework the checkout'}
        </button>
        <p role="status">
          {isReworked
            ? 'A little over 25 of 100 check out. That is 27% more.'
            : 'About 20 of 100 check out.'}
        </p>
      </div>
    </div>
  );
};

export default MobileCheckout;
