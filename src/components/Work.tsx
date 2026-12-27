import { useState } from 'react';
import WorkCard from './WorkCard';
import projects from '../content/projects';
import companies from '../content/companies';

const LISTS = [
  { label: 'Companies', items: companies },
  { label: 'Projects', items: projects },
];

const Work = () => {
  const [selected, setSelected] = useState(0);

  return (
    <>
      <div
        className="segmented"
        role="group"
        aria-label="Type of work"
        data-selected={selected}
      >
        {LISTS.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {label}
          </button>
        ))}
      </div>
      {/* Keyed so the entrance animation replays when the list changes. */}
      <ul key={selected} className="work-list">
        {LISTS[selected].items.map((item) => (
          <WorkCard key={item.id} {...item} />
        ))}
      </ul>
    </>
  );
};

export default Work;
