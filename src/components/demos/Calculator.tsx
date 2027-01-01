import { useReducer, useRef } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'CLR', '0', 'ENT'];

interface Game {
  /** Picked on the first guess, so the server and browser render the same. */
  target: number | null;
  entry: string;
  guesses: number;
  lines: [string, string];
}

const START: Game = {
  target: null,
  entry: '',
  guesses: 0,
  lines: ['GUESS MY NUMBER', '1 TO 99'],
};

/** `roll` is the number to use if this press starts a new game. */
export const play = (
  game: Game,
  { key, roll }: { key: string; roll: number }
): Game => {
  if (key === 'DEL') return { ...game, entry: game.entry.slice(0, -1) };
  if (key === 'CLR') return game.entry ? { ...game, entry: '' } : START;

  if (key !== 'ENT') {
    // Two digits at most, and no leading zero.
    const entry = `${game.entry}${key}`.replace(/^0+/, '').slice(0, 2);
    return { ...game, entry };
  }

  if (!game.entry) return game;
  const guess = Number(game.entry);
  const target = game.target ?? roll;
  const guesses = game.guesses + 1;

  if (guess === target) {
    return {
      ...START,
      lines: [`${guess}! YOU GOT IT`, `IN ${guesses}. AGAIN?`],
    };
  }
  return {
    target,
    entry: '',
    guesses,
    lines: [
      `${guess} IS TOO ${guess < target ? 'LOW' : 'HIGH'}`,
      `GUESSES: ${guesses}`,
    ],
  };
};

const pickNumber = () => 1 + Math.floor(Math.random() * 99);

const Calculator = () => {
  const [game, dispatch] = useReducer(play, START);
  // Set while the visitor tabs through the buttons and presses them.
  const isTabbing = useRef(false);
  const press = (key: string) => dispatch({ key, roll: pickNumber() });

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // Held down, it would go on to press the focused digit.
    if (event.key === 'Enter' && event.repeat) {
      event.preventDefault();
      return;
    }
    if (/^\d$/.test(event.key)) {
      isTabbing.current = false;
      press(event.key);
    }
    if (event.key === 'Backspace') press('DEL');
    // Enter sends a typed guess instead of pressing the focused digit again.
    // On the action keys, and for whoever enters the digits by pressing their
    // buttons with the keyboard, it does what it does on any button.
    const isAction = (event.target as Element).matches('.is-action');
    if (
      event.key === 'Enter' &&
      game.entry &&
      !isAction &&
      !isTabbing.current
    ) {
      event.preventDefault();
      press('ENT');
    }
  };

  return (
    // Typing digits is a shortcut for the buttons, which all work by themselves.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      className="calculator"
      role="group"
      aria-label="Number guessing game on a calculator"
      onKeyDown={handleKeyDown}
    >
      <div className="calculator__screen">
        <p role="status">
          {game.lines[0]}
          <br />
          {game.lines[1]}
        </p>
        <p className="calculator__entry">
          <span className="visually-hidden">Your guess: </span>
          {game.entry}
          <i aria-hidden="true" />
        </p>
      </div>
      <div className="calculator__keys">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={/\d/.test(key) ? undefined : 'is-action'}
            aria-label={{ CLR: 'CLR (clear)', ENT: 'ENT (enter)' }[key]}
            onClick={(event: MouseEvent) => {
              // A click without a pointer comes from the keyboard.
              isTabbing.current = event.detail === 0;
              press(key);
            }}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Calculator;
