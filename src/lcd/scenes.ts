import {
  between,
  clamp,
  dither,
  ease,
  textWidth,
  type Box,
  type Screen,
} from './screen';
import { drawCat } from './cat';
import { LINE_HEIGHT } from './font';

export interface Moment {
  /** How far the visitor has scrolled through the scene, from 0 to 1. */
  progress: number;
  /** Seconds since the scene came on. */
  time: number;
  /** Nothing may move by itself: show the scene as it ends up. */
  still: boolean;
}

export interface Scene {
  draw(screen: Screen, box: Box, moment: Moment): void;
  /** Where Jackson can walk. Without a floor he stays away. */
  floor?(x: number, box: Box): number;
}

const bottom = (_x: number, box: Box) => box.y + box.height - 1;

const ground = (screen: Screen, box: Box) =>
  screen.fill(box.x, box.y + box.height - 1, box.width, 1);

/** An opaque window with a title bar. */
const dialog = (
  screen: Screen,
  title: string,
  x: number,
  y: number,
  width: number,
  height: number
) => {
  // A dithered shadow lifts it off whatever is behind.
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++)
      if (i > width - 4 || j > height - 4)
        screen.set(x + i + 3, y + j + 3, dither(i, j, 0.5) ? 1 : 0);
  screen.fill(x, y, width, height, 0);
  screen.frame(x, y, width, height);
  screen.fill(x, y, width, 11);
  screen.text(title, x + 3, y + 2, 1, 0);
};

const button = (screen: Screen, label: string, right: number, y: number) => {
  const width = textWidth(label) + 8;
  screen.fill(right - width, y, width, 11);
  screen.text(label, right - width + 4, y + 2, 1, 0);
};

/** The error screen every calculator owner knows. */
const tanso: Scene = {
  draw(screen, box, { time, still }) {
    const scale = box.width > 170 ? 2 : 1;
    const x =
      box.x + Math.max(0, (box.width - textWidth('ERR:NO DATA', scale)) / 2);
    const y = box.y + box.height * 0.36;
    drawCat(screen, 'tabby', 'sleep', x + 62 * scale * 0.8, y - 5, {
      scale: 2,
    });
    screen.text('ERR:NO DATA', x, y, scale);
    const row = LINE_HEIGHT * scale;
    const blink = still || time % 1 < 0.6;
    if (blink)
      screen.fill(x - scale, y + row * 1.5 - scale, 12 * scale, 9 * scale);
    screen.text('1:', x, y + row * 1.5, scale, blink ? 0 : 1);
    screen.text('Ask Chris', x + 12 * scale, y + row * 1.5, scale);
    screen.text('2:Scroll on', x, y + row * 2.5, scale);
    ground(screen, box);
  },
  floor: bottom,
};

const STEPS = [
  ['Order', 'TR-20418'],
  ['Item', 'Rain jacket'],
  ['Reason', 'Too small'],
  ['Condition', 'Like new'],
  ['Refund', 'Credit'],
];

/** Trove: five pop-ups that close up into one form. */
const returns: Scene = {
  draw(screen, box, { progress }) {
    const width = Math.min(124, box.width - 8);
    const height = 46;
    const formHeight = 92;
    const formX = box.x + (box.width - width) / 2;
    const formY = box.y + Math.max(2, (box.height - formHeight - 40) / 2);
    const spreadX = Math.min(35, (box.width - width - 6) / 2);
    const start = box.x + box.width / 2 - width / 2 - spreadX - 3;
    const spreadY = (box.height - height - 40) / 4;

    STEPS.forEach(([label, value], i) => {
      const t = ease(between(progress, 0.3 + i * 0.06, 0.5 + i * 0.06));
      if (t === 1) return;
      const x = start + (i % 2 ? spreadX * 2 - i * 2 : i * 4);
      const y = box.y + i * spreadY;
      const left = x + (formX - x) * t;
      const top = y + (formY - y) * t;
      dialog(screen, `${i + 1}/5 ${label}`, left, top, width, height);
      screen.text(value, left + 5, top + 17);
      button(screen, 'NEXT', left + width - 4, top + height - 14);
    });

    const done = between(progress, 0.5, 0.74) * STEPS.length;
    if (done > 0) {
      dialog(screen, 'Return', formX, formY, width, formHeight);
      STEPS.slice(0, Math.ceil(done)).forEach(([label, value], i) => {
        const y = formY + 16 + i * 12;
        screen.text(label, formX + 5, y);
        screen.text(value, formX + width - 5 - textWidth(value), y);
      });
      if (done === STEPS.length)
        button(screen, 'DONE', formX + width - 4, formY + formHeight - 14);
    }
    ground(screen, box);
  },
  floor: bottom,
};

export const ITEMS = 20_000;
const FLIGHT = 0.3;

/** Two warehouses, side by side or stacked, with a pixel for every item. */
export const planWarehouses = (box: Box) => {
  const wide = box.width > box.height;
  const label = 11;
  const width = wide ? Math.floor((box.width - 12) / 2) : box.width;
  const columns = width - 4;
  const rows = Math.ceil(ITEMS / columns);
  const height = rows + 4;
  return {
    columns,
    rows,
    width,
    height,
    a: { x: box.x, y: box.y + label },
    b: wide
      ? { x: box.x + box.width - width, y: box.y + label }
      : { x: box.x, y: box.y + height + label * 2 + 3 },
  };
};

/** Trove: every pixel is one item, and there really are 20,000. */
const items: Scene = {
  draw(screen, box, { progress }) {
    const { columns, rows, width, height, a, b } = planWarehouses(box);
    const sideways = b.x !== a.x;
    const moved = between(progress, 0.2, 0.85) * (1 + FLIGHT);
    let arrived = 0;
    let left = 0;

    for (let i = 0; i < ITEMS; i++) {
      const column = i % columns;
      const row = (i / columns) | 0;
      // The side nearest to the other warehouse goes first, a little unevenly.
      const order = sideways ? 1 - column / columns : 1 - row / rows;
      const jitter = ((i * 7919) % 97) / 97;
      const t = clamp((moved - order * 0.85 - jitter * 0.15) / FLIGHT);
      if (t === 0) left++;
      if (t === 1) arrived++;
      const eased = ease(t);
      const arc = Math.sin(Math.PI * t) * (jitter - 0.65) * 70;
      screen.set(
        a.x + 2 + column + (b.x - a.x) * eased + (sideways ? 0 : arc),
        a.y + 2 + row + (b.y - a.y) * eased + (sideways ? arc : 0)
      );
    }

    const count = (
      name: string,
      value: number,
      place: { x: number; y: number }
    ) => {
      screen.fill(place.x, place.y - 11, width, 10, 0);
      screen.text(name, place.x, place.y - 9);
      const text = value.toLocaleString('en-US');
      screen.text(text, place.x + width - textWidth(text), place.y - 9);
      screen.frame(place.x, place.y, width, height);
    };
    count('Warehouse A', left, a);
    count('Warehouse B', arrived, b);
  },
};

const HAIR = ['.######.', '########', '#.####.#', '..####..', '##....##'];

const face = (screen: Screen, x: number, y: number, seed: number) => {
  // A fixed but scattered number below n for every seed.
  const roll = (n: number, salt: number) =>
    Math.floor(
      Math.abs(Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5) % n
    );
  screen.frame(x, y, 24, 31);
  screen.fill(x + 6, y + 6, 12, 12);
  screen.fill(x + 7, y + 7, 10, 10, 0);
  // Hair.
  const style = HAIR[roll(HAIR.length, 1)];
  [...style].forEach((pixel, i) => {
    if (pixel === '#') screen.fill(x + 4 + i * 2, y + 4, 2, 3 + roll(3, 2));
  });
  if (roll(3, 3) === 0) {
    screen.fill(x + 4, y + 6, 2, 11);
    screen.fill(x + 18, y + 6, 2, 11);
  }
  // Eyes, sometimes with glasses.
  screen.fill(x + 9, y + 11, 1, 2);
  screen.fill(x + 14, y + 11, 1, 2);
  if (roll(3, 4) === 0) {
    screen.frame(x + 7, y + 10, 5, 4);
    screen.frame(x + 12, y + 10, 5, 4);
  }
  // A mouth or a beard.
  const mouth = roll(4, 5);
  if (mouth === 0) screen.fill(x + 7, y + 14, 10, 4);
  screen.fill(x + 10, y + 15, mouth === 1 ? 2 : 4, 1, mouth === 0 ? 0 : 1);
  if (mouth === 2) screen.set(x + 13, y + 14);
  // Shoulders and a name nobody will read.
  screen.fill(x + 5, y + 19, 14, 3);
  screen.fill(x + 4, y + 25, 6 + roll(5, 6), 1);
  screen.fill(x + 4, y + 27, 9 + roll(7, 7), 1);
};

/** ZenBusiness: test users, made by the hundred. */
const accounts: Scene = {
  draw(screen, box, { progress }) {
    const columns = Math.floor((box.width + 3) / 27);
    const rows = Math.floor((box.height - 14 + 3) / 34);
    const left = box.x + (box.width - columns * 27 + 3) / 2;
    const total = columns * rows;
    const made = Math.max(
      1,
      Math.round(between(progress, 0.1, 0.8) ** 1.6 * total)
    );
    for (let i = 0; i < made; i++)
      face(
        screen,
        left + (i % columns) * 27,
        box.y + 13 + Math.floor(i / columns) * 34,
        i + 3
      );
    screen.text(`Test users: ${made}`, left, box.y + 1);
  },
};

const CALLS = [
  { name: 'Page', length: 3.2 },
  { name: 'Event', length: 1.6 },
  { name: 'Users', length: 0.9 },
  { name: 'Logo', length: 0.7 },
];
const SLOW = CALLS.reduce((sum, { length }) => sum + length, 0);
const FAST = CALLS[0].length + CALLS[1].length;
const HOLD = 2.6;

/** Cvent: the same page load twice, raced by two cats in real time. */
const race: Scene = {
  draw(screen, box, { time, still }) {
    const clock = still ? SLOW : time % (SLOW + HOLD);
    const lane = box.height / 2;
    const scale = box.width > 150 ? 2 : 1;

    [SLOW, FAST].forEach((total, index) => {
      const top = box.y + index * lane;
      const seconds = Math.min(clock, total);
      const finished = clock >= total;
      const digits = `${seconds.toFixed(1)}s`;
      screen.text(digits, box.x, top + 2, scale + 1);
      screen.text(
        index ? 'TOGETHER' : 'ONE BY ONE',
        box.x + box.width - textWidth(index ? 'TOGETHER' : 'ONE BY ONE'),
        top + 2
      );

      const track = box.width - 52;
      const floor = top + lane - 24;
      drawCat(
        screen,
        index ? 'black' : 'tabby',
        finished ? 'sit' : 'walk',
        box.x + 26 + (track * seconds) / total,
        floor,
        { scale: 2, frame: finished ? 0 : clock * 14 }
      );
      screen.fill(box.x, floor, box.width, 1);
      for (let y = 0; y < 34; y += 4)
        screen.fill(
          box.x + box.width - 3 + ((y >> 2) % 2) * 2,
          floor - 34 + y,
          2,
          4
        );

      // The network calls, to the same scale in both lanes.
      const unit = (box.width - 1) / SLOW;
      CALLS.forEach(({ length }, i) => {
        const start =
          index && i
            ? CALLS[0].length
            : CALLS.slice(0, i).reduce((sum, call) => sum + call.length, 0);
        const done = clamp((clock - start) / length) * length;
        screen.fill(box.x + start * unit, floor + 4 + i * 4, done * unit, 3);
      });
    });
  },
};

const PHRASES = {
  sleeps: 'Platz für sechs.',
  lake: 'Direkt am See.',
  sauna: 'Sauna im Garten.',
  smoking: 'Rauchen verboten.',
};
const LISTINGS: [string, (keyof typeof PHRASES)[]][] = [
  ['Lakeside cabin', ['sleeps', 'lake', 'smoking']],
  ['Forest house', ['sleeps', 'sauna', 'smoking']],
  ['Old boathouse', ['lake', 'sauna', 'smoking']],
];

/** Vrbo: a translation memory, which only pays for what it has not seen. */
const translations: Scene = {
  draw(screen, box, { progress }) {
    const total = LISTINGS.length * 4;
    const typed = between(progress, 0.08, 0.8) * total;
    const row = Math.min(13, Math.floor((box.height - 62) / total));
    const seen = new Set<string>();
    const width = Math.min(box.width, 190);
    const x = box.x + (box.width - width) / 2;
    let paid = 0;
    let free = 0;
    let line = 0;

    LISTINGS.forEach(([name, phrases]) => {
      if (typed >= line) {
        screen.text(name.toUpperCase(), x, box.y + line * row);
      }
      line++;
      phrases.forEach((phrase) => {
        const known = seen.has(phrase);
        seen.add(phrase);
        const written = clamp(typed - line);
        const y = box.y + line * row;
        line++;
        if (written === 0) return;
        // Known phrases appear at once, new ones are typed out.
        const text = PHRASES[phrase];
        screen.text(
          known ? text : text.slice(0, Math.ceil(written * text.length)),
          x + 6,
          y
        );
        if (known) free++;
        else if (written === 1) paid++;
        const tag = known ? 'FREE' : 'PAID';
        if (known || written === 1) {
          const left = x + width - textWidth(tag) - 4;
          screen.text(tag, left, y);
          if (known) screen.invert(left - 3, y - 2, textWidth(tag) + 6, 11);
        }
      });
    });
    const sum = `PAID ${paid}  FREE ${free}`;
    screen.text(sum, x, box.y + total * row + 5, width > 150 ? 2 : 1);
    ground(screen, box);
  },
  floor: bottom,
};

/** The palace, one pixel for every shade it does not have. */
const drawPalace = (
  screen: Screen,
  { palace, palaceHeight: height, shore }: HeroArt,
  seconds: number
) => {
  const width = screen.width;
  const top = screen.height - height;
  for (let y = 0; y < height; y++) {
    // Reflections sway more the closer they are to the viewer.
    const depth = Math.max(0, y - shore) / height;
    const sway =
      depth > 0
        ? Math.round(Math.sin(y * 0.55 + seconds * 1.7) * (0.6 + depth * 5))
        : 0;
    for (let x = 0; x < width; x++) {
      const from = clamp(x + sway, 0, width - 1);
      if (dither(x, y, palace[y * width + from])) screen.set(x, top + y);
    }
  }
};

export interface HeroArt {
  /** Rows that are not hidden by a phone's toolbar. */
  visible: number;
  /** The name as a bitmap as wide as the screen, and where it starts. */
  name: Uint8Array;
  nameTop: number;
  nameHeight: number;
  /** Darkness of the palace picture, from 0 to 1. */
  palace: Float32Array;
  palaceHeight: number;
  /** The row of the palace picture where the water starts. */
  shore: number;
}

/** The highest dark pixel of the name in each column, for a cat to walk on. */
export const skyline = (art: HeroArt, width: number) => {
  const tops = new Int16Array(width).fill(art.nameHeight);
  for (let x = 0; x < width; x++)
    for (let y = 0; y < art.nameHeight; y++)
      if (art.name[y * width + x]) {
        tops[x] = y;
        break;
      }
  // Paws are wider than a gap between letters.
  return tops.map((_, x) =>
    Math.min(...tops.subarray(Math.max(0, x - 9), x + 10))
  );
};

export const createHero = (art: HeroArt, width: number): Scene => {
  const tops = skyline(art, width);
  return {
    draw(screen, _box, { progress, time, still }) {
      drawPalace(screen, art, still ? 0 : time);
      // Plotted from left to right, like any other graph.
      const plotted = still ? width : ease(clamp(time / 1.3)) * width;
      for (let y = 0; y < art.nameHeight; y++)
        for (let x = 0; x < plotted; x++)
          if (art.name[y * width + x]) screen.set(x, art.nameTop + y);
      if (plotted < width) {
        for (let y = -6; y < art.nameHeight + 6; y++)
          if (y % 2) screen.set(plotted, art.nameTop + y);
      }
      if (art.palaceHeight > 24 && progress < 0.1 && (still || time > 2)) {
        const hint = 'SCROLL';
        const left = Math.round((width - textWidth(hint)) / 2) - 5;
        const y = art.visible - 17;
        screen.fill(left, y, textWidth(hint) + 10, 11);
        screen.text(hint, left + 5, y + 2, 1, 0);
      }
    },
    floor: (x) => art.nameTop + tops[clamp(Math.round(x), 0, width - 1)],
  };
};

const scenes = { tanso, returns, items, accounts, race, translations };

export type SceneName = keyof typeof scenes | 'hero';

export default scenes;
