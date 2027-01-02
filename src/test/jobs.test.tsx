import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JobSection from '../components/JobSection';
import jobs from '../content/jobs';

const byId = (id: string) => jobs.find((job) => job.id === id)!;
const selected = () => screen.getByRole('tab', { selected: true });
const shown = () => document.querySelectorAll('.job__demo.is-on');

describe('JobSection', () => {
  it('shows one result at a time, picked by tab', async () => {
    render(<JobSection job={byId('trove')} />);
    expect(selected()).toHaveTextContent('Bulk moves');

    await userEvent.click(screen.getByRole('tab', { name: 'Returns' }));
    expect(selected()).toHaveTextContent('Returns');
    expect(shown()).toHaveLength(1);
    expect(shown()[0]).toHaveAttribute('id', 'demo-returns');
    expect(shown()[0]).toHaveAccessibleName('Returns');
  });

  it('moves between the tabs with the arrow keys, and around the ends', async () => {
    render(<JobSection job={byId('vrbo')} />);
    await userEvent.tab();
    expect(selected()).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Pipelines' })).toHaveFocus();
    expect(shown()[0]).toHaveAttribute('id', 'demo-pipelines');

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Translations' })).toHaveFocus();
  });

  it('keeps what was done in a demo while another one is shown', async () => {
    render(<JobSection job={byId('trove')} />);
    await userEvent.click(screen.getByRole('button', { name: 'Move 1' }));
    await userEvent.click(screen.getByRole('tab', { name: 'Returns' }));
    await userEvent.click(screen.getByRole('tab', { name: 'Bulk moves' }));
    expect(shown()[0]).toHaveTextContent('Warehouse B: 1.');
  });

  it('has no tabs for a job with a single demo', () => {
    render(<JobSection job={byId('cvent')} />);
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
    expect(shown()).toHaveLength(1);
  });

  it('gives every demo on the page its own id', () => {
    const ids = jobs.flatMap(({ demos }) => demos.map(({ id }) => id));
    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(10);
  });
});
