import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PopUps from '../components/demos/PopUps';
import MoveItems, { TOTAL, planFloor } from '../components/demos/MoveItems';
import TestAccounts from '../components/demos/TestAccounts';
import LoadRace from '../components/demos/LoadRace';
import TranslationMemory from '../components/demos/TranslationMemory';
import Calculator, { play } from '../components/demos/Calculator';

const status = () => screen.getByRole('status');
const press = (name: string | RegExp) =>
  userEvent.click(screen.getByRole('button', { name }));

describe('PopUps', () => {
  it('combines the pop-ups and splits them again', async () => {
    render(<PopUps />);
    expect(status()).toHaveTextContent('five pop-ups');

    await press('Combine them');
    expect(status()).toHaveTextContent('One form.');

    await press('Split them up');
    expect(status()).toHaveTextContent('five pop-ups');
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
    render(<LoadRace />);
    expect(screen.getByText('6.4')).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();

    act(() => screen.getByRole('button', { name: 'Race them' }).click());
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.queryByText('6.4')).not.toBeInTheDocument();
    expect(status()).toHaveTextContent('Loading both');

    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(screen.getByText('6.4')).toBeInTheDocument();
    expect(status()).toHaveTextContent('1.6 seconds faster');
  });
});

describe('TranslationMemory', () => {
  it('charges for new phrases only', async () => {
    render(<TranslationMemory />);

    await press('Translate the lakeside cabin');
    expect(screen.getAllByText('Paid')).toHaveLength(3);
    expect(screen.queryByText('Free')).not.toBeInTheDocument();

    await press('Translate the forest house');
    expect(screen.getAllByText('Paid')).toHaveLength(4);
    expect(screen.getAllByText('Free')).toHaveLength(2);

    await press('Translate the old boathouse');
    expect(screen.getAllByText('Paid')).toHaveLength(4);
    expect(screen.getAllByText('Free')).toHaveLength(5);
    expect(status()).toHaveTextContent('13 words paid for, 15 reused for free');

    await press('Forget everything');
    expect(status()).toHaveTextContent('Nothing translated yet.');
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

  it('accepts typed digits', async () => {
    render(<Calculator />);
    screen.getByRole('button', { name: '7' }).focus();
    await userEvent.keyboard('12');
    expect(screen.getByText('12')).toBeInTheDocument();
  });
});
