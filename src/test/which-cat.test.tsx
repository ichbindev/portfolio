import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WhichCat, { PICTURES } from '../components/demos/WhichCat';

const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }));

describe('WhichCat', () => {
  it('answers after every guess, and ends with the painting', async () => {
    render(<WhichCat />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Which cat is this?');

    await press('Cas');
    expect(status).toHaveTextContent('Jackson, 98% sure. You said Cas.');
    expect(screen.getByRole('button', { name: 'Next picture' })).toHaveFocus();

    await press('Next picture');
    expect(status).toHaveTextContent('Which cat is this?');
    expect(screen.getByRole('button', { name: 'Cas' })).toHaveFocus();
    await press('Cas');
    await press('Next picture');
    expect(screen.getByRole('img', { name: /painting/ })).toBeInTheDocument();
    await press('Cas');
    expect(status).toHaveTextContent('that was a painting');

    await press('Start over');
    expect(
      screen.getByRole('img', { name: PICTURES[0].alt })
    ).toBeInTheDocument();
  });
});
