import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import {
  describe,
  draw,
  KEYS,
  newMachine,
  press,
  tick,
  type Key,
  type Machine,
} from '../calculator/machine';
import { Panel } from '../lcd/panel';
import { Screen } from '../lcd/screen';

const WIDTH = 96;
const HEIGHT = 64;
/** Canvas pixels per LCD pixel, plenty for the close-up. */
const CELL = 12;

const NAMES: Partial<Record<Key, string>> = {
  PRGM: 'PRGM (play the cat game)',
  GRAPH: 'GRAPH (draw)',
  DEL: 'DEL (delete)',
  '/': 'divided by',
  '*': 'times',
  '-': 'minus',
  '+': 'plus',
  '.': 'point',
};
const SYMBOLS: Partial<Record<Key, string>> = { '/': '÷', '*': '×', '-': '−' };

const isKey = (value: string): value is Key =>
  KEYS.some((row) => (row as readonly string[]).includes(value));

/**
 * Chris's calculator, and every key works. `intro` returns the words to show
 * instead while the camera is still too close to see the keys.
 */
const Calculator = ({ intro }: { intro: () => string[] | null }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<Machine>(newMachine());
  const [status, setStatus] = useState('');
  // A pointer acts on the way down, and its click must not act again.
  const handled = useRef(false);
  // Set while the visitor tabs through the keys and presses them.
  const isTabbing = useRef(false);

  useEffect(() => {
    if (!canvas.current) return;
    const screen = new Screen(WIDTH, HEIGHT);
    const panel = new Panel(canvas.current);
    panel.resize(screen, CELL);
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = performance.now();
    let visible = true;
    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver((entries) => {
            visible = entries.at(-1)?.isIntersecting ?? visible;
          })
        : null;
    observer?.observe(canvas.current);

    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const elapsed = Math.max(0, Math.min(50, now - last));
      last = now;
      if (!visible) return;

      const before = machine.current;
      machine.current = tick(before, elapsed / 1000, Math.random());
      if (machine.current.game.over && !before.game.over)
        setStatus(describe(machine.current));

      const words = intro();
      if (words) {
        screen.clear();
        const top = (HEIGHT - words.length * 11 + 4) / 2;
        words.forEach((word, i) =>
          screen.text(
            word,
            Math.floor((WIDTH - word.length * 6 + 1) / 2),
            top + i * 11
          )
        );
      } else {
        draw(screen, machine.current, {
          blink: motion?.matches || now % 1000 < 550,
          still: motion?.matches,
        });
      }
      panel.render(screen, elapsed);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [intro]);

  const handleKey = (key: Key) => {
    machine.current = press(machine.current, key);
    setStatus(describe(machine.current));
  };

  // Typing is a shortcut for the buttons, which all work by themselves.
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const { mode, entry, game } = machine.current;
    // Held down, these would press the focused key again or scroll the page.
    if (event.repeat) {
      const isJump = mode === 'game' && event.key === 'ArrowUp';
      if (isJump || event.key === ' ' || event.key === 'Enter')
        event.preventDefault();
      return;
    }
    const playing = mode === 'game' && !game.over;
    const isOver = mode === 'game' && game.over;
    // Enter finishes a sum, unless the focus is on a key like CLEAR or the sum
    // is being entered by pressing the keys with Enter.
    const isNumeric = (event.target as Element).matches(
      '.key--digit, .key--sum'
    );
    const typed = {
      Backspace: 'DEL',
      Escape: 'CLEAR',
      '=': 'ENTER',
      // Enter and Space press the focused button, except where that is no use.
      ' ': playing ? '0' : '',
      ArrowUp: playing ? '0' : '',
      Enter:
        isNumeric && (isOver || (entry && !isTabbing.current)) ? 'ENTER' : '',
    }[event.key];
    const key = typed ?? event.key;
    if (!isKey(key)) return;
    event.preventDefault();
    isTabbing.current = false;
    handleKey(key);
  };

  const actions = (key: Key) => ({
    onPointerDown: (event: PointerEvent) => {
      // Jumping has to be instant. Anything else can wait for the click, so
      // that a swipe which starts on a key only scrolls.
      const playing = machine.current.mode === 'game';
      handled.current = playing && event.button === 0;
      if (handled.current) handleKey(key);
    },
    onClick: (event: MouseEvent) => {
      // A click without a pointer comes from the keyboard.
      isTabbing.current = event.detail === 0;
      if (!handled.current || event.detail === 0) handleKey(key);
      handled.current = false;
    },
  });

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      className="calculator"
      role="group"
      aria-label="Graphing calculator"
      onKeyDown={handleKeyDown}
    >
      <div className="calculator__bezel">
        <canvas
          className="calculator__screen"
          ref={canvas}
          width={WIDTH * CELL}
          height={HEIGHT * CELL}
          aria-hidden="true"
          onPointerDown={() => {
            if (machine.current.mode === 'game') handleKey('0');
          }}
        />
      </div>
      <p className="calculator__model" aria-hidden="true">
        CM-7 <span>7th grade edition</span>
      </p>
      <div className="calculator__keys">
        {KEYS.flat().map((key) => (
          <button
            key={key}
            type="button"
            className={`key key--${/\d|\./.test(key) ? 'digit' : key.length > 1 ? key.toLowerCase() : 'sum'}`}
            aria-label={NAMES[key]}
            {...actions(key)}
          >
            {SYMBOLS[key] ?? key}
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">
        {status}
      </p>
    </div>
  );
};

export default Calculator;
