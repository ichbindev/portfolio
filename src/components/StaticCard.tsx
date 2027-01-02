import type { ReactNode } from 'react';
import palace from '../images/palace.webp';

/** The poster used by the standalone pages: /info, /pogo, /fc and the 404. */
const StaticCard = ({ children }: { children: ReactNode }) => (
  <div className="static-page">
    <img
      className="static-page__palace"
      src={palace}
      alt=""
      width={1920}
      height={880}
    />
    <main className="static-page__card">
      {/* A plain <a>, not a router <Link>: <head> is built per route at
          prerender time, so only a full page load brings the right title. */}
      <a href="/">Chris Mlinac</a>
      {children}
    </main>
  </div>
);

export default StaticCard;
