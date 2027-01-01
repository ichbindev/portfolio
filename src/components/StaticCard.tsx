import type { ReactNode } from 'react';

/** The sheet used by the standalone pages: /info, /pogo, /fc and the 404. */
const StaticCard = ({ children }: { children: ReactNode }) => (
  <div className="static-page paper">
    <main className="static-page__card">
      {/* A plain <a>, not a router <Link>: <head> is built per route at
          prerender time, so only a full page load brings the right title. */}
      <a href="/">Chris Mlinac</a>
      {children}
    </main>
  </div>
);

export default StaticCard;
