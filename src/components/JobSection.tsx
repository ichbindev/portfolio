import { useState, type ComponentType, type KeyboardEvent } from 'react';
import type { DemoId, Job } from '../types';
import CatWalk from './CatWalk';
import RegionAccess from './demos/RegionAccess';
import MoveItems from './demos/MoveItems';
import PopUps from './demos/PopUps';
import InventoryLabel from './demos/InventoryLabel';
import TestAccounts from './demos/TestAccounts';
import MobileCheckout from './demos/MobileCheckout';
import LoadRace from './demos/LoadRace';
import TranslationMemory from './demos/TranslationMemory';
import TranslationBacklog from './demos/TranslationBacklog';
import PipelineCounter from './demos/PipelineCounter';

const COMPONENTS: Record<DemoId, ComponentType> = {
  access: RegionAccess,
  items: MoveItems,
  returns: PopUps,
  label: InventoryLabel,
  accounts: TestAccounts,
  checkout: MobileCheckout,
  race: LoadRace,
  translations: TranslationMemory,
  backlog: TranslationBacklog,
  pipelines: PipelineCounter,
};

/** One job as a poster, with a tab for each result that can be tried. */
const JobSection = ({ job }: { job: Job }) => {
  const [index, setIndex] = useState(0);
  const { demos } = job;
  const hasTabs = demos.length > 1;

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const to = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: demos.length - 1,
    }[event.key];
    if (to === undefined || event.metaKey || event.ctrlKey || event.altKey)
      return;
    event.preventDefault();
    const next = (to + demos.length) % demos.length;
    setIndex(next);
    document.getElementById(`tab-${demos[next].id}`)?.focus();
  };

  return (
    <section
      className={`job job--${job.id}`}
      aria-labelledby={`${job.id}-title`}
      data-surface
    >
      <div className="job__shelf">
        <h2 id={`${job.id}-title`} data-perch>
          {job.when}
        </h2>
        {hasTabs && (
          <div
            className="job__tabs"
            role="tablist"
            aria-labelledby={`${job.id}-title`}
            tabIndex={-1}
            onKeyDown={handleKeyDown}
          >
            {demos.map(({ id, tab }, i) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-controls={`demo-${id}`}
                aria-selected={i === index}
                tabIndex={i === index ? 0 : -1}
                data-perch
                onClick={() => setIndex(i)}
              >
                {tab}
              </button>
            ))}
          </div>
        )}
        <CatWalk />
      </div>
      <div className="job__demos">
        {demos.map(({ id, headline, demoNote }, i) => {
          const Demo = COMPONENTS[id];
          return (
            <div
              key={id}
              id={`demo-${id}`}
              className={i === index ? 'job__demo is-on' : 'job__demo'}
              {...(hasTabs && {
                role: 'tabpanel',
                'aria-labelledby': `tab-${id}`,
              })}
            >
              <div className="job__top">
                <h3>{headline}</h3>
                <p>{demoNote}</p>
              </div>
              <Demo />
            </div>
          );
        })}
      </div>
      <div className="job__more">
        <div>
          <h3>
            <a href={job.link} target="_blank" rel="noreferrer">
              {job.name}
            </a>
          </h3>
          <p>{job.description}</p>
          <p className="job__tech">{job.tech.join(', ')}</p>
        </div>
        <div>
          <h3>Also at {job.name}</h3>
          <ul>
            {job.results.map((result) => (
              <li key={result}>{result}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default JobSection;
