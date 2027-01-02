import { calculate, format } from './arithmetic';
import { advance, drawGame, jump, newGame, type Game } from './game';
import { textWidth, type Screen } from '../lcd/screen';

export const KEYS = [
  ['PRGM', 'GRAPH', 'DEL', 'CLEAR'],
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
  ['0', '.', 'ENTER', '+'],
] as const;

export type Key = (typeof KEYS)[number][number];

export interface Machine {
  mode: 'home' | 'graph' | 'game';
  entry: string;
  /** Earlier sums and their answers, oldest first. */
  history: { entry: string; answer: string }[];
  game: Game;
  /** Seconds since the graph was started. */
  plotting: number;
}

export const newMachine = (): Machine => ({
  mode: 'home',
  entry: '',
  history: [],
  game: newGame(),
  plotting: 0,
});

const LONGEST = 15;

export const press = (machine: Machine, key: Key): Machine => {
  if (key === 'PRGM') return { ...machine, mode: 'game', game: newGame() };
  if (key === 'GRAPH') return { ...machine, mode: 'graph', plotting: 0 };
  if (key === 'CLEAR')
    return machine.mode === 'home'
      ? { ...machine, entry: '', history: machine.entry ? machine.history : [] }
      : { ...machine, mode: 'home' };

  // In the game every other key is the jump key, so nobody has to look for it.
  if (machine.mode === 'game')
    return {
      ...machine,
      game:
        machine.game.over && key === 'ENTER' ? newGame() : jump(machine.game),
    };

  const home: Machine = { ...machine, mode: 'home' };
  if (key === 'DEL') return { ...home, entry: home.entry.slice(0, -1) };
  if (key === 'ENTER') {
    if (!home.entry) return home;
    const answer = calculate(home.entry);
    return {
      ...home,
      entry: '',
      history: [
        ...home.history,
        {
          entry: home.entry,
          answer: answer === null ? 'ERR:SYNTAX' : format(answer),
        },
      ].slice(-3),
    };
  }
  if (home.entry.length >= LONGEST) return home;
  // Starting with an operator carries on from the last answer.
  const last = home.history.at(-1)?.answer ?? '';
  const carry =
    !home.entry && '+-*/'.includes(key) && /^-?[\d.]+(e-?\d+)?$/.test(last)
      ? last
      : '';
  return { ...home, entry: home.entry + carry + key };
};

export const tick = (
  machine: Machine,
  seconds: number,
  random: number
): Machine => {
  if (machine.mode === 'game')
    return { ...machine, game: advance(machine.game, seconds, random) };
  if (machine.mode === 'graph')
    return { ...machine, plotting: machine.plotting + seconds };
  return machine;
};

/** What a screen reader is told. */
export const describe = ({ mode, history, game }: Machine) => {
  if (mode === 'game')
    return game.over
      ? `Game over. ${game.score} pop-ups jumped.`
      : 'Game running. Any number key jumps.';
  if (mode === 'graph') return 'The graph is a cat.';
  const last = history.at(-1);
  return last ? `${last.entry} = ${last.answer}` : '';
};

/** Worn upside down since the first calculator reached a classroom. */
const HELLO = '.7734';

/** The outline of a cat's head, as two functions of x. */
const catGraph = (x: number) => {
  const side = Math.abs(x);
  const ear =
    side > 0.42 && side < 0.92 ? 0.62 * (1 - Math.abs(side - 0.72) / 0.3) : 0;
  const round = Math.sqrt(Math.max(0, 1 - side * side));
  return {
    top: Math.max(0.78 * round, 0.72 * round + Math.max(0, ear)),
    bottom: -0.8 * round,
  };
};

const drawGraph = (screen: Screen, seconds: number, still: boolean) => {
  const done = still ? 1 : Math.min(1, seconds / 1.8);
  screen.fill(0, 34, 96, 1);
  screen.fill(48, 0, 1, 64);
  for (let x = 0; x < 96; x += 6) screen.set(x, 33);
  for (let y = 4; y < 64; y += 6) screen.set(49, y);
  let before = catGraph(-1);
  for (let step = 0; step <= 200 * done; step++) {
    const x = step / 100 - 1;
    const now = catGraph(x);
    for (const part of ['top', 'bottom'] as const)
      screen.line(
        48 + (x - 0.01) * 27,
        34 - before[part] * 26,
        48 + x * 27,
        34 - now[part] * 26
      );
    before = now;
  }
  if (done < 1) return;
  for (const side of [-1, 1]) {
    screen.fill(48 + side * 10 - 1, 27, 3, 5);
    screen.line(48 + side * 8, 41, 48 + side * 40, 37);
    screen.line(48 + side * 8, 43, 48 + side * 40, 45);
  }
  screen.fill(46, 38, 5, 2);
  screen.text('Y=CAT(X)', 1, 56);
};

const drawHome = (
  screen: Screen,
  { entry, history }: Machine,
  blink: boolean
) => {
  if (!entry && !history.length) {
    screen.text('PRGM:PLAY', 1, 1);
    screen.text('GRAPH:DRAW', 1, 11);
  }
  let y = 1;
  if (entry || history.length) {
    for (const line of history) {
      screen.text(line.entry, 1, y);
      screen.text(line.answer, 95 - textWidth(line.answer), y + 9);
      y += 18;
    }
  } else y = 27;
  // The newest line stays in view.
  if (y > 55) {
    const shift = y - 55;
    for (let row = 0; row < 64; row++)
      for (let x = 0; x < 96; x++)
        screen.set(x, row, screen.get(x, row + shift) ? 1 : 0);
    y -= shift;
  }
  screen.text(entry, 1, y);
  if (blink) screen.fill(1 + entry.length * 6, y, 5, 7);

  const typed = entry || history.at(-1)?.answer;
  if (typed === HELLO || typed === `0${HELLO}`) {
    // hELL0, the right way up.
    screen.clear();
    const word = '0.7734';
    screen.text(word, 13, 24, 2);
    screen.pixels.reverse();
  }
};

export const draw = (
  screen: Screen,
  machine: Machine,
  { blink = true, still = false } = {}
) => {
  screen.clear();
  if (machine.mode === 'game') drawGame(screen, machine.game);
  else if (machine.mode === 'graph') drawGraph(screen, machine.plotting, still);
  else drawHome(screen, machine, blink);
};
