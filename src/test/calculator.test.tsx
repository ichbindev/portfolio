import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Calculator from '../components/Calculator';
import { calculate, format } from '../calculator/arithmetic';
import { advance, jump, newGame } from '../calculator/game';
import { draw, KEYS, newMachine, press, type Key } from '../calculator/machine';
import { Screen } from '../lcd/screen';

describe('calculate', () => {
  it.each([
    ['2+3*4', 14],
    ['10-4-3', 3],
    ['8/4/2', 1],
    ['2*-3', -6],
    ['-.5+1', 0.5],
    ['5.', 5],
  ])('%s = %d', (sum, answer) => {
    expect(calculate(sum)).toBe(answer);
  });

  it.each(['', '2+', '*3', '1/0', '1.2.3', '2**3'])('refuses %j', (sum) => {
    expect(calculate(sum)).toBeNull();
  });

  it('hides what binary fractions do to decimals', () => {
    expect(format(0.1 + 0.2)).toBe('.3');
    expect(format(2e12)).toBe('2.0000e12');
  });
});

describe('machine', () => {
  const type = (...keys: Key[]) => keys.reduce(press, newMachine());

  it('carries on from the last answer', () => {
    const machine = type('6', '*', '7', 'ENTER', '/', '2', 'ENTER');
    expect(machine.history.map(({ answer }) => answer)).toEqual(['42', '21']);
  });

  it('carries on from an answer with an exponent', () => {
    const big = press({ ...newMachine(), entry: '4e12' }, 'ENTER');
    const machine = (['/', '2', 'ENTER'] as Key[]).reduce(press, big);
    expect(machine.history.at(-1)?.answer).toBe('2.0000e12');
  });

  it('shows something for every key', () => {
    const picture = (machine = newMachine()) => {
      const lcd = new Screen(96, 64);
      draw(lcd, { ...machine, plotting: 9 });
      return lcd.pixels.join('');
    };
    // From a state in which each key has something to do.
    const before = type('1', '+', '1');
    for (const key of KEYS.flat())
      expect(picture(press(before, key)), key).not.toBe(picture(before));
  });

  it('says hello the way calculators do', () => {
    const lcd = new Screen(96, 64);
    draw(lcd, type('0', '.', '7', '7', '3', '4'));
    const upright = new Screen(96, 64);
    upright.text('0.7734', 13, 24, 2);
    expect([...lcd.pixels]).toEqual([...upright.pixels].reverse());
  });
});

describe('game', () => {
  const FRAME = 1 / 60;

  it('ends when the cat does nothing', () => {
    let game = newGame();
    for (let i = 0; i < 600; i++) game = advance(game, FRAME, 0.5);
    expect(game.over).toBe(true);
    expect(game.score).toBe(0);
  });

  it.each([0, 0.29, 0.5, 0.99])('can be won when the dice say %d', (dice) => {
    let game = newGame();
    for (let i = 0; i < 60 * 90; i++) {
      // Looks a fifth of a second ahead, like a player who has the hang of it.
      const later = advance(game, 0.2, dice).popups;
      if (later.some(({ x, width }) => x < 26 && x + width > 10))
        game = jump(game);
      game = advance(game, FRAME, dice);
    }
    expect(game.over).toBe(false);
    expect(game.score).toBeGreaterThan(30);
  });
});

describe('Calculator', () => {
  const status = () => screen.getByRole('status');

  it('works by button', async () => {
    render(<Calculator intro={() => null} />);
    for (const name of ['7', 'times', '6', 'ENTER'])
      await userEvent.click(screen.getByRole('button', { name }));
    expect(status()).toHaveTextContent('7*6 = 42');
  });

  it('works by keyboard, wherever the focus is', async () => {
    render(<Calculator intro={() => null} />);
    screen.getByRole('button', { name: '9' }).focus();
    await userEvent.keyboard('12/4{Enter}');
    expect(status()).toHaveTextContent('12/4 = 3');
  });

  it('leaves Enter to the focused key where that key does something else', async () => {
    render(<Calculator intro={() => null} />);
    await userEvent.click(screen.getByRole('button', { name: '8' }));
    screen.getByRole('button', { name: 'CLEAR' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(screen.getByRole('button', { name: '5' }));
    await userEvent.click(screen.getByRole('button', { name: 'ENTER' }));
    expect(status()).toHaveTextContent('5 = 5');
  });

  it('works by pressing every key with Enter', async () => {
    render(<Calculator intro={() => null} />);
    for (const name of ['4', 'plus', '5', 'ENTER']) {
      screen.getByRole('button', { name }).focus();
      await userEvent.keyboard('{Enter}');
    }
    expect(status()).toHaveTextContent('4+5 = 9');
  });

  it('does nothing more while Enter is held', async () => {
    render(<Calculator intro={() => null} />);
    screen.getByRole('button', { name: '9' }).focus();
    await userEvent.keyboard('12/4{Enter>3/}');
    await userEvent.click(screen.getByRole('button', { name: '5' }));
    await userEvent.click(screen.getByRole('button', { name: 'ENTER' }));
    expect(status()).toHaveTextContent('5 = 5');
  });

  it('starts the game', async () => {
    render(<Calculator intro={() => null} />);
    await userEvent.click(screen.getByRole('button', { name: /PRGM/ }));
    expect(status()).toHaveTextContent('Game running');
  });
});
