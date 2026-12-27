import { useState } from 'react';

const PHRASES = {
  sleeps: ['Sleeps six.', 'Platz für sechs Personen.'],
  lake: ['Five minutes from the lake.', 'Fünf Minuten bis zum See.'],
  smoking: ['No smoking.', 'Rauchen verboten.'],
  sauna: ['Sauna in the garden.', 'Sauna im Garten.'],
} as const;

type Phrase = keyof typeof PHRASES;

const LISTINGS: { name: string; phrases: Phrase[] }[] = [
  { name: 'Lakeside cabin', phrases: ['sleeps', 'lake', 'smoking'] },
  { name: 'Forest house', phrases: ['sleeps', 'sauna', 'smoking'] },
  { name: 'Old boathouse', phrases: ['lake', 'sauna', 'smoking'] },
];

const words = (phrase: Phrase) => PHRASES[phrase][0].split(' ').length;

/** Vrbo: a translation memory, so known phrases are not paid for again. */
const TranslationMemory = () => {
  const [translated, setTranslated] = useState(0);

  const listings = LISTINGS.map(({ name, phrases }, index) => ({
    name,
    lines: phrases.map((phrase) => ({
      phrase,
      isDone: index < translated,
      isKnown: LISTINGS.slice(0, index).some((earlier) =>
        earlier.phrases.includes(phrase)
      ),
    })),
  }));
  const count = (known: boolean) =>
    listings
      .flatMap(({ lines }) => lines)
      .filter(({ isDone, isKnown }) => isDone && isKnown === known)
      .reduce((sum, { phrase }) => sum + words(phrase), 0);
  const finished = translated === LISTINGS.length;

  return (
    <div className="memory">
      <ul className="memory__listings">
        {listings.map(({ name, lines }) => (
          <li key={name}>
            <h3>{name}</h3>
            <ul>
              {lines.map(({ phrase, isDone, isKnown }) => (
                <li key={phrase} className={isDone ? 'is-done' : undefined}>
                  <span lang={isDone ? 'de' : 'en'}>
                    {PHRASES[phrase][isDone ? 1 : 0]}
                  </span>
                  {isDone && (
                    <span className={isKnown ? 'tag tag--free' : 'tag'}>
                      {isKnown ? 'Free' : 'Paid'}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <div className="demo-controls">
        <button
          type="button"
          className="button"
          onClick={() => setTranslated(finished ? 0 : translated + 1)}
        >
          {finished
            ? 'Forget everything'
            : `Translate the ${LISTINGS[translated].name.toLowerCase()}`}
        </button>
        <p role="status">
          {translated === 0
            ? 'Nothing translated yet.'
            : `${count(false)} words paid for, ${count(true)} reused for free.`}
        </p>
      </div>
    </div>
  );
};

export default TranslationMemory;
