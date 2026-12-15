import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Social from '../components/Social';
import {
  GitHubIcon,
  LinkedInIcon,
  TwitterIcon,
} from '../components/icons/BrandIcons';

describe('brand icons', () => {
  it.each([
    ['Twitter', TwitterIcon],
    ['LinkedIn', LinkedInIcon],
    ['GitHub', GitHubIcon],
  ])('%s renders inline SVG with real path data', (_name, Icon) => {
    const { container } = render(<Icon />);
    const svg = container.querySelector('svg');

    expect(svg).toBeTruthy();
    expect(svg).toHaveAttribute('aria-hidden', 'true');

    // Guards against the glyph extraction silently producing an empty path.
    const d = svg?.querySelector('path')?.getAttribute('d') ?? '';
    expect(d.length).toBeGreaterThan(100);
    expect(d.startsWith('M')).toBe(true);
  });
});

describe('Social', () => {
  it('labels each link for screen readers', () => {
    render(<Social />);

    for (const label of ['Twitter', 'LinkedIn', 'GitHub']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('renders an icon inside every link', () => {
    const { container } = render(<Social />);
    const links = container.querySelectorAll('a.icon');

    expect(links).toHaveLength(3);
    links.forEach((link) => expect(link.querySelector('svg')).toBeTruthy());
  });
});
