import {
  between,
  clamp,
  dither,
  ease,
  textWidth,
  type Box,
  type Screen,
  type Sprite,
} from './screen';
import { drawCat } from './cat';
import { CHAR_WIDTH } from './font';

export interface Moment {
  /** How far the scene has played, from 0 to 1. */
  progress: number;
  /** Seconds since the scene came on. */
  time: number;
  /** Seconds since the visitor opened the page. */
  visit: number;
  /** Nothing may move by itself: show the scene as it ends up. */
  still: boolean;
}

export interface Scene {
  draw(screen: Screen, box: Box, moment: Moment): void;
  /** How many seconds it takes to play. Without this there is nothing to play. */
  seconds?: number;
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

/** How many business units each region has. The first region is the visitor's. */
const REGIONS = [
  { name: 'Europe', units: 3 },
  { name: 'Americas', units: 2 },
  { name: 'Asia', units: 3 },
];
const UNITS = REGIONS.reduce((sum, { units }) => sum + units, 0);

const FACTORY: Sprite = [
  '..........###...',
  '..........###...',
  '..........###...',
  '#...#...#.###...',
  '##..##..#####...',
  '###.###.#####...',
  '################',
  '################',
  '##..##..##..####',
  '##..##..##..####',
  '################',
  '################',
];

const PADLOCK: Sprite = [
  '   ####   ',
  '  ##  ##  ',
  '  ##  ##  ',
  '##########',
  '##########',
  '####..####',
  '####..####',
  '##########',
  '##########',
];

/** Tanso: every unit starts out open, then all but one region lock. */
const tanso: Scene = {
  seconds: 2.4,
  draw(screen, box, { progress }) {
    const gap = 5;
    const width = Math.floor((box.width - gap * 2) / 3);
    const top = box.y + 14;
    // Leaves room below for Jackson.
    const row = Math.min(38, Math.floor((box.height - 14 - 13 - 36) / 3));
    const scale = width >= 60 && row >= 32 ? 2 : 1;
    const others = UNITS - REGIONS[0].units;
    const locked = Math.floor(between(progress, 0.1, 0.9) * others);
    let before = 0;

    REGIONS.forEach(({ name, units }, region) => {
      const x = box.x + region * (width + gap);
      screen.frame(x, top, width, 13 + row * 3);
      screen.fill(x, top, width, 11);
      screen.text(name, x + 3, top + 2, 1, 0);
      for (let i = 0; i < units; i++) {
        const sprite = region > 0 && before++ < locked ? PADLOCK : FACTORY;
        screen.sprite(
          sprite,
          x + (width - sprite[0].length * scale) / 2,
          top + 12 + row * i + (row - sprite.length * scale) / 2,
          scale
        );
      }
    });
    screen.text(`Open: ${UNITS - locked} of ${UNITS}`, box.x, box.y + 2);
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
  seconds: 2.4,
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
      const t = ease(between(progress, i * 0.1, 0.34 + i * 0.1));
      if (t === 1) return;
      const x = start + (i % 2 ? spreadX * 2 - i * 2 : i * 4);
      const y = box.y + i * spreadY;
      const left = x + (formX - x) * t;
      const top = y + (formY - y) * t;
      dialog(screen, `${i + 1}/5 ${label}`, left, top, width, height);
      screen.text(value, left + 5, top + 17);
      button(screen, 'NEXT', left + width - 4, top + height - 14);
    });

    const done = between(progress, 0.42, 0.95) * STEPS.length;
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
  seconds: 3.2,
  draw(screen, box, { progress }) {
    const { columns, rows, width, height, a, b } = planWarehouses(box);
    const sideways = b.x !== a.x;
    const moved = progress * (1 + FLIGHT);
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
  seconds: 3,
  draw(screen, box, { progress }) {
    const columns = Math.floor((box.width + 3) / 27);
    const rows = Math.floor((box.height - 14 + 3) / 34);
    const left = box.x + (box.width - columns * 27 + 3) / 2;
    const total = columns * rows;
    const made = Math.max(1, Math.round(progress ** 1.6 * total));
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

/** Cvent: the same page load twice, raced by two cats in real time. */
const race: Scene = {
  seconds: SLOW,
  draw(screen, box, { progress }) {
    const clock = progress * SLOW;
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
        finished ? 'sit' : clock ? 'walk' : 'stand',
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

/** A listing, and the sentence that its owner adds in the middle. */
const PARAGRAPH = [
  { text: 'This cabin sleeps six and is right on the lake.' },
  { text: 'Two canoes are in the boathouse.' },
  { text: 'There is a sauna in the garden.', isNew: true },
  { text: 'Please do not smoke inside.' },
];
const ROW = 10;

interface Letter {
  letter: string;
  isNew: boolean;
  column: number;
  row: number;
}

/** Breaks the paragraph into lines, with `typed` (0 to 1) of the new sentence. */
export const setParagraph = (columns: number, typed: number) => {
  const letters: Letter[] = [];
  let column = 0;
  let row = 0;
  for (const { text, isNew = false } of PARAGRAPH) {
    const visible = isNew
      ? text.slice(0, Math.ceil(typed * text.length))
      : text;
    if (!visible) continue;
    if (letters.length)
      letters.push({ letter: ' ', isNew: false, column: column++, row });
    visible.split(' ').forEach((word, i) => {
      if (i) letters.push({ letter: ' ', isNew, column: column++, row });
      if (column + word.length > columns) {
        column = 0;
        row++;
      }
      for (const letter of word)
        letters.push({ letter, isNew, column: column++, row });
    });
  }
  return { letters, rows: row + 1 };
};

/** Vrbo: only new sentences are sent to translation, and paid for. */
const translations: Scene = {
  seconds: 6,
  draw(screen, box, { progress }) {
    const head = 15;
    const gap = 12;
    const tall = (width: number) =>
      head + setParagraph(Math.floor(width / CHAR_WIDTH), 1).rows * ROW;
    // Below each other, or next to each other where that is too tall.
    const full = Math.min(box.width, 264);
    const isStacked = 2 * tall(full) + gap <= box.height - 30;
    const width = isStacked ? full : Math.floor((box.width - gap) / 2);
    const left = isStacked ? box.x + (box.width - width) / 2 : box.x;
    const { letters } = setParagraph(
      Math.floor(width / CHAR_WIDTH),
      between(progress, 0, 0.3)
    );
    const sent = Math.round(between(progress, 0.38, 0.95) * letters.length);

    ['BEFORE', 'AFTER'].forEach((label, i) => {
      const x = left + (isStacked ? 0 : i * (width + gap));
      const y = box.y + (isStacked ? i * (tall(width) + gap) : 0);
      let paid = 0;
      for (const { letter, isNew, column, row } of letters) {
        const isPaid = paid < sent && (i === 0 || isNew);
        if (isPaid) paid++;
        const at = x + column * CHAR_WIDTH;
        const top = y + head + row * ROW;
        // A space at the end of a line may stick out.
        if (letter === ' ' && at + CHAR_WIDTH > x + width) continue;
        if (isPaid) screen.fill(at - 1, top - 1, CHAR_WIDTH, ROW);
        screen.text(letter, at, top, 1, isPaid ? 0 : 1);
      }
      const total = `${paid} characters`;
      const short = textWidth(label) + textWidth(total) + 8 > width;
      screen.text(label, x, y);
      const count = short ? `${paid} chars` : total;
      screen.text(count, x + width - textWidth(count), y);
      screen.fill(x, y + 10, width, 1);
    });
    ground(screen, box);
  },
  floor: bottom,
};

const LABEL = [
  ['Condition', 'Like new'],
  ['Batch', 'B-0417'],
  ['Part', 'RJ-2231'],
];
const DAYS = { before: 8, after: 2 };
const BARS = '# # ###  # ## #  ### # #  ## # ### ##  # # ## ###  #';

/** Trove: a label with what the client's warehouse already worked with. */
const label: Scene = {
  seconds: 3.2,
  draw(screen, box, { progress }) {
    const width = Math.min(146, box.width - 10);
    const height = 92;
    const day = 15;
    const daysWidth = DAYS.before * day - 3;
    const beside = box.width >= width + daysWidth + 26;
    const daysX = beside
      ? box.x + 4
      : box.x + Math.round((box.width - daysWidth) / 2);
    const x = beside
      ? box.x + box.width - width - 9
      : box.x + Math.round((box.width - width) / 2);
    const slot = box.y + (beside ? 13 : 46);

    // It comes out of the printer, so whatever is still inside gets wiped.
    const out = Math.round(ease(between(progress, 0, 0.5)) * (height + 5));
    if (out > 0) {
      const top = slot + out - height;
      screen.frame(x, top, width, height);
      screen.text('Rain jacket', x + 7, top + 8, width > 140 ? 2 : 1);
      LABEL.forEach(([name, value], i) => {
        const y = top + 29 + i * 11;
        screen.text(name, x + 7, y);
        screen.text(value, x + width - 7 - textWidth(value), y);
      });
      for (let i = 0; i < width - 14; i++)
        if (BARS[i % BARS.length] === '#')
          screen.fill(x + 7 + i, top + 65, 1, 20);
      const beam = between(progress, 0.52, 0.72);
      if (beam > 0 && beam < 1)
        screen.invert(x + 7 + beam * (width - 18), top + 61, 4, 28);
      screen.fill(x, slot - height, width, height, 0);
    }
    screen.fill(x - 8, slot - 13, width + 16, 13);
    screen.text('LABEL PRINTER', x, slot - 10, 1, 0);

    const saved = Math.floor(
      between(progress, 0.7, 0.95) * (DAYS.before - DAYS.after)
    );
    const days = DAYS.before - saved;
    screen.text(`Integration: ${days} days`, daysX, box.y + 3);
    for (let i = 0; i < DAYS.before; i++) {
      const left = daysX + i * day;
      const top = box.y + 14;
      if (i < days) {
        screen.fill(left, top, 12, 14);
        screen.text(`${i + 1}`, left + 4, top + 4, 1, 0);
      } else {
        screen.line(left + 3, top + 4, left + 8, top + 9);
        screen.line(left + 8, top + 4, left + 3, top + 9);
      }
    }
    ground(screen, box);
  },
  floor: bottom,
};

const SHOPPER: Sprite = [
  '  ####  ',
  '  ####  ',
  '  ####  ',
  '  ####  ',
  '        ',
  ' ###### ',
  '########',
  '########',
  '########',
  '# #### #',
  '# #### #',
  '  ####  ',
  '  #  #  ',
  '  #  #  ',
  '  #  #  ',
  ' ##  ## ',
];
/** The same person, but only the outline. */
const hollow = SHOPPER.map((row, y) =>
  [...row]
    .map((pixel, x) => {
      const on = (i: number, j: number) => SHOPPER[j]?.[i] === '#';
      const inside =
        on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1);
      return pixel === '#' && inside ? '.' : pixel;
    })
    .join('')
);
const SHOPPERS = 100;
/** Out of a hundred on a phone. The result is 27% more, so a little over 25. */
export const PAID = { before: 20, after: 25.4 };

/** ZenBusiness: a hundred people on their phones, and how many check out. */
const checkout: Scene = {
  seconds: 3,
  draw(screen, box, { progress }) {
    const head = 16;
    // Leaves room below for Jackson.
    const room = box.height - head - 36;
    const plan = (columns: number) => {
      const width = Math.min(34, Math.floor(box.width / columns));
      // At least as tall as a shopper, even if Jackson then gets in the way.
      const height = clamp(Math.floor(room / (SHOPPERS / columns)), 17, 42);
      const scale = Math.max(
        1,
        Math.min(Math.floor(width / 9), Math.floor(height / 17))
      );
      return { columns, width, height, scale };
    };
    const [wide, tall] = [plan(20), plan(10)];
    const { columns, width, height, scale } =
      box.width >= 180 && wide.scale >= tall.scale ? wide : tall;
    const left = box.x + (box.width - columns * width) / 2;
    const paid =
      PAID.before + between(progress, 0.1, 0.9) * (PAID.after - PAID.before);

    for (let i = 0; i < SHOPPERS; i++) {
      const share = clamp(paid - i);
      // They hop as they turn from one into the other.
      const isTurning = share > 0 && share < 1 && progress < 0.9;
      const hop = isTurning ? Math.sin(Math.PI * share) * 7 : 0;
      const x = left + (i % columns) * width + (width - 8 * scale) / 2;
      const y = box.y + head + Math.floor(i / columns) * height - hop;
      screen.sprite(hollow, x, y, scale);
      const empty = Math.round((1 - share) * SHOPPER.length);
      screen.sprite(SHOPPER.slice(empty), x, y + empty * scale, scale);
    }
    screen.text(
      `Checked out: ${Math.floor(paid)} of ${SHOPPERS}`,
      left,
      box.y + 2
    );
    const more = `+${Math.round((paid / PAID.before - 1) * 100)}%`;
    if (progress > 0)
      screen.text(more, left + columns * width - textWidth(more), box.y + 2);
    ground(screen, box);
  },
  floor: bottom,
};

/** What one block in the queue asks for. The first three were in demand. */
const PAIRS = ['FR>EN', 'FR>ES', 'FR>DE', 'RU>PT', 'ES>SV'];
const MONTHS = { expected: 24, needed: 6 };

/** The queue as it came in, and where each block goes once it is split. */
export const planQueue = (total: number) => {
  const queue = Array.from({ length: total }, (_, i) => {
    const pair = ((i * 7919 + 3) % 101) % PAIRS.length;
    return { pair: PAIRS[pair], isFrequent: pair < 3 };
  });
  const frequent = queue.filter(({ isFrequent }) => isFrequent).length;
  let first = 0;
  let last = frequent;
  return queue.map((block) => ({
    ...block,
    place: block.isFrequent ? first++ : last++,
  }));
};

/** Vrbo: one queue, split by language pair, so that it drains. */
const backlog: Scene = {
  seconds: 5,
  draw(screen, box, { progress }) {
    const blockWidth = 38;
    const blockHeight = 14;
    const head = 30;
    const columns = Math.max(1, Math.floor((box.width + 3) / blockWidth));
    // Leaves room below for Jackson.
    const rows = Math.max(
      2,
      Math.min(12, Math.floor((box.height - head - 38) / blockHeight))
    );
    const width = columns * blockWidth - 3;
    const left = box.x + Math.floor((box.width - width) / 2);
    const top = box.y + head;
    const total = columns * rows;
    const drained = between(progress, 0.4, 0.95);
    const done = Math.floor(drained * total);
    const at = (place: number) => ({
      x: left + (place % columns) * blockWidth,
      y: top + Math.floor(place / columns) * blockHeight,
    });

    planQueue(total).forEach(({ pair, isFrequent, place }, i) => {
      const from = at(i);
      const to = at(place);
      if (place < done) {
        screen.fill(to.x + 16, to.y + 5, 2, 2);
        return;
      }
      const t = ease(between(progress, 0.02 + (i / total) * 0.1, 0.3));
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t;
      screen.fill(x, y, blockWidth - 3, blockHeight - 3, isFrequent ? 1 : 0);
      if (!isFrequent) screen.frame(x, y, blockWidth - 3, blockHeight - 3);
      screen.text(pair, x + 3, y + 2, 1, isFrequent ? 0 : 1);
    });

    if (drained === 1) {
      const message = 'All done';
      const scale = width > 190 ? 3 : 2;
      const wide = textWidth(message, scale);
      const x = left + (width - wide) / 2;
      const y = top + (rows * blockHeight - 7 * scale) / 2;
      screen.fill(x - 6, y - 6, wide + 12, 7 * scale + 12, 0);
      screen.text(message, x, y, scale);
    }

    const month = drained * MONTHS.needed;
    screen.text(`Month ${Math.ceil(month)}`, left, box.y + 2);
    const plan = `${MONTHS.expected} expected`;
    screen.text(plan, left + width - textWidth(plan), box.y + 2);
    screen.frame(left, box.y + 13, width, 9);
    screen.fill(left, box.y + 13, (width * month) / MONTHS.expected, 9);
    for (let i = 1; i < MONTHS.expected; i++)
      screen.fill(
        left + (width * i) / MONTHS.expected,
        box.y + 14,
        1,
        7,
        i < month ? 0 : 1
      );
    ground(screen, box);
  },
  floor: bottom,
};

const PAGE: Sprite = [
  '######  ',
  '#....## ',
  '#.##..##',
  '#......#',
  '#.####.#',
  '#......#',
  '#.####.#',
  '#......#',
  '########',
];
const PICTURE: Sprite = [
  '#############',
  '#...........#',
  '#..##.......#',
  '#..##...#...#',
  '#......###..#',
  '#..#..#####.#',
  '#.#########.#',
  '#...........#',
  '#############',
];
const DAY = 86_400;
const PIPELINES = [
  { name: 'Content events', perDay: 250_000, sprite: PAGE },
  { name: 'Images', perDay: 150_000, sprite: PICTURE },
];
/** How fast the belts go, in LCD pixels a second and per step. */
const BELT = { speed: 30, step: 5 };

/** Vrbo: what the pipelines would have handled during this visit. */
const pipelines: Scene = {
  draw(screen, box, { visit }) {
    // Leaves room below for Jackson.
    const lane = Math.min(96, (box.height - 38) / PIPELINES.length);
    const scale = lane >= 58 ? 3 : 2;
    // In steps, because anything that glides is a blur on this screen.
    const moved = Math.round((visit * BELT.speed) / BELT.step) * BELT.step;
    PIPELINES.forEach(({ name, perDay, sprite }, index) => {
      const top = box.y + index * lane + 2;
      const rate = perDay / DAY;
      const handled = Math.floor(visit * rate);
      const end = box.x + box.width - 16;
      const belt = top + 7 * scale + 24;
      screen.text(handled.toLocaleString('en-US'), box.x, top, scale);
      screen.text(name, box.x + box.width - textWidth(name), top);

      // Each one counts at the moment it reaches the end of the belt.
      const width = sprite[0].length;
      for (let i = handled + 1; ; i++) {
        const x = end - (i / rate) * BELT.speed + moved;
        if (x + width < box.x) break;
        screen.sprite(sprite, x, belt - sprite.length);
      }
      screen.fill(box.x - width, belt - 12, width, 12, 0);
      screen.fill(box.x, belt, box.width, 1);
      for (let i = 0; i < box.width - 4; i += 8)
        screen.fill(box.x + ((i + moved) % (box.width - 4)), belt + 2, 4, 1);
      screen.fill(end, belt - 17, 16, 17);
      screen.fill(end + 5, belt - 12, 6, 2, 0);
    });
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
    draw(screen, _box, { time, still }) {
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
    },
    floor: (x) => art.nameTop + tops[clamp(Math.round(x), 0, width - 1)],
  };
};

const scenes = {
  tanso,
  returns,
  items,
  label,
  accounts,
  checkout,
  race,
  translations,
  backlog,
  pipelines,
};

export type SceneName = keyof typeof scenes | 'hero';

export default scenes;
