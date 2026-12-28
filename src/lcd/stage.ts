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

interface Section {
  element: HTMLElement;
  name: SceneName;
}

/** Where an element is once its scene is pinned, in LCD pixels. */
const pinnedBox = (section: HTMLElement, art: Element, cell: number): Box => {
  const pin = section.querySelector('.scene__pin') ?? section;
  const outer = pin.getBoundingClientRect();
  const inner = art.getBoundingClientRect();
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

/**
 * Runs the full-window LCD: works out which scene is on, draws it, and lets the
 * cats out. Returns a function that switches it off.
 */
export const startStage = (canvas: HTMLCanvasElement, root: HTMLElement) => {
  // The canvas is a whole number of LCD pixels, so it sticks out a little.
  const glass = canvas.parentElement ?? canvas;
  const panel = new Panel(canvas);
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const sections: Section[] = [
    ...root.querySelectorAll<HTMLElement>('[data-scene]'),
  ].map((element) => ({
    element,
    name: element.dataset.scene as SceneName,
  }));
  const palace = new Image();
  const jackson = new Cat('black');

  let screen = new Screen(1, 1);
  let cell = 1;
  let hero: Scene | null = null;
  let nap = { x: 0, y: 0 };
  let boxes = new Map<Section, Box>();
  let active: Section | null = null;
  let since = 0;
  let arrived = true;
  let blank = false;
  let last = 0;
  let frame = 0;
  let measured = '';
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
    for (const section of sections) {
      const art = section.element.querySelector<HTMLElement>('.scene__art');
      if (art) boxes.set(section, pinnedBox(section.element, art, cell));
    }

    const first = sections.find(({ name }) => name === 'hero');
    const box = first && boxes.get(first);
    if (!box) return;
    const visible = Math.ceil(window.innerHeight / cell);
    const lines =
      box.height < box.width / 3 ? ['Chris Mlinac'] : ['Chris', 'Mlinac'];
    // Stays clear of the text, however little room that leaves.
    const text = first.element.querySelector('.scene__text');
    const textBox = text && pinnedBox(first.element, text, cell);
    const room = textBox ? visible - textBox.y - textBox.height - 4 : visible;
    const palaceHeight = Math.max(
      0,
      Math.round(
        Math.min(
          room,
          visible * 0.42,
          Math.max(screen.width / 3, visible * 0.32)
        )
      )
    );
    const art: HeroArt = {
      name: plotName(screen.width, box, lines),
      visible,
      nameTop: box.y,
      nameHeight: box.height,
      // Anchored to what is visible, not to what a phone's toolbar covers.
      palaceHeight: palaceHeight + screen.height - visible,
      shore:
        WATERLINE *
        palace.naturalHeight *
        palaceScale(
          palace,
          screen.width,
          palaceHeight + screen.height - visible
        ),
      palace: shadePalace(
        palace,
        screen.width,
        palaceHeight + screen.height - visible
      ),
    };
    hero = createHero(art, screen.width);
    const tops = skyline(art, screen.width);
    nap = {
      x: Math.round(box.x + box.width * 0.86),
      y: 0,
    };
    nap.y = art.nameTop + tops[clamp(nap.x, 0, screen.width - 1)];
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
    const middle = window.innerHeight / 2;
    const current =
      sections.find(({ element }) => {
        const { top, bottom } = element.getBoundingClientRect();
        return top <= middle && bottom > middle;
      }) ?? null;
    if (current !== active) {
      active = current;
      arrived = true;
      since = now;
      document.documentElement.dataset.backlight =
        current?.name ?? 'calculator';
    }

    // Nothing to do while the visitor reads the paper further down.
    if (!active && blank) return;

    screen.clear();
    const box = active && boxes.get(active);
    if (active && box) {
      const still = motion?.matches ?? false;
      const { top, height } = active.element.getBoundingClientRect();
      const track = height - window.innerHeight;
      const progress = still || track < 1 ? 1 : clamp(-top / track);
      const time = (now - since) / 1000;
      const scene = active.name === 'hero' ? hero : scenes[active.name];
      scene?.draw(screen, box, { progress, time, still });

      const isHero = active.name === 'hero';
      const scale = screen.width > 200 ? 2 : 1;
      if (isHero && (still || time > 1)) {
        drawCat(screen, 'tabby', 'sleep', nap.x, nap.y, { scale });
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
      if (scene?.floor && !(isHero && time < 0.9)) {
        // He goes where the pointer is, or keeps up with the scrolling.
        const recent = pointer && now - pointer.at < 6000;
        const reach = isHero ? box.width * 0.7 : box.width;
        const margin = 13 * scale;
        const floorAt = (x: number) => scene.floor?.(x, box) ?? 0;
        const wanted =
          recent && pointer
            ? pointer.x
            : box.x + (isHero ? 0.3 + progress * 0.5 : progress) * reach;
        const goal = clamp(wanted, box.x + margin, box.x + reach - margin);
        if (still || arrived) {
          // He walks in from the side the visitor came from.
          const x = still
            ? goal
            : clamp(jackson.x, box.x + margin, box.x + reach - margin);
          jackson.place(x, floorAt(x));
          arrived = false;
        }
        jackson.step(still ? 0 : elapsed / 1000, goal, floorAt);
        jackson.draw(screen, scale);
      }
      if (!still) drawPress(now);
    }
    const changed = panel.render(screen, motion?.matches ? 1000 : elapsed);
    blank = !active && !changed;
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'mouse')
      pointer = { x: event.clientX / cell, at: performance.now() };
  };
  const onPress = (event: PointerEvent) => {
    if (!active || (event.target as Element).closest('a, button')) return;
    const at = performance.now();
    pointer = { x: event.clientX / cell, at };
    press = { x: event.clientX / cell, y: event.clientY / cell, at };
    jackson.jump();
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
  root.addEventListener('pointerdown', onPress);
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

  return () => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    window.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerdown', onPress);
  };
};
