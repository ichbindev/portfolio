import type { ReactNode } from 'react';
import avatar from '../images/avataar.svg';

/** The card used by the standalone pages: /info, /pogo, /fc and the 404. */
const StaticCard = ({ children }: { children: ReactNode }) => (
  <main className="static-card">
    {/* A plain <a>, not a router <Link>: <head> is built per route at
        prerender time, so only a full page load brings the right title. */}
    <a className="static-card__cover" href="/">
      <img src={avatar} alt="" width={56} height={56} />
      Chris Mlinac
    </a>
    <div className="static-card__body">{children}</div>
  </main>
);

export default StaticCard;
