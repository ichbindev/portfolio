import { catSprite, type Fur, type Pose } from '../lcd/cat';
import type { Sprite } from '../lcd/screen';

/** Turns the rows of a sprite into one path, a unit per pixel. */
export const plot = (sprite: Sprite, ink: string) =>
  sprite
    .flatMap((row, y) =>
      [...row].map((pixel, x) =>
        ink.includes(pixel) ? `M${x} ${y}h1v1h-1z` : ''
      )
    )
    .join('');

interface PixelCatProps {
  fur: Fur;
  pose: Pose;
  frame?: number;
}

/** One of the cats as a picture. Its feet are on the bottom edge. */
const PixelCat = ({ fur, pose, frame }: PixelCatProps) => {
  const sprite = catSprite(fur, pose, frame);
  const light = plot(sprite, '.');
  const dark = plot(sprite, '#');
  return (
    <svg
      className="pixel-cat"
      viewBox={`-1 ${sprite.length - 18} 28 18`}
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path className="pixel-cat__edge" d={dark + light} />
      <path className="pixel-cat__light" d={light} />
      <path className="pixel-cat__dark" d={dark} />
    </svg>
  );
};

export default PixelCat;
