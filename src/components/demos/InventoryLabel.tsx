import { useState } from 'react';

const FIELDS = [
  ['Condition', 'Like new'],
  ['Batch', 'B-0417'],
  ['Part', 'RJ-2231'],
];
const DAYS = { before: 8, after: 2 };

/** Trove: a label that fits how the client's warehouse already works. */
const InventoryLabel = () => {
  const [isPrinted, setIsPrinted] = useState(false);
  const days = isPrinted ? DAYS.after : DAYS.before;

  return (
    <div className={isPrinted ? 'label-demo is-printed' : 'label-demo'}>
      <div className="label-demo__parts">
        {/* A picture of a label: the text around it says what matters. */}
        <div className="label-demo__printer" aria-hidden="true">
          <p>Label printer</p>
          <div className="label-demo__label">
            <strong>Rain jacket</strong>
            <dl>
              {FIELDS.map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <span className="label-demo__bars" />
          </div>
        </div>
        <div>
          <p className="label-demo__count">
            <strong>{days}</strong> days to integrate a warehouse
          </p>
          <ol className="label-demo__days" aria-hidden="true">
            {Array.from({ length: DAYS.before }, (_, i) => (
              <li key={i} className={i < days ? undefined : 'is-saved'}>
                {i + 1}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="demo-controls">
        <button
          type="button"
          className="button"
          onClick={() => setIsPrinted(!isPrinted)}
        >
          {isPrinted ? 'Take the label away' : 'Print their label'}
        </button>
        <p role="status">
          {isPrinted
            ? 'The team keeps its own process: 2 days.'
            : 'The team has to learn a new process: 8 days.'}
        </p>
      </div>
    </div>
  );
};

export default InventoryLabel;
