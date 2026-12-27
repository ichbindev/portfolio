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

/** A job, told through one result the visitor can try. */
export interface Job {
  id: string;
  name: string;
  link: string;
  /** The result the demo is about. */
  headline: string;
  /** What the demo shows and what is real about it. */
  demoNote: string;
  description: string;
  /** Results other than the one in the demo. */
  results: string[];
  tech: string[];
}
