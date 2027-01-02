import { useEffect, useRef } from 'react';

const LINKS = ['Work', 'Projects', 'About', 'Contact'];

/** Stays at the top, in the colours of whatever is below it. */
const SiteNav = () => {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const bar = nav.current;
      if (!bar) return;
      // A poster that was linked to starts right below the menu.
      const edge = bar.offsetHeight + 1;
      const below = [...document.querySelectorAll('[data-surface]')]
        .filter((surface) => surface.getBoundingClientRect().top <= edge)
        .at(-1);
      if (!below) return;
      const style = getComputedStyle(below);
      // The hero starts behind the menu, and changes colour by itself.
      const isHero = below.matches('.hero');
      bar.style.setProperty(
        '--paper',
        isHero ? 'transparent' : style.getPropertyValue('--paper')
      );
      bar.style.setProperty('--ink', style.getPropertyValue('--ink'));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <nav className="site-nav" aria-label="Main" ref={nav}>
      <ul>
        {LINKS.map((name) => (
          <li key={name}>
            <a href={`#${name.toLowerCase()}`}>{name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default SiteNav;
