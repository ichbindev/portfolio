import { describe, it, expect } from 'vitest';
import { Cat } from '../lcd/cat';
import scenes, {
  createHero,
  ITEMS,
  PAID,
  planQueue,
  planWarehouses,
  setParagraph,
} from '../lcd/scenes';
import { Screen, type Box } from '../lcd/screen';

const count = (screen: Screen) =>
  screen.pixels.reduce((sum, pixel) => sum + pixel, 0);

const moment = { progress: 1, time: 0, visit: 0, still: true };

describe('scenes', () => {
  // Art areas in LCD pixels: desktop, a narrow phone, and a phone.
  const boxes: Box[] = [
    { x: 20, y: 90, width: 370, height: 150 },
    { x: 10, y: 8, width: 150, height: 330 },
    { x: 12, y: 8, width: 201, height: 260 },
  ];

  it.each(boxes)('has a pixel for each of the 20,000 items %#', (box) => {
    const { columns, rows, width, height, a, b } = planWarehouses(box);
    expect(columns * rows).toBeGreaterThanOrEqual(ITEMS);

    const screen = new Screen(420, 420);
    const inside = ({ x, y }: { x: number; y: number }) => {
      let sum = 0;
      for (let j = y + 2; j < y + height - 2; j++)
        for (let i = x + 2; i < x + width - 2; i++) sum += screen.get(i, j);
      return sum;
    };

    scenes.items.draw(screen, box, { ...moment, progress: 0 });
    expect(inside(a)).toBe(ITEMS);
    expect(inside(b)).toBe(0);

    screen.clear();
    scenes.items.draw(screen, box, moment);
    expect(inside(a)).toBe(0);
    expect(inside(b)).toBe(ITEMS);
  });

  it.each(Object.entries(scenes))('%s changes or moves', (_name, scene) => {
    const box = { x: 5, y: 5, width: 190, height: 200 };
    const at = (progress: number, time: number) => {
      const screen = new Screen(200, 210);
      scene.draw(screen, box, { progress, time, visit: time, still: false });
      expect(count(screen)).toBeGreaterThan(50);
      return screen.pixels.join('');
    };
    expect(at(0, 0)).not.toBe(at(0.9, 4.7));
  });

  it('breaks the paragraph into lines without losing anything', () => {
    const { letters, rows } = setParagraph(26, 1);
    expect(rows).toBeGreaterThan(4);
    expect(Math.max(...letters.map(({ column }) => column))).toBeLessThan(28);
    expect(letters.map(({ letter }) => letter).join('')).toContain(
      'boathouse. There is a sauna in the garden. Please'
    );
    const added = letters.filter(({ isNew }) => isNew);
    expect(added).toHaveLength('There is a sauna in the garden.'.length);
    expect(setParagraph(26, 0).letters.some(({ isNew }) => isNew)).toBe(false);
  });

  it('puts the language pairs in demand first, and keeps every block', () => {
    const queue = planQueue(60);
    const places = queue.map(({ place }) => place);
    expect([...places].sort((a, b) => a - b)).toEqual([...places.keys()]);
    const split = [...queue].sort((a, b) => a.place - b.place);
    const firstRare = split.findIndex(({ isFrequent }) => !isFrequent);
    expect(firstRare).toBeGreaterThan(0);
    expect(split.slice(firstRare).some(({ isFrequent }) => isFrequent)).toBe(
      false
    );
    // Before that they really are mixed up.
    expect(places).not.toEqual([...places.keys()]);
  });

  it('shows 27% more people checking out', () => {
    expect(PAID.after / PAID.before).toBeCloseTo(1.27);
  });

  it('plots the name from left to right', () => {
    const width = 40;
    const hero = createHero(
      {
        name: new Uint8Array(width * 10).fill(1),
        nameTop: 5,
        nameHeight: 10,
        palace: new Float32Array(width * 10),
        palaceHeight: 10,
        shore: 5,
      },
      width
    );
    const drawn = (time: number) => {
      const screen = new Screen(width, 60);
      hero.draw(screen, boxes[0], {
        ...moment,
        progress: 0.5,
        time,
        still: false,
      });
      return screen;
    };
    expect(drawn(0.6).get(2, 8)).toBe(1);
    expect(drawn(0.6).get(38, 8)).toBe(0);
    expect(drawn(1.5).get(38, 8)).toBe(1);
  });
});

describe('Cat', () => {
  it('walks to where it is sent and climbs what is in the way', () => {
    const cat = new Cat('black');
    cat.place(0, 100);
    const floor = (x: number) => (x > 50 ? 80 : 100);
    for (let i = 0; i < 300; i++) cat.step(1 / 60, 90, floor);
    expect(Math.abs(cat.x - 90)).toBeLessThanOrEqual(4);
    expect(cat.y).toBe(80);
  });
});
