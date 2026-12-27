import type { ReactNode } from 'react';
import type { SectionName } from '../types';

interface SectionProps {
  id: SectionName;
  title: string;
  isActive: boolean;
  children: ReactNode;
}

/**
 * One section of the panel. Inactive sections stay mounted but `hidden`: their
 * text ships in the prerendered HTML, and a half-written contact message
 * survives a look at another section.
 */
const Section = ({ id, title, isActive, children }: SectionProps) => (
  <section
    id={id}
    className="section"
    aria-labelledby={`${id}-title`}
    hidden={!isActive}
  >
    <h2 id={`${id}-title`} className="section__title" tabIndex={-1}>
      {title}
    </h2>
    <div className="section__body">{children}</div>
  </section>
);

export default Section;
