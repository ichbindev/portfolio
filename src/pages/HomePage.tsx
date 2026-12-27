import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import Layout from '../components/Layout';
import Identity from '../components/Identity';
import Panel from '../components/Panel';
import type { SectionName } from '../types';

interface HomePageProps {
  /** Opens straight to this section, used by the /contact route. */
  section?: SectionName;
}

/**
 * The card. All motion lives in the stylesheet: this only decides which section
 * is selected and whether the card is open.
 *
 * Both are seeded from the prop, so /contact is prerendered already open.
 * App.tsx gives / and /contact distinct keys so that moving between them
 * remounts rather than reusing one instance with stale state.
 */
const HomePage = ({ section: initialSection }: HomePageProps) => {
  const [section, setSection] = useState<SectionName>(
    initialSection ?? 'intro'
  );
  const [isOpen, setIsOpen] = useState(Boolean(initialSection));

  const shellRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  /**
   * Set by the handlers and spent by the effect below, so that focus follows a
   * visitor's action but never moves on page load.
   */
  const shouldMoveFocus = useRef(false);

  const pressStartedOutside = useRef(false);

  const close = useCallback(() => {
    shouldMoveFocus.current = true;
    setIsOpen(false);
  }, []);

  const select = (next: SectionName) => {
    if (isOpen && next === section) {
      close();
      return;
    }
    shouldMoveFocus.current = true;
    setSection(next);
    setIsOpen(true);
  };

  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    shouldMoveFocus.current = false;

    const target = isOpen
      ? panelRef.current?.querySelector<HTMLElement>(`#${section}-title`)
      : navRef.current?.querySelector<HTMLElement>(
          `[data-section="${section}"]`
        );
    // The target may still be sliding in; scrolling to it would fight that.
    target?.focus({ preventScroll: true });
  }, [isOpen, section]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, close]);

  const isOutsideCard = (target: EventTarget) =>
    !shellRef.current?.contains(target as Node);

  /**
   * Closes on a click around the card. It listens on an element because iOS
   * Safari sends nothing to the document for a tap on plain content. A drag,
   * such as selecting text, also ends in a click on the shared ancestor, so the
   * press has to have started outside too.
   */
  const handleClick = (event: MouseEvent) => {
    const startedOutside = pressStartedOutside.current;
    pressStartedOutside.current = false;
    if (isOpen && startedOutside && isOutsideCard(event.target)) close();
  };

  return (
    <Layout
      isOpen={isOpen}
      onPointerDown={(event) => {
        pressStartedOutside.current = isOutsideCard(event.target);
      }}
      onClick={handleClick}
    >
      <div ref={shellRef} className="shell">
        <Identity
          navRef={navRef}
          section={section}
          isOpen={isOpen}
          onSelect={select}
        />
        <Panel
          ref={panelRef}
          section={section}
          isOpen={isOpen}
          onClose={close}
        />
      </div>
    </Layout>
  );
};

export default HomePage;
