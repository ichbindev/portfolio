import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import story from '../content/story';
import { startStage, type Stage } from '../lcd/stage';
import Placeholder from './Placeholder';

/** How far a finger has to go sideways to turn the page, in CSS pixels. */
const SWIPE = 48;

/** Zoomed in with two fingers, when one finger moves around the page. */
const isZoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;

/**
 * The part that plays on the LCD: who Chris is, then the jobs backwards. One
 * screen, worked by the keys below it. `onEnd` is for the Next after the last.
 */
const Story = ({ onEnd }: { onEnd: () => void }) => {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const hadFocus = useRef(false);
  const stage = useRef<Stage>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  /** 0 is the hero, 1 the first chapter. */
  const [index, setIndex] = useState(0);
  const [played, setPlayed] = useState(false);
  const chapter = index > 0 ? story[index - 1] : null;
  const isLast = index === story.length;

  useEffect(() => {
    if (!root.current || !canvas.current) return;
    stage.current = startStage(canvas.current, root.current);
    return () => stage.current?.stop();
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    const update = () =>
      root.current?.toggleAttribute('data-zoomed', isZoomed());
    update();
    viewport?.addEventListener('resize', update);
    return () => viewport?.removeEventListener('resize', update);
  }, []);

  // Not every scene has every key, so the focused one may have just gone.
  useLayoutEffect(() => {
    if (hadFocus.current && !row.current?.contains(document.activeElement))
      next.current?.focus({ preventScroll: true });
    hadFocus.current = false;
  }, [index]);

  const goTo = (to: number) => {
    if (to < 0) return;
    if (to > story.length) {
      onEnd();
      return;
    }
    hadFocus.current = Boolean(row.current?.contains(document.activeElement));
    setIndex(to);
    setPlayed(false);
    stage.current?.show(to ? story[to - 1].scene : 'hero');
    // With large text a scene can be taller than the window.
    if (root.current && root.current.getBoundingClientRect().top < 0)
      root.current.scrollIntoView({ behavior: 'instant' });
  };

  const play = () => {
    setPlayed(true);
    stage.current?.play();
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step || event.metaKey || event.ctrlKey || event.altKey) return;
      // Shift and an arrow select text.
      if (event.shiftKey) return;
      // Only while the story is what the visitor is looking at.
      const { top } = root.current?.getBoundingClientRect() ?? { top: 0 };
      if (top < -window.innerHeight / 2) return;
      if ((event.target as Element).closest?.('.calculator, input, textarea'))
        return;
      goTo(index + step);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handlePointerDown = (event: PointerEvent) => {
    swipe.current =
      event.pointerType === 'touch' && event.isPrimary && !isZoomed()
        ? { x: event.clientX, y: event.clientY }
        : null;
  };
  const handlePointerUp = (event: PointerEvent) => {
    if (!swipe.current || !event.isPrimary) return;
    const x = event.clientX - swipe.current.x;
    const y = event.clientY - swipe.current.y;
    swipe.current = null;
    if (Math.abs(x) > SWIPE && Math.abs(x) > Math.abs(y) * 1.5)
      goTo(index + (x < 0 ? 1 : -1));
  };

  const sceneClass = (name: string, at: number) =>
    `scene scene--${name}${at === index ? ' is-on' : ''}`;

  let nextLabel = 'Next';
  if (!chapter) nextLabel = 'Start';
  else if (isLast) nextLabel = 'Zoom out';
  // The key to press next stands out: first play the scene, then go on.
  const isWaiting = Boolean(chapter?.action) && !played;

  return (
    <div
      className="story"
      id="start"
      ref={root}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        // The browser took over, because the finger is scrolling.
        swipe.current = null;
      }}
    >
      <div className="story__glass" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <section className={sceneClass('hero', 0)} data-scene="hero">
        {/* The LCD plots the name over this, so it is only see-through. */}
        <h1 className="scene__art">Chris Mlinac</h1>
        <div className="scene__text">
          <p className="scene__headline">
            I'm a product engineer in Munich. I find the slow, fiddly parts of
            people's work and take them out.
          </p>
        </div>
      </section>
      {story.map(({ scene, company, headline, text }, i) => (
        <section
          key={scene}
          className={sceneClass(scene, i + 1)}
          data-scene={scene}
        >
          <div className="scene__text">
            <p className="scene__company">{company}</p>
            <h2>{headline}</h2>
            <p>{text}</p>
            {scene === 'tanso' && (
              <Placeholder>
                Which Tanso result can we show here? One number with a before
                and an after is enough to animate.
              </Placeholder>
            )}
          </div>
          {/* Marks the spot where the LCD behind the page draws. */}
          <div className="scene__art" />
        </section>
      ))}

      <div className="story__keys" role="group" aria-label="Story">
        <div className="story__progress" aria-hidden="true">
          {[null, ...story].map((_, i) => (
            <span key={i} className={i <= index ? 'is-done' : undefined} />
          ))}
        </div>
        <div className="story__row" ref={row}>
          {chapter && (
            <button
              key="back"
              type="button"
              className="softkey softkey--back"
              aria-label="Back"
              onClick={() => goTo(index - 1)}
            >
              ‹
            </button>
          )}
          {chapter?.action && (
            <button
              key="play"
              type="button"
              className={`softkey ${isWaiting ? 'softkey--main' : ''}`}
              onClick={play}
            >
              {played ? 'Play again' : chapter.action}
            </button>
          )}
          <button
            key="next"
            ref={next}
            type="button"
            className={`softkey softkey--next ${isWaiting ? '' : 'softkey--main'}`}
            onClick={() => goTo(index + 1)}
          >
            {nextLabel} <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>
      <p className="visually-hidden" role="status">
        {chapter &&
          `${index} of ${story.length}. ${chapter.company}: ${chapter.headline} ${chapter.text}`}
      </p>
    </div>
  );
};

export default Story;
