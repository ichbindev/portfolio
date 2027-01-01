import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { catSprite, type Fur, type Pose } from '../lcd/cat';

const CATS: Record<Fur, string> = { tabby: 'Cas', tuxedo: 'Jackson' };

interface Picture {
  fur: Fur;
  pose: Pose;
  alt: string;
  /** How sure the pretend model is, in percent. */
  sure: number;
  note: string;
  isPainting?: boolean;
}

export const PICTURES: Picture[] = [
  {
    fur: 'tuxedo',
    pose: 'sit',
    alt: 'A striped cat with a white face and bib, sitting',
    sure: 98,
    note: 'An easy one.',
  },
  {
    fur: 'tabby',
    pose: 'sleep',
    alt: 'A dark tabby, curled up asleep',
    sure: 91,
    note: 'Even curled up.',
  },
  {
    fur: 'tabby',
    pose: 'sit',
    alt: 'A framed painting of a dark tabby',
    sure: 84,
    note: 'And that was a painting. The real app got that right too.',
    isPainting: true,
  },
];

/** Turns the rows of a sprite into one path, a unit per pixel. */
const plot = (sprite: readonly string[], ink: string) =>
  sprite
    .flatMap((row, y) =>
      [...row].map((pixel, x) =>
        ink.includes(pixel) ? `M${x} ${y}h1v1h-1z` : ''
      )
    )
    .join('');

const CatPicture = ({ fur, pose, alt, isPainting }: Picture) => {
  const sprite = catSprite(fur, pose);
  const width = Math.max(...sprite.map((row) => row.length));
  const x = (width - 32) / 2;
  const y = sprite.length - 22;
  return (
    <svg
      className={
        isPainting
          ? 'which-cat__picture which-cat__picture--painting'
          : 'which-cat__picture'
      }
      viewBox={`${x} ${y} 32 24`}
      role="img"
      aria-label={alt}
      shapeRendering="crispEdges"
    >
      <path className="which-cat__fur" d={plot(sprite, '.')} />
      <path d={plot(sprite, '#')} />
      <path d={`M${x} ${sprite.length}h32v1h-32z`} />
    </svg>
  );
};

/** A stand-in for the whichCat app: guess first, then see what it says. */
const WhichCat = () => {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<Fur | null>(null);
  const controls = useRef<HTMLDivElement>(null);
  const isUsed = useRef(false);
  const picture = PICTURES[index];
  const isLast = index === PICTURES.length - 1;

  // The pressed button makes way for others, which take over the focus.
  useLayoutEffect(() => {
    if (isUsed.current)
      controls.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [index, guess]);

  const answer = (event: MouseEvent<HTMLButtonElement>) => {
    isUsed.current = true;
    setGuess(event.currentTarget.value as Fur);
  };
  const next = () => {
    setGuess(null);
    setIndex(isLast ? 0 : index + 1);
  };

  const name = CATS[picture.fur];
  return (
    <div className="which-cat" role="group" aria-label="Try whichCat">
      <CatPicture {...picture} />
      <div className="which-cat__side">
        <p role="status">
          {guess ? (
            <>
              <strong>
                {name}, {picture.sure}% sure.
              </strong>{' '}
              {guess === picture.fur
                ? picture.note
                : `You said ${CATS[guess]}.`}
            </>
          ) : (
            <>
              <strong>Which cat is this?</strong> Cas is dark all over, Jackson
              has a white face and bib.
            </>
          )}
        </p>
        <div className="which-cat__buttons" ref={controls}>
          {guess ? (
            <button key="next" type="button" className="button" onClick={next}>
              {isLast ? 'Start over' : 'Next picture'}
            </button>
          ) : (
            (Object.keys(CATS) as Fur[]).map((fur) => (
              <button
                key={fur}
                type="button"
                className="button"
                value={fur}
                onClick={answer}
              >
                {CATS[fur]}
              </button>
            ))
          )}
        </div>
        <p className="which-cat__note">
          A simulation: the drawings and percentages are made up.
        </p>
      </div>
    </div>
  );
};

export default WhichCat;
