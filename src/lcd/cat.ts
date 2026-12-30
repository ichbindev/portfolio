import type { Screen, Sprite } from './screen';

const BODY: Sprite = [
  '                   #    # ',
  ' ##                ##  ## ',
  '##                 ###### ',
  '##                ########',
  '##                ##.##.##',
  ' ##               ########',
  ' ###              ###..###',
  '  ####################### ',
  '   #####################  ',
  '   ####################   ',
  '   ####################   ',
  '   ###################    ',
  '    #################     ',
];

// Where the four paws are, relative to where the legs start.
const LEGS = [4, 8, 15, 19];
const STRIDES = [
  [-2, 2, -2, 2],
  [-1, 1, 1, -1],
  [2, -2, 2, -2],
  [1, -1, -1, 1],
];

const SITTING: Sprite = [
  '   #    #       ',
  '   ##  ##       ',
  '   ######       ',
  '  ########      ',
  '  ##.##.##      ',
  '  ########      ',
  '  ###..###      ',
  '   ######       ',
  '   #######      ',
  '  #########     ',
  '  ##########    ',
  '  ##########    ',
  '  ##########  ##',
  '  ##########   #',
  '  ########### ##',
  '  ############# ',
];

const SLEEPING: Sprite = [
  '   #   #    #######     ',
  '   ## ##  ###########   ',
  '   ###### ############  ',
  '  #####################  ',
  '  ######## #############',
  '  #..##..# #############',
  '  ######## #############',
  '   ######  #############',
  ' ###################### ',
  '  #################### ',
];

export const CAT_WIDTH = 26;
export const CAT_HEIGHT = 17;

/** Keeps the outline and swaps the fur inside for stripes, except on the head. */
const tabby = (
  sprite: Sprite,
  isHead: (x: number, y: number) => boolean
): Sprite => {
  const on = (x: number, y: number) => (sprite[y]?.[x] ?? ' ') !== ' ';
  return sprite.map((row, y) =>
    [...row]
      .map((pixel, x) => {
        if (pixel !== '#') return pixel === '.' ? '#' : pixel;
        const inside =
          on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1);
        const striped = !isHead(x, y) && (x + (y >> 1)) % 4 === 0;
        return inside && !striped ? '.' : '#';
      })
      .join('')
  );
};

const walking = (stride: number[] | null): Sprite => {
  const legs = Array.from({ length: 4 }, (_, row) => {
    const line = Array<string>(CAT_WIDTH).fill(' ');
    LEGS.forEach((leg, i) => {
      const x = leg + (stride ? Math.round((stride[i] * (row + 1)) / 4) : 0);
      line[x] = '#';
      line[x + 1] = '#';
    });
    return line.join('');
  });
  return [...BODY, ...legs];
};

const poses = {
  walk: STRIDES.map(walking),
  stand: [walking(null)],
  jump: [walking([-3, -3, 3, 3])],
  sit: [SITTING],
  sleep: [SLEEPING],
};

export type Pose = keyof typeof poses;
export type Fur = 'black' | 'tabby';

const sideways = (x: number, y: number) => x > 17 && y < 8;
const HEADS: Record<Pose, (x: number, y: number) => boolean> = {
  walk: sideways,
  stand: sideways,
  jump: sideways,
  sit: (_x, y) => y < 8,
  sleep: (x) => x < 11,
};

const cats: Record<Fur, Record<Pose, Sprite[]>> = {
  black: poses,
  tabby: Object.fromEntries(
    Object.entries(poses).map(([pose, frames]) => [
      pose,
      frames.map((sprite) => tabby(sprite, HEADS[pose as Pose])),
    ])
  ) as Record<Pose, Sprite[]>,
};

/** The first frame of a pose, for a cat outside the LCD. */
export const catSprite = (fur: Fur, pose: Pose) => cats[fur][pose][0];

/** Draws a cat with its feet on `y`, centred on `x`. */
export const drawCat = (
  screen: Screen,
  fur: Fur,
  pose: Pose,
  x: number,
  y: number,
  { scale = 1, frame = 0, flip = false } = {}
) => {
  const frames = cats[fur][pose];
  const sprite = frames[Math.floor(frame) % frames.length];
  const width = Math.max(...sprite.map((row) => row.length));
  screen.sprite(
    sprite,
    x - (width * scale) / 2,
    y - sprite.length * scale,
    scale,
    flip
  );
};

const GRAVITY = 420;

/** A cat that walks to wherever it is sent, and settles down when it is bored. */
export class Cat {
  x = 0;
  y = 0;
  private speed = 0;
  private flip = false;
  private stride = 0;
  private bored = 0;

  constructor(private readonly fur: Fur) {}

  /** Puts him somewhere without a leap, for when the scene changes. */
  place(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.speed = 0;
  }

  jump() {
    if (this.speed === 0) this.speed = -150;
    this.bored = 0;
  }

  /** `floor` is where the ground is, at any given x. */
  step(seconds: number, target: number, floor: (x: number) => number) {
    const distance = target - this.x;
    if (Math.abs(distance) > 4) {
      const pace = Math.abs(distance) > 70 ? 120 : 60;
      const moved = Math.min(Math.abs(distance), pace * seconds);
      this.x += Math.sign(distance) * moved;
      this.stride += moved / 5;
      this.flip = distance < 0;
      this.bored = 0;
    } else {
      this.bored += seconds;
    }

    const ground = floor(this.x);
    if (this.speed === 0 && Math.abs(ground - this.y) > 1.5)
      this.speed =
        ground < this.y ? -Math.min(190, 60 + (this.y - ground) * 6) : 1;
    if (this.speed !== 0) {
      this.speed += GRAVITY * seconds;
      this.y += this.speed * seconds;
      // Also catches a cat that ended up under the floor, as after a resize.
      if ((this.speed > 0 && this.y >= ground) || this.y > ground + 40) {
        this.y = ground;
        this.speed = 0;
      }
    } else {
      this.y = ground;
    }
  }

  draw(screen: Screen, scale = 1) {
    let pose: Pose = 'stand';
    if (this.speed !== 0) pose = 'jump';
    else if (this.bored === 0) pose = 'walk';
    else if (this.bored > 14) pose = 'sleep';
    else if (this.bored > 1.2) pose = 'sit';
    drawCat(screen, this.fur, pose, this.x, this.y, {
      scale,
      frame: this.stride,
      flip: this.flip,
    });
  }
}
