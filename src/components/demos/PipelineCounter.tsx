import { useEffect, useState } from 'react';

const DAY = 86_400;
const PIPELINES = [
  { name: 'content events', perDay: 250_000 },
  { name: 'image transformations', perDay: 150_000 },
];
/** Seconds, or null for as long as the visitor has been here. */
const SPANS = [
  { name: 'Since you arrived', seconds: null },
  { name: 'In an hour', seconds: 3600 },
  { name: 'In a day', seconds: DAY },
];

/** Vrbo: what the pipelines would have handled during this visit. */
const PipelineCounter = () => {
  const [span, setSpan] = useState(SPANS[0]);
  const [visit, setVisit] = useState(0);
  const isLive = span.seconds === null;

  useEffect(() => {
    if (!isLive) return;
    // `performance` starts counting when the page opens.
    const update = () => setVisit(performance.now() / 1000);
    const timer = setInterval(update, 200);
    return () => clearInterval(timer);
  }, [isLive]);

  return (
    <div className="pipelines">
      <div className="pipelines__counts">
        {PIPELINES.map(({ name, perDay }) => (
          <p key={name}>
            <strong>
              {Math.floor(
                ((span.seconds ?? visit) * perDay) / DAY
              ).toLocaleString('en-US')}
            </strong>{' '}
            {name}
          </p>
        ))}
      </div>
      <div className="demo-controls">
        {SPANS.map((option) => (
          <button
            key={option.name}
            type="button"
            className={option === span ? 'button' : 'button button--quiet'}
            aria-pressed={option === span}
            onClick={() => setSpan(option)}
          >
            {option.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PipelineCounter;
