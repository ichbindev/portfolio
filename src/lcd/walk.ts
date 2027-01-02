import { Cat, CAT_WIDTH } from './cat';
import { paintCat } from './paint';
import { clamp } from './screen';

/** Room for a jump, in LCD pixels. */
const HEIGHT = 96;
/** How long he keeps an eye on the mouse, in milliseconds. */
const ATTENTION = 6000;

/** A place to stand: how high it is between two points, in LCD pixels. */
export interface Perch {
  from: number;
  to: number;
  top: number;
}

/** The height he stands at for any x. Paws are wider than small gaps. */
export const floorOver =
  (perches: Perch[], ground: number) =>
  (x: number): number =>
    Math.min(
      ground,
      ...perches
        .filter(({ from, to }) => x > from - 6 && x < to + 6)
        .map(({ top }) => top)
    );

// There is only one Johnny, so he is wherever the visitor got to last.
let current: HTMLCanvasElement | null = null;

/**
 * Lets Johnny walk along the bottom of `shelf`, and over every `data-perch` on
 * it. He follows the mouse, and comes to any button pressed in `poster`.
 */
export const startWalk = (
  canvas: HTMLCanvasElement,
  shelf: HTMLElement,
  poster: HTMLElement
) => {
  const context = canvas.getContext('2d');
  // Not in old browsers, nor in the tests.
  if (!context || !('IntersectionObserver' in window)) return () => {};
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const johnny = new Cat('tabby');
  const half = CAT_WIDTH / 2;

  let cell = 3;
  let floor = floorOver([], HEIGHT);
  let frame = 0;
  let last = 0;
  let wanted: { x: number; until: number } | null = null;

  const measure = () => {
    cell = window.innerWidth > 720 ? 3 : 2;
    const box = shelf.getBoundingClientRect();
    canvas.width = Math.ceil(box.width / cell);
    canvas.height = HEIGHT;
    canvas.style.width = `${canvas.width * cell}px`;
    canvas.style.height = `${HEIGHT * cell}px`;
    floor = floorOver(
      [...shelf.querySelectorAll('[data-perch]')].map((perch) => {
        const { left, right, top } = perch.getBoundingClientRect();
        return {
          from: (left - box.left) / cell,
          to: (right - box.left) / cell,
          top: HEIGHT - Math.round((box.bottom - top) / cell),
        };
      }),
      HEIGHT
    );
  };

  const paint = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    paintCat(context, johnny.look(), johnny.x, johnny.y);
  };

  const home = () => canvas.width * 0.8;
  const sit = () => {
    johnny.place(home(), floor(home()));
    johnny.settle();
    paint();
  };

  const tick = (now: number) => {
    const isHere = current === canvas;
    const edge = canvas.width + half;
    let goal = home();
    // Called away by another poster, he leaves on the nearest side.
    if (!isHere) goal = johnny.x < canvas.width / 2 ? -half - 5 : edge + 5;
    else if (wanted && now < wanted.until)
      goal = clamp(wanted.x, half, canvas.width - half);

    const seconds = Math.min(100, now - last) / 1000;
    last = now;
    johnny.step(seconds, goal, floor);
    paint();
    const isGone = !isHere && (johnny.x < -half || johnny.x > edge);
    frame = isGone ? 0 : requestAnimationFrame(tick);
  };

  const enter = () => {
    current = canvas;
    if (motion.matches) {
      sit();
      return;
    }
    if (frame) return;
    johnny.place(-half, floor(-half));
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const leave = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    context.clearRect(0, 0, canvas.width, canvas.height);
  };

  const call = (x: number) => {
    wanted = {
      x: (x - canvas.getBoundingClientRect().left) / cell,
      until: performance.now() + ATTENTION,
    };
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') call(event.clientX);
  };
  const onClick = (event: MouseEvent) => {
    if (motion.matches) return;
    const button = (event.target as Element).closest('button');
    const box = canvas.getBoundingClientRect();
    const isOnHim =
      Math.abs(event.clientX - box.left - johnny.x * cell) < 48 &&
      Math.abs(event.clientY - box.top - (johnny.y - 8) * cell) < 40;
    if (!button && !isOnHim) return;
    if (button) {
      // A key press has no place of its own, so this takes the button's.
      const { left, width } = button.getBoundingClientRect();
      call(left + width / 2);
    }
    johnny.jump();
  };

  // He comes once the visitor has reached this far, and not while he may still
  // be in view on the poster above. Scrolled back, he runs off again.
  const arrival = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) enter();
      else if (current === canvas) current = null;
    },
    { rootMargin: '0px 0px -35%' }
  );
  const exit = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) leave();
  });
  // Also fires for the first time as soon as it starts.
  const resizer = new ResizeObserver(() => {
    measure();
    if (current === canvas && motion.matches) sit();
  });
  measure();
  exit.observe(shelf);
  arrival.observe(shelf);
  for (const box of [shelf, ...shelf.querySelectorAll('[data-perch]')])
    resizer.observe(box);
  window.addEventListener('pointermove', onMove);
  poster.addEventListener('click', onClick);

  return () => {
    leave();
    arrival.disconnect();
    exit.disconnect();
    resizer.disconnect();
    window.removeEventListener('pointermove', onMove);
    poster.removeEventListener('click', onClick);
  };
};
