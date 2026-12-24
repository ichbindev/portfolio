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

const bodyClass = () => document.querySelector('.body')?.className ?? '';

describe('client-side route navigation', () => {
  /**
   * / and /contact both render HomePage, which seeds its open/closed state in
   * a useState initializer. Without distinct route keys React reuses the one
   * instance, the initializer never re-runs, and the article stays shut.
   */
  it('opens the contact article when navigating from / to /contact', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navigator to="/contact" />
        <App />
      </MemoryRouter>
    );

    expect(bodyClass()).not.toContain('is-article-visible');

    await act(async () => {
      screen.getByTestId('navigate').click();
      await new Promise((resolve) => setTimeout(resolve, 400));
    });

    expect(bodyClass()).toContain('is-article-visible');
    expect(document.querySelector('#contact-card')?.className).toContain(
      'active'
    );
  });

  it('closes the article again when navigating back to /', async () => {
    render(
      <MemoryRouter initialEntries={['/contact']}>
        <Navigator to="/" />
        <App />
      </MemoryRouter>
    );

    expect(bodyClass()).toContain('is-article-visible');

    await act(async () => {
      screen.getByTestId('navigate').click();
      await new Promise((resolve) => setTimeout(resolve, 400));
    });

    expect(bodyClass()).not.toContain('is-article-visible');
  });
});
