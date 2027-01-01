import { CHAR_WIDTH, glyph } from './font';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A picture made of rows, where `#` is on, `.` is off and a space is neither. */
export type Sprite = readonly string[];

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
];

/** Whether a pixel is on when `amount` (0 to 1) of an area should be. */
export const dither = (x: number, y: number, amount: number) =>
  amount * 64 > BAYER[(y & 7) * 8 + (x & 7)] + 0.5;

/** One bit per pixel, like the real thing. Coordinates may be off screen. */
export class Screen {
  readonly pixels: Uint8Array;

  constructor(
    readonly width: number,
    readonly height: number
  ) {
    this.pixels = new Uint8Array(width * height);
  }

  clear() {
    this.pixels.fill(0);
  }

  set(x: number, y: number, on: 0 | 1 = 1) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.width && y < this.height)
      this.pixels[y * this.width + x] = on;
  }

  get(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height
      ? this.pixels[y * this.width + x]
      : 0;
  }

  fill(x: number, y: number, width: number, height: number, on: 0 | 1 = 1) {
    x = Math.round(x);
    y = Math.round(y);
    for (let j = 0; j < Math.round(height); j++)
      for (let i = 0; i < Math.round(width); i++) this.set(x + i, y + j, on);
  }

  frame(x: number, y: number, width: number, height: number, thickness = 1) {
    this.fill(x, y, width, thickness);
    this.fill(x, y + height - thickness, width, thickness);
    this.fill(x, y, thickness, height);
    this.fill(x + width - thickness, y, thickness, height);
  }

  invert(x: number, y: number, width: number, height: number) {
    for (let j = Math.round(y); j < Math.round(y + height); j++)
      for (let i = Math.round(x); i < Math.round(x + width); i++)
        this.set(i, j, this.get(i, j) ? 0 : 1);
  }

  line(x0: number, y0: number, x1: number, y1: number) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++)
      this.set(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps);
  }

  sprite(sprite: Sprite, x: number, y: number, scale = 1, flip = false) {
    x = Math.round(x);
    y = Math.round(y);
    sprite.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const pixel = row[flip ? row.length - 1 - i : i];
        if (pixel === ' ') continue;
        this.fill(
          x + i * scale,
          y + j * scale,
          scale,
          scale,
          pixel === '#' ? 1 : 0
        );
      }
    });
  }

  /** Writes from the top left corner. Returns the width it took. */
  text(text: string, x: number, y: number, scale = 1, on: 0 | 1 = 1) {
    x = Math.round(x);
    y = Math.round(y);
    [...text].forEach((character, index) => {
      glyph(character).forEach((bits, i) => {
        for (let j = 0; j < 8; j++)
          if ((bits >> j) & 1)
            this.fill(
              x + (index * CHAR_WIDTH + i) * scale,
              y + j * scale,
              scale,
              scale,
              on
            );
      });
    });
    return textWidth(text, scale);
  }
}

export const textWidth = (text: string, scale = 1) =>
  ([...text].length * CHAR_WIDTH - 1) * scale;

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

/** How far `value` is between two points, from 0 to 1. */
export const between = (value: number, from: number, to: number) =>
  clamp((value - from) / (to - from));

export const ease = (t: number) => t * t * (3 - 2 * t);
