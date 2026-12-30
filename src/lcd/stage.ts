import palaceUrl from '../images/palace-gray.webp';
import { Cat, drawCat } from './cat';
import { Panel } from './panel';
import scenes, {
  createHero,
  skyline,
  type HeroArt,
  type Scene,
  type SceneName,
} from './scenes';
import { clamp, dither, Screen, type Box } from './screen';

/** About this many LCD pixels at any window size, so every scene fits. */
const PIXELS = 100_000;
const NAME_FONT = "800 100px 'Archivo Variable', sans-serif";
/** Where the water starts in the palace picture. */
const WATERLINE = 0.46;
const PRESS_SECONDS = 0.7;
/** How far from the cat a tap still counts, in LCD pixels. */
const REACH = 26;

/** Where an element is on the glass, in LCD pixels. */
const boxOf = (glass: Element, element: Element, cell: number): Box => {
  const outer = glass.getBoundingClientRect();
  const inner = element.getBoundingClientRect();
  return {
    x: Math.round((inner.left - outer.left) / cell),
    y: Math.round((inner.top - outer.top) / cell),
    width: Math.floor(inner.width / cell),
    height: Math.floor(inner.height / cell),
  };
};

/** Draws the name as large as the hero leaves room for, as plain on and off. */
const plotName = (width: number, box: Box, lines: string[]) => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const bitmap = new Uint8Array(width * box.height);
  if (!context || box.height < 1) return bitmap;
  canvas.width = width;
  canvas.height = box.height;
  context.font = NAME_FONT;
  context.letterSpacing = '-4px';
  const widest = Math.max(
    ...lines.map((line) => context.measureText(line).width)
  );
  // Capitals are about 0.7 em tall, and lines 0.82 em apart.
  const size = Math.min(
    (box.width / widest) * 100,
    box.height / (0.74 + 0.82 * (lines.length - 1))
  );
  context.font = NAME_FONT.replace('100px', `${size}px`);
  context.letterSpacing = `${-0.04 * size}px`;
  lines.forEach((line, i) =>
    context.fillText(line, box.x - size * 0.03, size * (0.73 + 0.82 * i))
  );
  const { data } = context.getImageData(0, 0, width, box.height);
  for (let i = 0; i < bitmap.length; i++)
    bitmap[i] = data[i * 4 + 3] > 110 ? 1 : 0;
  return bitmap;
};

/** Fills the width, and is cropped at the sides on tall screens. */
const palaceScale = (image: HTMLImageElement, width: number, height: number) =>
  Math.max(width / image.naturalWidth, height / image.naturalHeight);

const shadePalace = (
  image: HTMLImageElement,
  width: number,
  height: number
) => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const shades = new Float32Array(width * height);
  // With very large text there may be no room for it.
  if (!context || !image.naturalWidth || height < 1) return shades;
  canvas.width = width;
  canvas.height = height;
  const scale = palaceScale(image, width, height);
  const drawn = image.naturalWidth * scale;
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    image,
    (width - drawn) / 2,
    0,
    drawn,
    image.naturalHeight * scale
  );
  const { data } = context.getImageData(0, 0, width, height);
  for (let i = 0; i < shades.length; i++) shades[i] = 1 - data[i * 4] / 255;
  return shades;
};

export interface Stage {
  /** Switches to a scene, as it is before it plays. */
  show(name: SceneName): void;
  /** Plays the current scene from the start. */
  play(): void;
  stop(): void;
}

/** Runs the LCD behind the story: draws the current scene and the cats. */
export const startStage = (
  canvas: HTMLCanvasElement,
  root: HTMLElement
): Stage => {
  // The canvas is a whole number of LCD pixels, so it sticks out a little.
  const glass = canvas.parentElement ?? canvas;
  const panel = new Panel(canvas);
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const palace = new Image();
  // Johnny shows the way and Jackson helps, mostly by sleeping.
  const johnny = new Cat('tabby');

  let screen = new Screen(1, 1);
  let cell = 1;
  let hero: Scene | null = null;
  let nap = { x: 0, y: 0 };
  let boxes = new Map<SceneName, Box>();
  let active: SceneName = 'hero';
  let since = 0;
  let playedAt: number | null = null;
  let arrived = true;
  let last = 0;
  let frame = 0;
  let measured = '';
  let touching = false;
  let pointer: { x: number; at: number } | null = null;
  let press: { x: number; y: number; at: number } | null = null;

  const measure = () => {
    const ratio = window.devicePixelRatio || 1;
    const { clientWidth, clientHeight } = glass;
    const size = Math.max(
      1,
      Math.floor(Math.sqrt((clientWidth * clientHeight) / PIXELS) * ratio)
    );
    cell = size / ratio;
    screen = new Screen(
      Math.ceil(clientWidth / cell),
      Math.ceil(clientHeight / cell)
    );
    panel.resize(screen, size);
    canvas.style.width = `${screen.width * cell}px`;
    boxes = new Map();
    for (const scene of root.querySelectorAll<HTMLElement>('[data-scene]')) {
      const art = scene.querySelector('.scene__art');
      if (art)
        boxes.set(scene.dataset.scene as SceneName, boxOf(glass, art, cell));
    }

    const box = boxes.get('hero');
    const text = root.querySelector('.scene--hero .scene__text');
    if (!box || !text) return;
    const lines =
      box.height < box.width / 3 ? ['Chris Mlinac'] : ['Chris', 'Mlinac'];
    // Stays clear of the text, however little room that leaves.
    const textBox = boxOf(glass, text, cell);
    const palaceHeight = Math.max(
      0,
      Math.round(
        Math.min(
          screen.height - textBox.y - textBox.height - 4,
          Math.max(screen.width / 3, screen.height * 0.42)
        )
      )
    );
    const art: HeroArt = {
      name: plotName(screen.width, box, lines),
      nameTop: box.y,
      nameHeight: box.height,
      palaceHeight,
      shore:
        WATERLINE *
        palace.naturalHeight *
        palaceScale(palace, screen.width, palaceHeight),
      palace: shadePalace(palace, screen.width, palaceHeight),
    };
    hero = createHero(art, screen.width);
    const tops = skyline(art, screen.width);
    const x = Math.round(box.x + box.width * 0.86);
    nap = { x, y: art.nameTop + tops[clamp(x, 0, screen.width - 1)] };
  };

  const drawPress = (now: number) => {
    if (!press) return;
    const age = (now - press.at) / 1000 / PRESS_SECONDS;
    if (age >= 1) {
      press = null;
      return;
    }
    // Pushing on a real LCD squeezes the crystals into a dark blot.
    const radius = 16 * Math.min(1, age * 5) + 4;
    for (let y = -radius; y <= radius; y++)
      for (let x = -radius; x <= radius; x++) {
        const strength = 1.2 * (1 - Math.hypot(x, y) / radius) * (1 - age);
        const px = Math.round(press.x + x);
        const py = Math.round(press.y + y);
        if (dither(px, py, strength)) screen.set(px, py);
      }
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    // A new size also means new places for everything.
    const size = [
      glass.clientWidth,
      glass.clientHeight,
      window.devicePixelRatio,
    ].join();
    if (size !== measured) {
      measured = size;
      measure();
    }

    const elapsed = Math.min(100, now - last);
    last = now;
    const { bottom } = root.getBoundingClientRect();
    document.documentElement.dataset.backlight =
      bottom > window.innerHeight / 2 ? active : 'calculator';
    // Nothing to do while the visitor is further down.
    if (bottom <= 0) return;

    screen.clear();
    const box = boxes.get(active);
    const isHero = active === 'hero';
    const scene = active === 'hero' ? hero : scenes[active];
    if (box && scene) {
      const still = motion?.matches ?? false;
      const time = (now - since) / 1000;
      let progress = 0;
      if (playedAt !== null)
        progress = still
          ? 1
          : clamp((now - playedAt) / 1000 / (scene.seconds ?? 1));
      // `performance` starts counting when the page opens.
      const visit = (still ? since : now) / 1000;
      scene.draw(screen, box, { progress, time, visit, still });

      const scale = screen.width > 200 ? 2 : 1;
      if (isHero && (still || time > 1)) {
        drawCat(screen, 'tuxedo', 'sleep', nap.x, nap.y, { scale });
        if (!still) {
          const z = (time * 0.6) % 3;
          for (let i = 0; i < z; i++)
            screen.text(
              'z',
              nap.x + (8 + i * 6) * scale,
              nap.y - (16 + i * 7) * scale,
              scale
            );
        }
      }
      if (scene.floor && !(isHero && time < 0.9)) {
        // He goes where the mouse is, or along with whatever is playing.
        const recent = pointer && now - pointer.at < 6000;
        const reach = isHero ? box.width * 0.7 : box.width;
        const margin = 13 * scale;
        const floorAt = (x: number) => scene.floor?.(x, box) ?? 0;
        const wanted =
          recent && pointer
            ? pointer.x
            : box.x + (isHero ? 0.3 : 0.15 + progress * 0.7) * reach;
        const goal = clamp(wanted, box.x + margin, box.x + reach - margin);
        if (still || arrived) {
          // He walks in from the side where he left the last scene.
          const x = still
            ? goal
            : clamp(johnny.x, box.x + margin, box.x + reach - margin);
          johnny.place(x, floorAt(x));
          arrived = false;
        }
        johnny.step(still ? 0 : elapsed / 1000, goal, floorAt);
        johnny.draw(screen, scale);
      }
      if (!still) drawPress(now);
    }
    panel.render(screen, motion?.matches ? 1000 : elapsed);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'mouse')
      pointer = { x: event.clientX / cell, at: performance.now() };
  };
  const onDown = (event: PointerEvent) => {
    touching = event.pointerType === 'touch';
  };
  // A click rather than a press, because a press may be the start of a swipe.
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element).closest('a, button')) return;
    const { left, top } = glass.getBoundingClientRect();
    const x = (event.clientX - left) / cell;
    const y = (event.clientY - top) / cell;
    if (touching) {
      // A finger has no hover, so only a tap on the cat himself counts.
      if (Math.hypot(x - johnny.x, y - (johnny.y - 14)) < REACH) johnny.jump();
      return;
    }
    const at = performance.now();
    pointer = { x, at };
    press = { x, y, at };
    johnny.jump();
  };

  // Larger text or a late font moves things without resizing the window.
  const observer =
    'ResizeObserver' in window
      ? new ResizeObserver(() => {
          measured = '';
        })
      : null;
  for (const spot of root.querySelectorAll('.scene__art, .scene__text'))
    observer?.observe(spot);

  window.addEventListener('pointermove', onMove);
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('click', onClick);
  palace.src = palaceUrl;
  // The name and the palace can only be drawn once their files are here.
  Promise.allSettled([
    palace.decode?.(),
    document.fonts?.load(NAME_FONT, 'Chris Mlinac'),
  ]).then(() => {
    measured = '';
    since = performance.now();
    arrived = true;
  });
  frame = requestAnimationFrame(tick);

  return {
    show(name) {
      active = name;
      since = performance.now();
      playedAt = null;
      arrived = true;
      press = null;
    },
    play() {
      playedAt = performance.now();
      johnny.jump();
    },
    stop() {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('click', onClick);
    },
  };
};
