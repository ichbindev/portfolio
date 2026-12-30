/** Something Chris made or worked on outside his main jobs. */
export interface WorkItem {
  id: number;
  name: string;
  /** Omitted when the site no longer exists. */
  link?: string;
  image: string;
  description: string;
  tech: string[];
  /** Optional link to the source repository. */
  code?: string;
}

/** The text that goes with a result the visitor can try. */
export interface Demo {
  /** The result the demo is about. */
  headline: string;
  /** What the demo shows and what is real about it. */
  demoNote: string;
}

/** A job, told through results the visitor can try. */
export interface Job extends Demo {
  id: string;
  name: string;
  link: string;
  description: string;
  /** Results that have no demo. */
  results: string[];
  tech: string[];
}
