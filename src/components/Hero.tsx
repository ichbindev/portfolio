import { useEffect, useRef } from 'react';
import palace from '../images/palace.webp';
import palaceNarrow from '../images/palace-narrow.webp';
import { startHero } from '../lcd/hero';

/** A poster that starts out as the screen of a calculator. */
const Hero = () => {
  const hero = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!hero.current || !canvas.current) return;
    return startHero(canvas.current, hero.current);
  }, []);

  return (
    <header className="hero" ref={hero} data-surface>
      <h1>Chris Mlinac</h1>
      <picture>
        <source media="(max-width: 45em)" srcSet={palaceNarrow} />
        <img
          className="hero__palace"
          src={palace}
          alt="Nymphenburg Palace in Munich, in flat poster colors"
          width={1920}
          height={880}
        />
      </picture>
      <canvas className="hero__lcd" ref={canvas} aria-hidden="true" />
      <div className="hero__intro">
        <p>
          I'm a product engineer in Munich. I find the slow, fiddly parts of
          people's work and take them out.
        </p>
        <p>
          The demos on this page are real results, rebuilt small enough to try.
          The details inside them are made up.{' '}
          <span className="hero__hint">
            Press the picture to see where it all started.
          </span>
        </p>
      </div>
    </header>
  );
};

export default Hero;
