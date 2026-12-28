import { useEffect, useRef, type ReactNode } from 'react';
import story from '../content/story';
import type { SceneName } from '../lcd/scenes';
import { startStage } from '../lcd/stage';
import Placeholder from './Placeholder';

const Scene = ({
  name,
  children,
}: {
  name: SceneName;
  children: ReactNode;
}) => (
  <section className={`scene scene--${name}`} data-scene={name}>
    <div className="scene__pin">
      <div className="scene__text">{children}</div>
      {/* Marks the spot where the LCD behind the page draws. */}
      <div className="scene__art" />
    </div>
  </section>
);

/** The part that plays on the LCD: who Chris is, then the jobs backwards. */
const Story = () => {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!root.current || !canvas.current) return;
    return startStage(canvas.current, root.current);
  }, []);

  return (
    <div className="story" ref={root}>
      <div className="story__glass" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <section className="scene scene--hero" data-scene="hero">
        <div className="scene__pin">
          <nav aria-label="Main">
            <ul>
              <li>
                <a href="#resume">Résumé</a>
              </li>
              <li>
                <a href="#projects">Projects</a>
              </li>
              <li>
                <a href="#about">About</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>
          </nav>
          {/* The LCD plots the name over this, so it is only see-through. */}
          <h1 className="scene__art">Chris Mlinac</h1>
          <div className="scene__text">
            <p className="scene__headline">
              I'm a product engineer in Munich. I find the slow, fiddly parts of
              people's work and take them out.
            </p>
          </div>
        </div>
      </section>
      {story.map(({ scene, company, headline, text }) => (
        <Scene key={scene} name={scene}>
          <p className="scene__company">{company}</p>
          <h2>{headline}</h2>
          <p>{text}</p>
          {scene === 'tanso' && (
            <Placeholder>
              Which Tanso result can we show here? One number with a before and
              an after is enough to animate.
            </Placeholder>
          )}
        </Scene>
      ))}
    </div>
  );
};

export default Story;
