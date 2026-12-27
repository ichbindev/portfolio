/** The sections that open inside the card. */
export type SectionName = 'intro' | 'work' | 'about' | 'contact';

/** An entry in either the "Companies" or "Projects" list. */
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
