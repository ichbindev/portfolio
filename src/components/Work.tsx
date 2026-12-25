import { useState } from 'react';
import Project from './Project';
import projects from '../content/projects';
import companies from '../content/companies';
import type { ArticleProps, WorkItem } from '../types';

type View = 'companies' | 'projects';

const VIEWS: { id: View; label: string; items: WorkItem[] }[] = [
  { id: 'companies', label: 'Companies', items: companies },
  { id: 'projects', label: 'Projects', items: projects },
];

const Work = ({ article, articleTimeout, close }: ArticleProps) => {
  const [view, setView] = useState<View>('companies');
  const items = VIEWS.find(({ id }) => id === view)?.items ?? [];

  return (
    <article
      id="work"
      className={`${article === 'work' ? 'active' : ''} ${
        articleTimeout ? 'timeout' : ''
      }`}
      style={{ display: 'none' }}
    >
      {close}
      <h2 className="major">Work</h2>
      <div className="work-toggle" role="group" aria-label="Show">
        {VIEWS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {/* Keyed by view so switching lists replaces the cards outright: ids
          are only unique within a list. */}
      <ul className="work-list" key={view}>
        {items.map(({ id, ...item }) => (
          <Project key={id} {...item} />
        ))}
      </ul>
    </article>
  );
};

export default Work;
