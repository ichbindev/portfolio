/** Rows of pixels: `#` is ink, `.` is fur and a space is see-through. */
type Sprite = readonly string[];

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

const sprites = {
  black: { sit: SITTING, sleep: SLEEPING },
  tabby: {
    sit: tabby(SITTING, (_x, y) => y < 8),
    sleep: tabby(SLEEPING, (x) => x < 11),
  },
};

export type Fur = keyof typeof sprites;
export type Pose = keyof typeof sprites.black;

export default sprites;
