import { CHAR_WIDTH, glyph } from './font';
import type { Sprite } from './screen';

// The cats outside of the calculator, in the ink and the white of the posters.
const DARK = '#0a1e3e';
const LIGHT = '#ffffff';
const AROUND = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

/**
 * Paints a cat with its feet on `y`, centred on `x`, one canvas pixel per
 * sprite pixel. A thin white edge keeps it readable on every poster.
 */
export const paintCat = (
  context: CanvasRenderingContext2D,
  { sprite, flip = false }: { sprite: Sprite; flip?: boolean },
  x: number,
  y: number
) => {
  const width = Math.max(...sprite.map((row) => row.length));
  const left = Math.round(x - width / 2);
  const top = Math.round(y) - sprite.length;
  const each = (paint: (pixel: string, x: number, y: number) => void) =>
    sprite.forEach((row, j) =>
      [...row].forEach((pixel, i) => {
        if (pixel !== ' ')
          paint(pixel, left + (flip ? width - 1 - i : i), top + j);
      })
    );

  context.fillStyle = LIGHT;
  each((_, i, j) => {
    for (const [dx, dy] of AROUND)
      // Not below the paws, which would lift them off the floor.
      if (j + dy < y) context.fillRect(i + dx, j + dy, 1, 1);
  });
  each((pixel, i, j) => {
    context.fillStyle = pixel === '#' ? DARK : LIGHT;
    context.fillRect(i, j, 1, 1);
  });
};

/** Writes from the top left corner, in the calculator's own letters. */
export const paintText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string
) => {
  context.fillStyle = color;
  [...text].forEach((character, index) =>
    glyph(character).forEach((bits, i) => {
      for (let j = 0; j < 8; j++)
        if ((bits >> j) & 1)
          context.fillRect(
            Math.round(x) + index * CHAR_WIDTH + i,
            Math.round(y) + j,
            1,
            1
          );
    })
  );
};
