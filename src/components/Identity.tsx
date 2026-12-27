import type { CSSProperties, Ref } from 'react';
import avatar from '../images/avataar.svg';
import sections from '../content/sections';
import Social from './Social';
import type { SectionName } from '../types';

interface IdentityProps {
  section: SectionName;
  isOpen: boolean;
  onSelect: (section: SectionName) => void;
  /** React 19 passes `ref` as an ordinary prop to function components. */
  navRef?: Ref<HTMLElement>;
}

/** The cover of the card: who this is, and the way into each section. */
const Identity = ({ section, isOpen, onSelect, navRef }: IdentityProps) => {
  const activeIndex = sections.findIndex(({ id }) => id === section);

  return (
    <header className="identity">
      <img
        className="identity__avatar"
        src={avatar}
        alt="animated headshot of myself, a white man with brown hair and a beard, wearing a blue hoodie"
        width={88}
        height={88}
      />
      <h1>Chris Mlinac</h1>
      <p className="identity__role">Senior Software Engineer at Tanso</p>
      <p className="identity__place">Munich, Germany</p>

      <nav
        ref={navRef}
        className="identity__nav"
        aria-label="Sections"
        style={{ '--active-index': activeIndex } as CSSProperties}
      >
        <ul>
          {sections.map(({ id, label }) => (
            <li key={id}>
              <button
                type="button"
                data-section={id}
                aria-expanded={isOpen && id === section}
                aria-controls="panel"
                onClick={(event) => {
                  // The second half of a double click would close the section
                  // the first half opened. Keyboard clicks have detail 0.
                  if (event.detail < 2) onSelect(id);
                }}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="identity__footer">
        <Social />
        <p className="identity__copyright">&copy; 2026 Chris Mlinac</p>
      </div>
    </header>
  );
};

export default Identity;
