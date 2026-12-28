import { drawCat } from '../lcd/cat';
import { dither, textWidth, type Screen } from '../lcd/screen';

interface Popup {
  x: number;
  width: number;
  height: number;
}

export interface Game {
  /** Height of the paws above the floor. */
  y: number;
  speed: number;
  distance: number;
  popups: Popup[];
  score: number;
  over: boolean;
}

const FLOOR = 58;
const CAT_X = 16;
const GRAVITY = 230;
const JUMP = 108;

export const newGame = (): Game => ({
  y: 0,
  speed: 0,
  distance: 0,
  popups: [{ x: 130, width: 12, height: 10 }],
  score: 0,
  over: false,
});

export const jump = (game: Game): Game =>
  game.y === 0 && !game.over ? { ...game, speed: JUMP } : game;

/** Moves everything along. `random` is a number from 0 to 1. */
export const advance = (game: Game, seconds: number, random: number): Game => {
  if (game.over) return game;
  const pace = 58 + Math.min(42, game.score * 1.5);
  const speed =
    game.speed - (game.y > 0 || game.speed > 0 ? GRAVITY : 0) * seconds;
  const y = Math.max(0, game.y + speed * seconds);
  let score = game.score;

  const popups = game.popups
    .map((popup) => ({ ...popup, x: popup.x - pace * seconds }))
    .filter((popup) => {
      const gone = popup.x + popup.width < 0;
      if (gone) score++;
      return !gone;
    });
  const last = popups.at(-1);
  if (!last || last.x < 90) {
    // Always leaves time to land and jump again.
    const end = last ? last.x + last.width : 96;
    popups.push({
      x: Math.max(98, end + pace * (1.25 + random * 0.9)),
      width: 8 + Math.round(random * 6),
      height: 7 + Math.round(((random * 10) % 1) * 5),
    });
  }

  // The cat's body, a little smaller than it looks.
  const over = popups.some(
    ({ x, width, height }) =>
      x < CAT_X + 9 && x + width > CAT_X - 8 && y < height - 2
  );
  return {
    y,
    speed: y === 0 && speed < 0 ? 0 : speed,
    distance: game.distance + pace * seconds,
    popups,
    score,
    over,
  };
};

export const drawGame = (screen: Screen, game: Game) => {
  screen.fill(0, FLOOR, 96, 1);
  for (let x = 0; x < 96; x++)
    for (let y = FLOOR + 1; y < 64; y++)
      if (dither(x + Math.floor(game.distance), y, 0.2)) screen.set(x, y);
  for (const { x, width, height } of game.popups) {
    const top = FLOOR - height;
    screen.fill(x, top, width, height, 0);
    screen.frame(x, top, width, height);
    screen.fill(x, top, width, 3);
    screen.set(x + width - 2, top + 1, 0);
  }
  drawCat(
    screen,
    'black',
    game.y > 0 ? 'jump' : 'walk',
    CAT_X,
    FLOOR - game.y,
    {
      frame: game.distance / 5,
    }
  );
  const score = String(game.score);
  screen.text(score, 95 - textWidth(score), 1);
  if (game.over) {
    screen.fill(14, 14, 68, 23, 0);
    screen.frame(14, 14, 68, 23);
    screen.text('GAME OVER', 21, 17);
    screen.text('ENTER:NEW', 21, 27);
  }
};
