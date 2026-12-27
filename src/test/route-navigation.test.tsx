import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router';
import App from '../App';

/** Drives a client-side navigation from inside the router. */
const Navigator = ({ to }: { to: string }) => {
  const navigate = useNavigate();
  return (
    <button data-testid="navigate" onClick={() => navigate(to)}>
      navigate
    </button>
  );
};

const isOpen = () => document.querySelector('.page.is-open') !== null;

describe('client-side route navigation', () => {
  /**
   * / and /contact both render HomePage, which seeds its open/closed state in
   * a useState initializer. Without distinct route keys React reuses the one
   * instance, the initializer never re-runs, and the card stays folded.
   */
  it('opens the contact section when navigating from / to /contact', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navigator to="/contact" />
        <App />
      </MemoryRouter>
    );

    expect(isOpen()).toBe(false);

    await act(async () => {
      screen.getByTestId('navigate').click();
    });

    expect(isOpen()).toBe(true);
    expect(document.querySelector('#contact')).toBeVisible();
  });

  it('closes the card again when navigating back to /', async () => {
    render(
      <MemoryRouter initialEntries={['/contact']}>
        <Navigator to="/" />
        <App />
      </MemoryRouter>
    );

    expect(isOpen()).toBe(true);

    await act(async () => {
      screen.getByTestId('navigate').click();
    });

    expect(isOpen()).toBe(false);
  });
});
