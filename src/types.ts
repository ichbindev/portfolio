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

export type DemoId =
  | 'access'
  | 'items'
  | 'returns'
  | 'label'
  | 'accounts'
  | 'checkout'
  | 'race'
  | 'translations'
  | 'backlog'
  | 'pipelines';

/** The text that goes with a result the visitor can try. */
export interface Demo {
  id: DemoId;
  /** A few words for its tab. */
  tab: string;
  /** The result the demo is about. */
  headline: string;
  /** What the demo shows and what is real about it. */
  demoNote: string;
}

/** A job, told through results the visitor can try. */
export interface Job {
  id: string;
  name: string;
  /** The heading of its poster. */
  when: string;
  link: string;
  /** The first one is what the poster opens with. */
  demos: [Demo, ...Demo[]];
  description: string;
  /** Results that have no demo. */
  results: string[];
  tech: string[];
}
