import { useState } from 'react';

interface Sentence {
  text: string;
  /** The one that the owner of the listing adds. */
  isNew?: boolean;
}

export const PARAGRAPH: Sentence[] = [
  { text: 'This cabin sleeps six and is right on the lake.' },
  { text: 'Two canoes are in the boathouse.' },
  { text: 'There is a sauna in the garden.', isNew: true },
  { text: 'Please do not smoke inside.' },
];

const join = (sentences: Sentence[]) =>
  sentences.map(({ text }) => text).join(' ');

const WAYS = [
  { name: 'Before', note: 'The whole paragraph is translated again.' },
  { name: 'After', note: 'Only the new sentence is translated.' },
];

/**
 * Vrbo: sentences are compared with the ones that were translated before, and
 * only new ones are sent off. Translation was paid for by the character.
 */
const TranslationMemory = () => {
  const [isAdded, setIsAdded] = useState(false);

  const sentences = PARAGRAPH.filter(({ isNew }) => !isNew || isAdded);
  const ways = WAYS.map((way, index) => {
    const isSent = ({ isNew }: Sentence) =>
      isAdded && (index === 0 || Boolean(isNew));
    return {
      ...way,
      isSent,
      characters: join(sentences.filter(isSent)).length,
    };
  });
  const [before, after] = ways;

  return (
    <div className="memory">
      <div className="memory__ways">
        {ways.map(({ name, note, isSent, characters }) => (
          <div key={name}>
            <h3>{name}</h3>
            <p className="memory__count">
              <strong>{characters}</strong> characters translated
            </p>
            <p className="memory__text">
              {sentences.map((sentence) => (
                <span key={sentence.text}>
                  <span className={isSent(sentence) ? 'is-sent' : undefined}>
                    {sentence.text}
                  </span>{' '}
                </span>
              ))}
            </p>
            <p>{isAdded ? note : 'Everything here is translated already.'}</p>
          </div>
        ))}
      </div>
      <div className="demo-controls">
        <button
          type="button"
          className="button"
          onClick={() => setIsAdded(!isAdded)}
        >
          {isAdded ? 'Take it out again' : 'Add a sentence'}
        </button>
        <p role="status">
          {isAdded
            ? `Paid for ${after.characters} characters instead of ${before.characters}.`
            : 'Nothing to translate.'}
        </p>
      </div>
    </div>
  );
};

export default TranslationMemory;
