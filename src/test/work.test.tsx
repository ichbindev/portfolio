import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Work from '../components/Work';
import companies from '../content/companies';
import projects from '../content/projects';

const cards = () => screen.getAllByRole('listitem');

describe('Work', () => {
  it('shows companies first and switches to projects', async () => {
    const user = userEvent.setup();
    render(<Work />);

    const companiesButton = screen.getByRole('button', { name: 'Companies' });
    const projectsButton = screen.getByRole('button', { name: 'Projects' });
    expect(companiesButton).toHaveAttribute('aria-pressed', 'true');
    expect(cards()).toHaveLength(companies.length);

    await user.click(projectsButton);

    expect(projectsButton).toHaveAttribute('aria-pressed', 'true');
    expect(companiesButton).toHaveAttribute('aria-pressed', 'false');
    expect(cards()).toHaveLength(projects.length);
  });

  // These used to appear on hover only, which left touch visitors without them.
  it('shows every description and tech list without interaction', () => {
    render(<Work />);

    companies.forEach((company, index) => {
      const card = within(cards()[index]);
      expect(card.getByText(company.description)).toBeInTheDocument();
      expect(card.getByText(company.tech.join(' · '))).toBeInTheDocument();
    });
  });

  it('names each link by the item itself', () => {
    render(<Work />);

    expect(
      screen.getByRole('link', { name: companies[0].name })
    ).toHaveAttribute('href', companies[0].link);
  });

  it('links to the source only where there is some', async () => {
    const user = userEvent.setup();
    render(<Work />);
    await user.click(screen.getByRole('button', { name: 'Projects' }));

    expect(
      screen.getAllByRole('link', { name: /source code on GitHub/ })
    ).toHaveLength(projects.filter(({ code }) => code).length);
  });

  it('renders an item with no live site as plain text', async () => {
    const user = userEvent.setup();
    render(<Work />);
    await user.click(screen.getByRole('button', { name: 'Projects' }));

    const retired = projects.filter(({ link }) => !link);
    expect(retired).not.toHaveLength(0);
    for (const { name } of retired) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name })).not.toBeInTheDocument();
    }
  });
});
