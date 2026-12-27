import { useLayoutEffect, useRef } from 'react';
import type { ComponentType, Ref } from 'react';
import sections from '../content/sections';
import Section from './Section';
import Intro from './Intro';
import Work from './Work';
import About from './About';
import Contact from './Contact';
import type { SectionName } from '../types';

const CONTENT: Record<SectionName, ComponentType> = {
  intro: Intro,
  work: Work,
  about: About,
  contact: Contact,
};

interface PanelProps {
  /** The section to show. Kept while closing, so it does not blank mid-fold. */
  section: SectionName;
  isOpen: boolean;
  onClose: () => void;
  ref?: Ref<HTMLElement>;
}

const Panel = ({ section, isOpen, onClose, ref }: PanelProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sections share one scroller, so each has to start from the top. Left alone
  // on close, so the text does not jump while the card folds.
  useLayoutEffect(() => {
    if (isOpen && scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [section, isOpen]);

  return (
    <main ref={ref} id="panel" className="panel" inert={!isOpen}>
      <button
        type="button"
        className="panel__close icon-button"
        aria-label="Close section"
        onClick={onClose}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M3 3l12 12M15 3L3 15"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <div ref={scrollRef} className="panel__scroll">
        {sections.map(({ id, label }) => {
          const Content = CONTENT[id];
          return (
            <Section key={id} id={id} title={label} isActive={id === section}>
              <Content />
            </Section>
          );
        })}
      </div>
    </main>
  );
};

export default Panel;
