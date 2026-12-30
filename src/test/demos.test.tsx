import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PopUps from '../components/demos/PopUps';
import RegionAccess, { REGIONS } from '../components/demos/RegionAccess';
import MoveItems, { TOTAL, planFloor } from '../components/demos/MoveItems';
import TestAccounts from '../components/demos/TestAccounts';
import LoadRace from '../components/demos/LoadRace';
import TranslationMemory, {
  PARAGRAPH,
} from '../components/demos/TranslationMemory';
import InventoryLabel from '../components/demos/InventoryLabel';
import MobileCheckout, { PAID } from '../components/demos/MobileCheckout';
import TranslationBacklog, {
  planQueue,
} from '../components/demos/TranslationBacklog';
import PipelineCounter from '../components/demos/PipelineCounter';
import Calculator, { play } from '../components/demos/Calculator';

const status = () => screen.getByRole('status');
const press = (name: string | RegExp) =>
  userEvent.click(screen.getByRole('button', { name }));

describe('PopUps', () => {
  it('combines the pop-ups and splits them again', async () => {
    const { container } = render(<PopUps />);
    const popups = container.querySelector('.popups');
    expect(status()).toHaveTextContent('five pop-ups');

    await press('Combine them');
    expect(status()).toHaveTextContent('One form.');
    expect(popups).toHaveClass('is-combined');

    await press('Split them up');
    expect(status()).toHaveTextContent('five pop-ups');
    expect(popups).not.toHaveClass('is-combined');
  });
});

describe('RegionAccess', () => {
  it('opens only the units of the region that is managed', async () => {
    const { container } = render(<RegionAccess />);
    const open = () =>
      [...container.querySelectorAll('.access__ways > div')].map((way) =>
        [...way.querySelectorAll('.is-open')].map(
          (unit) => unit.firstChild?.textContent
        )
      );
    const all = REGIONS.flatMap(({ units }) => units);
    expect(open()).toEqual([all, REGIONS[0].units]);

    await press('Manage Americas');
    expect(open()).toEqual([all, ['Austin', 'Toronto']]);
    expect(status()).toHaveTextContent('takes 2 units, not all 8');
    expect(
      screen.getByRole('button', { name: 'Manage Americas' })
    ).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('MoveItems', () => {
  it('moves one, then the rest, then sends them back', async () => {
    render(<MoveItems />);
    expect(status()).toHaveTextContent('Warehouse A: 20,000. Warehouse B: 0.');

    await press('Move 1');
    expect(status()).toHaveTextContent('Warehouse A: 19,999. Warehouse B: 1.');

    await press('Move the other 19,999');
    expect(status()).toHaveTextContent('Warehouse A: 0. Warehouse B: 20,000.');

    await press('Send them all back');
    expect(status()).toHaveTextContent('Warehouse A: 20,000. Warehouse B: 0.');
  });

  /** Runs the demo on a 1000px canvas that records where each dot lands. */
  const record = () => {
    let dots: { x: number; size: number }[] = [];
    const context = {
      setTransform: vi.fn(),
      clearRect: () => (dots = []),
      strokeRect: vi.fn(),
      translate: vi.fn(),
      fillRect: (x: number, _y: number, size: number) => dots.push({ x, size }),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as RenderingContext
    );
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
    vi.useFakeTimers();
    return {
      dots: () => dots,
      inB: () => dots.filter(({ x }) => x > 500).length,
    };
  };
  const click = (name: string | RegExp) =>
    act(() => screen.getByRole('button', { name }).click());
  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('draws every item, and moves them all', async () => {
    const canvas = record();
    render(<MoveItems />);
    expect(canvas.dots()).toHaveLength(TOTAL);
    expect(canvas.dots().every(({ size }) => size > 0)).toBe(true);
    expect(canvas.inB()).toBe(0);
    expect(document.querySelector('canvas')?.style.height).not.toBe('');

    click(/^Move all/);
    await wait(2000);
    expect(canvas.inB()).toBe(TOTAL);
  });

  it('turns around in mid-air when interrupted', async () => {
    const canvas = record();
    render(<MoveItems />);
    click(/^Move all/);
    await wait(600);
    const before = canvas.dots().map(({ x }) => x);

    click('Send them all back');
    const jumps = canvas
      .dots()
      .filter(({ x }, index) => Math.abs(x - before[index]) > 20);
    expect(jumps).toHaveLength(0);

    await wait(2000);
    expect(canvas.inB()).toBe(0);
  });

  // The text promises that there really are 20,000 dots.
  it.each([
    [280, 1],
    [335, 2],
    [335, 3],
    [738, 2],
    [1296, 1],
    [1296, 2],
    [2400, 1],
  ])('fits every item at %ipx wide, %ix', (width, ratio) => {
    const floor = planFloor(width, ratio);
    const rows = Math.round((floor.height - 20) / floor.cell);
    expect(floor.columns * rows).toBeGreaterThanOrEqual(TOTAL);
    expect(floor.offsetX + floor.width).toBeLessThanOrEqual(width + 0.01);
  });
});

describe('TestAccounts', () => {
  it('adds an account per press and keeps the list short', async () => {
    render(<TestAccounts />);
    const before = screen.getAllByRole('listitem').length;

    await press('Make a test account');
    expect(screen.getAllByRole('listitem')).toHaveLength(before + 1);
    expect(status()).toHaveTextContent('8 accounts made');

    for (let i = 0; i < 6; i++) await press('Make a test account');
    expect(status()).toHaveTextContent('14 accounts made');
    expect(screen.getAllByRole('listitem')).toHaveLength(10);
  });
});

describe('LoadRace', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows both totals, and gets there in real time', async () => {
    const { container } = render(<LoadRace />);
    const bars = () => [
      ...container.querySelectorAll<HTMLElement>('.race__track span'),
    ];
    // The last two calls wait for each other in the first lane only.
    expect(bars().map(({ style }) => parseFloat(style.left))).toEqual([
      0, 50, 75, 89.0625, 0, 50, 50, 50,
    ]);
    expect(screen.getByText('6.4')).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();

    act(() => screen.getByRole('button', { name: 'Race them' }).click());
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.queryByText('6.4')).not.toBeInTheDocument();
    expect(status()).toHaveTextContent('Loading both');
    const hidden = bars().filter(
      ({ style }) => !/^inset\(0(px)? 0% /.test(style.clipPath)
    );
    expect(hidden.map(({ textContent }) => textContent)).toEqual([
      'Users',
      'Logo',
    ]);

    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(screen.getByText('6.4')).toBeInTheDocument();
    expect(status()).toHaveTextContent('1.6 seconds faster');
  });
});

describe('TranslationMemory', () => {
  it('pays for the new sentence only', async () => {
    const { container } = render(<TranslationMemory />);
    const sent = () =>
      [...container.querySelectorAll('.memory__ways > div')].map((way) =>
        [...way.querySelectorAll('.is-sent')].map((el) => el.textContent)
      );
    expect(status()).toHaveTextContent('Nothing to translate.');
    expect(sent()).toEqual([[], []]);

    await press('Add a sentence');
    const added = 'There is a sauna in the garden.';
    expect(sent()).toEqual([PARAGRAPH.map(({ text }) => text), [added]]);
    expect(status()).toHaveTextContent(
      `Paid for ${added.length} characters instead of 140.`
    );

    await press('Take it out again');
    expect(status()).toHaveTextContent('Nothing to translate.');
  });
});

describe('InventoryLabel', () => {
  it('takes integration from 8 days to 2', async () => {
    const { container } = render(<InventoryLabel />);
    expect(status()).toHaveTextContent('8 days');
    await press('Print their label');
    expect(status()).toHaveTextContent('2 days');
    expect(container.querySelectorAll('.is-saved')).toHaveLength(6);
    await press('Take the label away');
    expect(container.querySelectorAll('.is-saved')).toHaveLength(0);
  });
});

describe('MobileCheckout', () => {
  it('fills in a little over 25 people instead of 20', async () => {
    const { container } = render(<MobileCheckout />);
    const paid = () =>
      [...container.querySelectorAll('li')].reduce(
        (sum, person) =>
          sum + 1 - parseFloat(person.style.getPropertyValue('--rest')) / 100,
        0
      );
    expect(paid()).toBeCloseTo(20);
    await press('Rework the checkout');
    expect(paid()).toBeCloseTo(25.4);
    expect(PAID.after / PAID.before).toBeCloseTo(1.27);
    expect(status()).toHaveTextContent('27% more');
  });
});

describe('TranslationBacklog', () => {
  it('puts the pairs in demand first, and keeps every block', () => {
    const queue = planQueue(40);
    const places = queue.map(({ place }) => place);
    expect([...places].sort((a, b) => a - b)).toEqual([...places.keys()]);
    const split = [...queue].sort((a, b) => a.place - b.place);
    const firstRare = split.findIndex(({ isFrequent }) => !isFrequent);
    expect(firstRare).toBeGreaterThan(0);
    expect(split.slice(firstRare).some(({ isFrequent }) => isFrequent)).toBe(
      false
    );
  });

  it('is done in 6 months once it is split', async () => {
    render(<TranslationBacklog />);
    expect(status()).toHaveTextContent('24 months');
    await press('Split it by language pair');
    expect(status()).toHaveTextContent('6 months');
    await press('Back to one queue');
    expect(status()).toHaveTextContent('24 months');
  });
});

describe('PipelineCounter', () => {
  it('counts along with the visit, or for a fixed time', async () => {
    vi.useFakeTimers();
    vi.spyOn(performance, 'now').mockReturnValue(60_000);
    render(<PipelineCounter />);
    act(() => vi.advanceTimersByTime(250));
    expect(screen.getByText('173')).toBeInTheDocument();
    expect(screen.getByText('104')).toBeInTheDocument();
    act(() => screen.getByRole('button', { name: 'In a day' }).click());
    expect(screen.getByText('250,000')).toBeInTheDocument();
    expect(screen.getByText('150,000')).toBeInTheDocument();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
});

describe('Calculator', () => {
  const run = (keys: string[], roll = 42) =>
    keys.reduce(
      (game, key) => play(game, { key, roll }),
      play(
        { target: null, entry: '', guesses: 0, lines: ['', ''] },
        {
          key: 'CLR',
          roll,
        }
      )
    );

  it('guides the player to the number', () => {
    expect(run(['1', '0', 'ENT']).lines[0]).toBe('10 IS TOO LOW');
    expect(run(['9', '0', 'ENT']).lines[0]).toBe('90 IS TOO HIGH');
    expect(run(['9', '0', 'ENT', '4', '2', 'ENT']).lines).toEqual([
      '42! YOU GOT IT',
      'IN 2. AGAIN?',
    ]);
  });

  it('keeps the same number until it is guessed', () => {
    const game = run(['1', 'ENT']);
    expect(play(game, { key: '5', roll: 7 }).target).toBe(42);
  });

  it('takes two digits at most, and ignores an empty guess', () => {
    expect(run(['0', '1', '2', '3']).entry).toBe('12');
    expect(run(['ENT']).guesses).toBe(0);
  });

  it('deletes one digit at a time without ending the game', () => {
    const game = run(['1', 'ENT', '4', '2', 'DEL']);
    expect(game.entry).toBe('4');
    expect(run(['1', 'ENT', 'DEL']).guesses).toBe(1);
  });

  it('takes a typed guess and Enter', async () => {
    render(<Calculator />);
    screen.getByRole('button', { name: '7' }).focus();
    await userEvent.keyboard('42{Enter}');
    expect(status()).toHaveTextContent(/^42(!| IS TOO)/);
  });

  it('lets Enter press one digit after another', async () => {
    render(<Calculator />);
    for (const name of ['4', '2']) {
      screen.getByRole('button', { name }).focus();
      await userEvent.keyboard('{Enter}');
    }
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(status()).toHaveTextContent('GUESS MY NUMBER');
  });

  it('sends clicked digits on Enter, and nothing more when it is held', async () => {
    const { container } = render(<Calculator />);
    await press('4');
    await press('2');
    await userEvent.keyboard('{Enter>3/}');
    expect(status()).toHaveTextContent(/^42(!| IS TOO)/);
    expect(container.querySelector('.calculator__entry')).toHaveTextContent(
      /^Your guess:$/
    );
  });

  it('accepts typed digits', async () => {
    render(<Calculator />);
    screen.getByRole('button', { name: '7' }).focus();
    await userEvent.keyboard('12');
    expect(screen.getByText('12')).toBeInTheDocument();
  });
});
