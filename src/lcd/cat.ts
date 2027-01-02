import type { Screen, Sprite } from './screen';

/** What a coat looks like: `#` is ink, `.` is light fur. */
interface Coat {
  /** Walking to the right, without the legs. */
  body: Sprite;
  /** One leg, from the top. */
  leg: Sprite;
  sit: Sprite;
  sleep: Sprite;
}

/** Dark, with thin light stripes: Johnny and Cas. */
const TABBY: Coat = {
  body: [
    '                   #    # ',
    ' ##                ##  ## ',
    '##                 ###### ',
    '##                ########',
    '##                ##.##.##',
    ' ##               ########',
    ' ###              ###..###',
    '  ####################### ',
    '   ###.##.##.##.########  ',
    '   ###.##.##.##.#######   ',
    '   ####.##.##.#########   ',
    '   ###################    ',
    '    #################     ',
  ],
  leg: ['##', '##', '##', '##'],
  sit: [
    '   #    #       ',
    '   ##  ##       ',
    '   ######       ',
    '  ########      ',
    '  ##.##.##      ',
    '  ########      ',
    '  ###..###      ',
    '   ######       ',
    '   #######      ',
    '  ######..#     ',
    '  ##########    ',
    '  #####...##    ',
    '  ##########  ##',
    '  #####...##   #',
    '  ########### ##',
    '  ############# ',
  ],
  sleep: [
    '   #   #    #######     ',
    '   ## ##  ###########   ',
    '   ###### ###.##.##.##  ',
    '  ###########.##.##.### ',
    '  ######## ##.##.##.####',
    '  #..##..# ###.##.##.###',
    '  ######## ###.##.##.###',
    '   ######  #############',
    ' ###################### ',
    '  #################### ',
  ],
};

/** Striped on top, with a white face, bib, belly and socks: Jackson. */
const TUXEDO: Coat = {
  body: [
    '                   #    # ',
    ' ##                ##  ## ',
    '##                 ###### ',
    '##                ###..###',
    '##                #.#..#.#',
    ' ##               #..##..#',
    ' ###              ##....##',
    '  ####################### ',
    '   ###.##.##.##.##....##  ',
    '   ###.##.##.##.#.....#   ',
    '   ###.........#......#   ',
    '   #.................#    ',
    '    #################     ',
  ],
  leg: ['###', '#.#', '#.#', '###'],
  sit: [
    '   #    #       ',
    '   ##  ##       ',
    '   ######       ',
    '  ###..###      ',
    '  #.#..#.#      ',
    '  #..##..#      ',
    '  ##....##      ',
    '   ######       ',
    '   #....##      ',
    '  #......##     ',
    '  #......###    ',
    '  #......#.#    ',
    '  ##....####  ##',
    '  #..##..#.#   #',
    '  #..##..#### ##',
    '  ############# ',
  ],
  sleep: [
    '   #   #    #######     ',
    '   ## ##  ###########   ',
    '   ###### ###.##.##.##  ',
    '  ###..######.##.##.### ',
    '  ##....## ##.##.##.####',
    '  ###..### ###.##.##.###',
    '  #..##..# ###.##.##.###',
    '   #....#  #############',
    ' ##......############## ',
    '  #################### ',
  ],
};

// Where the four paws are, relative to where the legs start.
const LEGS = [4, 8, 15, 19];
const STRIDES = [
  [-2, 2, -2, 2],
  [-1, 1, 1, -1],
  [2, -2, 2, -2],
  [1, -1, -1, 1],
];

export const CAT_WIDTH = 26;

const walking = ({ body, leg }: Coat, stride?: number[]): Sprite => {
  const legs = leg.map((pixels, row) => {
    const line = Array<string>(CAT_WIDTH).fill(' ');
    LEGS.forEach((left, i) => {
      const x = left + (stride ? Math.round((stride[i] * (row + 1)) / 4) : 0);
      line.splice(x, pixels.length, ...pixels);
    });
    return line.join('');
  });
  return [...body, ...legs];
};

const poses = (coat: Coat) => ({
  walk: STRIDES.map((stride) => walking(coat, stride)),
  stand: [walking(coat)],
  jump: [walking(coat, [-3, -3, 3, 3])],
  sit: [coat.sit],
  sleep: [coat.sleep],
});

const cats = { tabby: poses(TABBY), tuxedo: poses(TUXEDO) };

export type Fur = keyof typeof cats;
export type Pose = keyof typeof cats.tabby;

/** One picture of a cat. Only walking has more than one `frame`. */
export const catSprite = (fur: Fur, pose: Pose, frame = 0): Sprite => {
  const frames = cats[fur][pose];
  return frames[Math.floor(frame) % frames.length];
};

/** Draws a cat on an LCD, with its feet on `y` and centred on `x`. */
export const drawCat = (
  screen: Screen,
  fur: Fur,
  pose: Pose,
  x: number,
  y: number,
  { scale = 1, frame = 0, flip = false } = {}
) => {
  const sprite = catSprite(fur, pose, frame);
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

  /** What he looks like right now, for whoever draws him. */
  look(): { sprite: Sprite; flip: boolean } {
    let pose: Pose = 'stand';
    if (this.speed !== 0) pose = 'jump';
    else if (this.bored === 0) pose = 'walk';
    else if (this.bored > 14) pose = 'sleep';
    else if (this.bored > 1.2) pose = 'sit';
    return { sprite: catSprite(this.fur, pose, this.stride), flip: this.flip };
  }

  /** Sits down at once, for visitors who do not want things to move. */
  settle() {
    this.speed = 0;
    this.bored = 2;
  }
}
