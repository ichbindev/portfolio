import { useState } from 'react';
import type { CSSProperties } from 'react';

/** The first three were in demand, the others were not. */
const PAIRS = ['FR → EN', 'FR → ES', 'FR → DE', 'RU → PT', 'ES → SV'];
const TOTAL = 40;
const MONTHS = { expected: 24, needed: 6 };
const COLUMNS = { wide: 10, narrow: 5 };

/** The queue as it came in, and where each block goes once it is split. */
export const planQueue = (total: number) => {
  const queue = Array.from({ length: total }, (_, i) => {
    const pair = ((i * 7919 + 3) % 101) % PAIRS.length;
    return { pair: PAIRS[pair], isFrequent: pair < 3 };
  });
  let first = 0;
  let last = queue.filter(({ isFrequent }) => isFrequent).length;
  return queue.map((block) => ({
    ...block,
    place: block.isFrequent ? first++ : last++,
  }));
};

const QUEUE = planQueue(TOTAL);

/** Vrbo: one queue, split by language pair, so that it drains. */
const TranslationBacklog = () => {
  const [isSplit, setIsSplit] = useState(false);

  return (
    <div className={isSplit ? 'backlog is-split' : 'backlog'}>
      <ul className="backlog__queue" aria-hidden="true">
        {QUEUE.map(({ pair, isFrequent, place }, i) => {
          const at = isSplit ? place : i;
          return (
            <li
              key={i}
              className={isFrequent ? 'is-frequent' : undefined}
              style={
                {
                  '--place': place,
                  '--wide-x': at % COLUMNS.wide,
                  '--wide-y': Math.floor(at / COLUMNS.wide),
                  '--narrow-x': at % COLUMNS.narrow,
                  '--narrow-y': Math.floor(at / COLUMNS.narrow),
                } as CSSProperties
              }
            >
              {pair}
            </li>
          );
        })}
      </ul>
      <ol className="backlog__months" aria-hidden="true">
        {Array.from({ length: MONTHS.expected }, (_, i) => (
          <li
            key={i}
            className={i < MONTHS.needed ? 'is-needed' : undefined}
            style={{ '--month': i } as CSSProperties}
          >
            {i + 1}
          </li>
        ))}
      </ol>
      <div className="demo-controls">
        <button
          type="button"
          className="button"
          onClick={() => setIsSplit(!isSplit)}
        >
          {isSplit ? 'Back to one queue' : 'Split it by language pair'}
        </button>
        <p role="status">
          {isSplit
            ? 'Popular pairs first, and all of it done in 6 months.'
            : 'First come, first served: 24 months to go.'}
        </p>
      </div>
    </div>
  );
};

export default TranslationBacklog;
