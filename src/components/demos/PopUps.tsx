import { useState } from 'react';
import type { CSSProperties } from 'react';

const STEPS = [
  { title: 'Find the order', label: 'Order', value: 'TR-20418' },
  { title: 'Choose the item', label: 'Item', value: 'Rain jacket, M' },
  { title: 'Reason for return', label: 'Reason', value: 'Too small' },
  { title: 'Check condition', label: 'Condition', value: 'Like new' },
  { title: 'Issue refund', label: 'Refund', value: 'Store credit' },
];

/** Trove: five pop-ups in the return process, combined into one form. */
const PopUps = () => {
  const [combined, setCombined] = useState(false);

  return (
    <div className={combined ? 'popups is-combined' : 'popups'}>
      {/* A picture of an interface, not one: the text below says it all. */}
      <div className="popups__stage" aria-hidden="true">
        <div className="popups__form">
          <span>Start a return</span>
          <span className="popups__button">Done</span>
        </div>
        {STEPS.map(({ title, label, value }, index) => (
          <div
            key={title}
            className="popup"
            style={{ '--index': index } as CSSProperties}
          >
            <span className="popup__bar">{title}</span>
            <span className="popup__field">
              <span>{label}</span>
              <span>{value}</span>
            </span>
            <span className="popup__next">
              <span className="popups__button">Next</span>
            </span>
          </div>
        ))}
      </div>
      <div className="popups__caption">
        <p role="status">
          {combined
            ? 'One form. At Trove, this saved 4 minutes on each of about 200 returns a week.'
            : 'Processing one return used to take five pop-ups.'}
        </p>
        <button
          type="button"
          className="button"
          onClick={() => setCombined(!combined)}
        >
          {combined ? 'Split them up' : 'Combine them'}
        </button>
      </div>
    </div>
  );
};

export default PopUps;
