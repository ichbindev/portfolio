import type { ReactNode } from 'react';
import type { Demo } from '../types';

interface ExtraDemoProps {
  demo: Demo;
  children: ReactNode;
}

/** One more result from the same job, below its main one. */
const ExtraDemo = ({ demo, children }: ExtraDemoProps) => (
  <div className="job__extra">
    <div className="job__top">
      <h3>{demo.headline}</h3>
      <p className="job__note">{demo.demoNote}</p>
    </div>
    {children}
  </div>
);

export default ExtraDemo;
