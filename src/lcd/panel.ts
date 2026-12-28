import type { Screen } from './screen';

// Old LCD pixels turn dark quickly and take their time to fade, which is what
// leaves the trail behind anything that moves.
const RISE = 30;
const FALL = 95;

/** Shows a `Screen` on a canvas the way a liquid crystal display would. */
export class Panel {
  private readonly context: CanvasRenderingContext2D | null;
  private levels = new Float32Array(0);
  private image: ImageData | null = null;
  private readonly small = document.createElement('canvas');
  private grid: CanvasPattern | null = null;
  private cell = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.context = canvas.getContext('2d');
  }

  /** `cell` is the size of one LCD pixel in canvas pixels. */
  resize(screen: Screen, cell: number) {
    if (!this.context) return;
    this.cell = cell;
    this.canvas.width = screen.width * cell;
    this.canvas.height = screen.height * cell;
    this.small.width = screen.width;
    this.small.height = screen.height;
    this.levels = new Float32Array(screen.width * screen.height);

    const { color } = getComputedStyle(this.canvas);
    const [r, g, b] = (color.match(/[\d.]+/g) ?? [0, 0, 0]).map(Number);
    this.image = this.context.createImageData(screen.width, screen.height);
    for (let i = 0; i < this.levels.length; i++) {
      this.image.data[i * 4] = r;
      this.image.data[i * 4 + 1] = g;
      this.image.data[i * 4 + 2] = b;
    }

    // The gaps between the pixels.
    const tile = document.createElement('canvas');
    tile.width = cell;
    tile.height = cell;
    const pen = tile.getContext('2d');
    if (!pen) return;
    const gap = Math.max(1, Math.round(cell / 8));
    pen.fillRect(cell - gap, 0, gap, cell);
    pen.fillRect(0, cell - gap, cell, gap);
    this.grid = this.context.createPattern(tile, 'repeat');
  }

  /**
   * Moves `elapsed` milliseconds closer to what `screen` holds. Returns whether
   * anything still changed.
   */
  render(screen: Screen, elapsed: number) {
    const { context, image, levels, canvas, small, cell } = this;
    if (!context || !image) return false;

    const rise = 1 - Math.exp(-elapsed / RISE);
    const fall = 1 - Math.exp(-elapsed / FALL);
    let changed = false;
    for (let i = 0; i < levels.length; i++) {
      const target = screen.pixels[i];
      const level = levels[i];
      if (level === target) continue;
      const next = level + (target - level) * (target > level ? rise : fall);
      levels[i] = Math.abs(target - next) < 0.02 ? target : next;
      image.data[i * 4 + 3] = levels[i] * 255;
      changed = true;
    }
    if (!changed) return false;

    small.getContext('2d')?.putImageData(image, 0, 0);
    context.globalCompositeOperation = 'source-over';
    context.imageSmoothingEnabled = false;
    context.clearRect(0, 0, canvas.width, canvas.height);
    // The crystals float above the back of the display and cast a shadow on it.
    context.globalAlpha = 0.16;
    const shadow = Math.ceil(cell * 0.6);
    context.drawImage(small, shadow, shadow, canvas.width, canvas.height);
    context.globalAlpha = 1;
    context.drawImage(small, 0, 0, canvas.width, canvas.height);
    if (this.grid) {
      context.globalCompositeOperation = 'destination-out';
      // Gaps would swallow half the ink where a pixel is only two dots wide.
      context.globalAlpha = cell > 3 ? 0.6 : 0.3;
      context.fillStyle = this.grid;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.globalAlpha = 1;
    }
    return true;
  }
}
