import type { ReactNode } from 'react';

/**
 * A visible gap that only Chris can fill. Search for `<Placeholder` to find
 * them all; none should be left when this goes live.
 */
const Placeholder = ({ children }: { children: ReactNode }) => (
  <aside className="placeholder">
    <strong>Placeholder</strong>
    <p>{children}</p>
  </aside>
);

export default Placeholder;
