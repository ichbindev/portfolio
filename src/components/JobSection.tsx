import type { ReactNode } from 'react';
import type { Job } from '../types';

interface JobSectionProps {
  job: Job;
  /** The demo of the headline result. */
  children: ReactNode;
  /** Demos of other results, as `ExtraDemo`s. */
  more?: ReactNode;
}

const JobSection = ({ job, children, more }: JobSectionProps) => (
  <section className={`job job--${job.id}`} aria-labelledby={`${job.id}-title`}>
    <div className="job__top">
      <h2 id={`${job.id}-title`}>{job.headline}</h2>
      <p className="job__note">{job.demoNote}</p>
    </div>
    <div className="job__demo">{children}</div>
    {more}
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
      {job.results.length > 0 && (
        <div>
          <h3>Also at {job.name}</h3>
          <ul>
            {job.results.map((result) => (
              <li key={result}>{result}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  </section>
);

export default JobSection;
