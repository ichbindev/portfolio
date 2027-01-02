import { useEffect, useRef } from 'react';
import { startWalk } from '../lcd/walk';

/** Lets Johnny walk along the bottom of the element this is in. */
const CatWalk = () => {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const shelf = canvas.current?.parentElement;
    const poster = canvas.current?.closest('section');
    if (!canvas.current || !shelf || !poster) return;
    return startWalk(canvas.current, shelf, poster);
  }, []);

  return <canvas className="cat-walk" ref={canvas} aria-hidden="true" />;
};

export default CatWalk;
