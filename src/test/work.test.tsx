import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithRouter } from './utils';
import Work from '../components/Work';
import companies from '../content/companies';
import projects from '../content/projects';

// The <article> carries an inline display:none that the .active class
// overrides via stylesheet; jsdom does not apply it, so role queries in this
// file need `hidden: true` to see inside the article.
const renderWork = () =>
  renderWithRouter(<Work article="work" articleTimeout={false} close={null} />);

const button = (name: string) =>
  screen.getByRole('button', { name, hidden: true });

describe('Work', () => {
  it('shows every company description and highlight without needing a hover', () => {
    renderWork();

    for (const { name, description, highlights = [], tech } of companies) {
      expect(screen.getByText(name)).toBeInTheDocument();
      expect(screen.getByText(description)).toBeInTheDocument();
      for (const highlight of highlights) {
        expect(screen.getByText(highlight)).toBeInTheDocument();
      }
      expect(screen.getAllByText(tech.join(' · '))).not.toHaveLength(0);
    }
  });

  it('switches between companies and projects', async () => {
    const user = userEvent.setup();
    renderWork();
    expect(button('Companies')).toHaveAttribute('aria-pressed', 'true');

    await user.click(button('Projects'));

    expect(button('Projects')).toHaveAttribute('aria-pressed', 'true');
    expect(button('Companies')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(projects[0].description)).toBeInTheDocument();
    expect(
      screen.queryByText(companies[0].description)
    ).not.toBeInTheDocument();
  });

  it('names each link by the item itself', () => {
    renderWork();
    const link = screen.getByRole('link', {
      name: companies[0].name,
      hidden: true,
    });
    expect(link).toHaveAttribute('href', companies[0].link);
  });

  it('renders an item with no live site as plain text', async () => {
    const user = userEvent.setup();
    renderWork();
    await user.click(button('Projects'));

    const retired = projects.filter(({ link }) => !link);
    expect(retired).not.toHaveLength(0);
    for (const { name } of retired) {
      expect(screen.getByText(name)).toBeInTheDocument();
      expect(
        screen.queryByRole('link', { name, hidden: true })
      ).not.toBeInTheDocument();
    }
  });
});
