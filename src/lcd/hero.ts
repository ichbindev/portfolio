import { Cat, CAT_WIDTH, catSprite } from './cat';
import { paintCat, paintText } from './paint';
import { between, clamp, dither, ease } from './screen';

/** Seconds into the intro. */
const PLOTTED = 1.1;
const REVEAL = 1.5;
const REVEALED = 2.7;
const RIPPLE_SECONDS = 1.9;
/** How long Jackson stays up after being woken. */
const AWAKE = 4000;

/** Little-endian ABGR, the order in which a canvas stores its pixels. */
const LCD_INK = 0xff1c2314;
const LCD_LIT = 0xff99d1c0;

/** The palace picture without its sky, and the name, as plain on and off. */
interface Picture {
  width: number;
  height: number;
  pixels: Uint8Array;
  /** The highest pixel of the name in each column, for a cat to walk on. */
  tops: Int16Array;
  name: { left: number; right: number };
}

/** How much of the LCD is gone in a column, as the poster spreads over it. */
export const revealed = (seconds: number, x: number, width: number) =>
  clamp(between(seconds, REVEAL, REVEALED) * 1.6 - (x / width) * 0.6);

/** Paws are wider than the gap between two letters. */
export const smooth = (tops: Int16Array, reach = 8) =>
  tops.map((_, x) =>
    Math.min(...tops.subarray(Math.max(0, x - reach), x + reach + 1))
  );

const newLayer = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', { willReadFrequently: true });
};

/** Draws what is on the poster once more, small enough for an LCD. */
const shrink = (
  hero: HTMLElement,
  title: HTMLElement,
  image: HTMLImageElement,
  cell: number
): Picture | null => {
  const outer = hero.getBoundingClientRect();
  const width = Math.ceil(outer.width / cell);
  const height = Math.ceil(outer.height / cell);
  const name = newLayer(width, height);
  const palace = newLayer(width, height);
  const text = title.firstChild;
  if (!name || !palace || !text) return null;

  const style = getComputedStyle(title);
  name.font = `${style.fontWeight} ${parseFloat(style.fontSize) / cell}px ${style.fontFamily}`;
  name.letterSpacing = `${parseFloat(style.letterSpacing) / cell}px`;
  // By word, because on a phone each has its own line.
  for (const { 0: word, index } of (text.textContent ?? '').matchAll(/\S+/g)) {
    const range = document.createRange();
    range.setStart(text, index);
    range.setEnd(text, index + word.length);
    const box = range.getBoundingClientRect();
    const { fontBoundingBoxAscent } = name.measureText(word);
    name.fillText(
      word,
      (box.left - outer.left) / cell,
      (box.top - outer.top) / cell + fontBoundingBoxAscent
    );
  }

  // The same crop as `object-fit: cover` with `object-position: 50% 0`.
  const box = image.getBoundingClientRect();
  const { naturalWidth, naturalHeight } = image;
  if (naturalWidth) {
    const scale = Math.max(
      box.width / naturalWidth,
      box.height / naturalHeight
    );
    palace.imageSmoothingQuality = 'high';
    palace.rect(
      0,
      (box.top - outer.top) / cell,
      width,
      Math.ceil(box.height / cell)
    );
    palace.clip();
    palace.drawImage(
      image,
      (box.left - outer.left + (box.width - naturalWidth * scale) / 2) / cell,
      (box.top - outer.top) / cell,
      (naturalWidth * scale) / cell,
      (naturalHeight * scale) / cell
    );
  }

  const letters = name.getImageData(0, 0, width, height).data;
  const shades = palace.getImageData(0, 0, width, height).data;
  const pixels = new Uint8Array(width * height);
  const tops = new Int16Array(width).fill(height);
  let left = width;
  let right = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const isName = letters[i * 4 + 3] > 110;
      if (isName) {
        tops[x] = Math.min(tops[x], y);
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
      const [r, g, b, a] = shades.subarray(i * 4, i * 4 + 4);
      const light = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
      // The palace stands in front of the name.
      pixels[i] = a > 128 ? +dither(x, y, (1 - light) * 0.95) : +isName;
    }
  return { width, height, pixels, tops: smooth(tops), name: { left, right } };
};

/**
 * Starts the poster off as the screen of a calculator, which then dissolves
 * into it, and keeps the cats on top of the name. Pressing the picture brings
 * the calculator back for a moment.
 */
export const startHero = (canvas: HTMLCanvasElement, hero: HTMLElement) => {
  const context = canvas.getContext('2d');
  const title = hero.querySelector('h1');
  const image = hero.querySelector('img');
  // Not in old browsers, nor in the tests.
  if (!context || !title || !image || !('IntersectionObserver' in window)) {
    canvas.classList.add('is-ready');
    return () => {};
  }
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const johnny = new Cat('tabby');

  let cell = 4;
  let picture: Picture | null = null;
  let layer: ImageData | null = null;
  let frame = 0;
  let last = 0;
  let isStopped = false;
  let isVisible = true;
  /** When the intro began. Visitors who land further down do not get one. */
  let began = window.scrollY > 50 ? -Infinity : 0;
  let isPlaced = false;
  let pointer: { x: number; until: number } | null = null;
  let awakeUntil = 0;
  let ripples: { x: number; y: number; at: number }[] = [];

  const measure = () => {
    const { clientWidth, clientHeight } = hero;
    cell = clamp(
      Math.round(Math.sqrt((clientWidth * clientHeight) / 55_000)),
      2,
      6
    );
    picture = shrink(hero, title, image, cell);
    if (!picture) return;
    canvas.width = picture.width;
    canvas.height = picture.height;
    canvas.style.width = `${picture.width * cell}px`;
    canvas.style.height = `${picture.height * cell}px`;
    layer = context.createImageData(picture.width, picture.height);
    isPlaced = false;
  };

  const floorOf =
    ({ tops, height }: Picture) =>
    (x: number) => {
      const top = tops[clamp(Math.round(x), 0, tops.length - 1)];
      return top < height ? top : Math.min(...tops);
    };
  const napOf = ({ name }: Picture) =>
    name.right - CAT_WIDTH / 2 - (name.right - name.left) * 0.02;

  /** Fills the layer with what is left of the LCD. Returns if there is any. */
  const drawLcd = (
    { width, height, pixels }: Picture,
    layer: ImageData,
    seconds: number,
    now: number
  ) => {
    ripples = ripples.filter(({ at }) => now - at < RIPPLE_SECONDS * 1000);
    const isIntro = seconds < REVEALED;
    if (!isIntro && !ripples.length) return false;
    const out = new Uint32Array(layer.data.buffer);
    out.fill(0);

    if (isIntro) {
      // Plotted from left to right, like any other graph.
      const plotted = ease(clamp(seconds / PLOTTED)) * width;
      for (let x = 0; x < width; x++) {
        const gone = revealed(seconds, x, width);
        for (let y = 0; y < height; y++) {
          if (dither(x, y, gone)) continue;
          const i = y * width + x;
          out[i] = x < plotted && pixels[i] ? LCD_INK : LCD_LIT;
        }
      }
    }
    for (const { x, y, at } of ripples) {
      const age = (now - at) / 1000 / RIPPLE_SECONDS;
      const radius = Math.sin(Math.PI * age) * Math.min(70, width * 0.3);
      for (
        let j = Math.max(0, Math.floor(y - radius));
        j < Math.min(height, y + radius);
        j++
      )
        for (
          let i = Math.max(0, Math.floor(x - radius));
          i < Math.min(width, x + radius);
          i++
        ) {
          const inside = (radius - Math.hypot(i - x, j - y)) / 12;
          if (dither(i, j, inside))
            out[j * width + i] = pixels[j * width + i] ? LCD_INK : LCD_LIT;
        }
    }
    return true;
  };

  const paint = (now: number) => {
    if (!picture || !layer) return;
    const isStill = motion.matches;
    const seconds = isStill ? Infinity : (now - began) / 1000;
    const { name } = picture;
    const floor = floorOf(picture);
    if (drawLcd(picture, layer, seconds, now))
      context.putImageData(layer, 0, 0);
    else context.clearRect(0, 0, picture.width, picture.height);
    // They come along once their part of the poster is there.
    if (seconds < PLOTTED) return;

    const nap = napOf(picture);
    const isAwake = now < awakeUntil;
    paintCat(
      context,
      { sprite: catSprite('tuxedo', isAwake ? 'sit' : 'sleep') },
      nap,
      floor(nap)
    );
    if (!isStill && !isAwake) {
      const count = (seconds * 0.6) % 3;
      for (let i = 0; i < count; i++)
        paintText(
          context,
          'z',
          nap - 12 - i * 6,
          floor(nap) - 15 - i * 6,
          seconds < REVEALED ? '#14231c' : '#ffffff'
        );
    }

    const left = name.left + CAT_WIDTH / 2;
    const right = Math.max(left, nap - CAT_WIDTH - 4);
    const wanted =
      pointer && now < pointer.until
        ? pointer.x
        : name.left + (name.right - name.left) * 0.42;
    const goal = clamp(wanted, left, right);
    if (!isPlaced || isStill) {
      const start = isStill ? goal : left;
      johnny.place(start, floor(start));
      isPlaced = true;
    }
    if (isStill) johnny.settle();
    else johnny.step(Math.min(100, now - last) / 1000, goal, floor);
    paintCat(context, johnny.look(), johnny.x, johnny.y);
  };

  const tick = (now: number) => {
    paint(now);
    last = now;
    frame = motion.matches ? 0 : requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (isVisible && picture && !isStopped) frame = requestAnimationFrame(tick);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'mouse')
      pointer = { x: event.clientX / cell, until: performance.now() + 6000 };
  };
  const onClick = (event: MouseEvent) => {
    if (!picture || motion.matches) return;
    if ((event.target as Element).closest('a, button, .hero__intro')) return;
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / cell;
    const y = (event.clientY - box.top) / cell;
    const now = performance.now();
    const nap = napOf(picture);
    if (Math.hypot(x - nap, y - floorOf(picture)(nap) + 6) < 16) {
      awakeUntil = now + AWAKE;
      return;
    }
    if (Math.hypot(x - johnny.x, y - johnny.y + 8) >= 16)
      ripples.push({ x, y, at: now });
    pointer = { x, until: now + 6000 };
    johnny.jump();
  };

  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    run();
  });
  const resizer = new ResizeObserver(() => {
    if (!picture) return;
    measure();
    run();
  });

  // The name can only be drawn once its font is here.
  Promise.allSettled([image.decode?.(), document.fonts?.ready]).then(() => {
    if (isStopped) return;
    measure();
    // On a slow connection the cover has given up, and the poster is there.
    const isLate = getComputedStyle(canvas).visibility === 'hidden';
    if (began === 0) began = isLate ? -Infinity : performance.now();
    canvas.classList.add('is-ready');
    observer.observe(hero);
    resizer.observe(hero);
    run();
  });
  window.addEventListener('pointermove', onMove);
  hero.addEventListener('click', onClick);

  return () => {
    isStopped = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    resizer.disconnect();
    window.removeEventListener('pointermove', onMove);
    hero.removeEventListener('click', onClick);
  };
};
