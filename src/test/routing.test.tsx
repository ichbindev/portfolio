import { describe, it, expect, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderAt } from './utils';

describe('routing', () => {
  it('renders the home page', () => {
    renderAt('/');
    expect(
      screen.getByRole('heading', { name: 'Chris Mlinac', level: 1 })
    ).toBeInTheDocument();
  });

  it('scrolls straight to the form on /contact only', () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;

    const { unmount } = renderAt('/');
    expect(scroll).not.toHaveBeenCalled();
    unmount();

    renderAt('/contact');
    expect(scroll.mock.contexts[0]).toHaveAttribute('id', 'contact');
  });

  it('prefers the hash over the route', () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    window.location.hash = '#about';
    renderAt('/contact');
    window.location.hash = '';
    expect(scroll.mock.contexts[0]).toHaveAttribute('id', 'about');
  });

  it('leaves the position to the browser on a reload', () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const original = performance.getEntriesByType;
    performance.getEntriesByType = () =>
      [{ type: 'reload' }] as unknown as PerformanceEntryList;
    renderAt('/contact');
    performance.getEntriesByType = original;
    expect(scroll).not.toHaveBeenCalled();
  });

  it('has a target for every link in the main navigation', () => {
    renderAt('/');
    const links = within(
      screen.getByRole('navigation', { name: 'Main' })
    ).getAllByRole('link');

    expect(links).not.toHaveLength(0);
    for (const link of links) {
      expect(
        document.querySelector(link.getAttribute('href') as string)
      ).toBeInTheDocument();
    }
  });

  it('renders the info page business card', () => {
    renderAt('/info');
    expect(
      screen.getByRole('heading', { name: 'Contact Info' })
    ).toBeInTheDocument();
  });

  it('renders the pogo page', () => {
    renderAt('/pogo');
    expect(
      screen.getByRole('heading', { name: 'PoGo Friends' })
    ).toBeInTheDocument();
  });

  it('renders the friend code page', () => {
    renderAt('/fc');
    expect(screen.getByText('CasAttack512')).toBeInTheDocument();
  });

  it('links the standalone pages back to the home page', () => {
    renderAt('/info');
    expect(screen.getByRole('link', { name: 'Chris Mlinac' })).toHaveAttribute(
      'href',
      '/'
    );
  });

  it('renders the 404 page for an unknown route', () => {
    renderAt('/does-not-exist');
    expect(
      screen.getByRole('heading', { name: 'Not found' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Back to the site' })
    ).toHaveAttribute('href', '/');
  });
});
