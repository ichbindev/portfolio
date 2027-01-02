import { describe, it, expect } from 'vitest';
import { Cat, catSprite } from '../lcd/cat';
import { revealed, smooth } from '../lcd/hero';
import { floorOver } from '../lcd/walk';

describe('Cat', () => {
  it('walks to where he is sent and climbs what is in the way', () => {
    const cat = new Cat('tabby');
    cat.place(0, 100);
    const floor = floorOver([{ from: 56, to: 120, top: 80 }], 100);
    for (let i = 0; i < 300; i++) cat.step(1 / 60, 90, floor);
    expect(Math.abs(cat.x - 90)).toBeLessThanOrEqual(4);
    expect(cat.y).toBe(80);
  });

  it('sits down once he is there, and then falls asleep', () => {
    const cat = new Cat('tabby');
    cat.place(50, 100);
    const wait = (seconds: number) => {
      for (let i = 0; i < seconds * 60; i++) cat.step(1 / 60, 50, () => 100);
      return cat.look().sprite;
    };
    expect(wait(2)).toBe(catSprite('tabby', 'sit'));
    expect(wait(15)).toBe(catSprite('tabby', 'sleep'));
    cat.jump();
    expect(cat.look().sprite).toBe(catSprite('tabby', 'jump'));
  });
});

describe('floorOver', () => {
  const floor = floorOver(
    [
      { from: 0, to: 40, top: 70 },
      { from: 44, to: 90, top: 60 },
    ],
    96
  );

  it('has no holes between two tabs, and ends after the last', () => {
    expect(floor(20)).toBe(70);
    expect(floor(42)).toBe(60);
    expect(floor(120)).toBe(96);
  });
});

describe('the intro', () => {
  it('starts as a calculator and ends as a poster, in every column', () => {
    for (const x of [0, 50, 100]) {
      expect(revealed(1.4, x, 100)).toBe(0);
      expect(revealed(2.7, x, 100)).toBe(1);
    }
    expect(revealed(2, 0, 100)).toBeGreaterThan(revealed(2, 100, 100));
  });

  it('gives the cats a floor without gaps between letters', () => {
    const tops = new Int16Array(40).fill(99);
    tops[10] = 5;
    tops[20] = 5;
    expect([...smooth(tops).subarray(10, 21)]).toEqual(Array(11).fill(5));
    expect(smooth(tops)[35]).toBe(99);
  });
});
