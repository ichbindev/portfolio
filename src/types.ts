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

export interface Job {
  id: string;
  name: string;
  link: string;
  description: string;
  results: string[];
  tech: string[];
}
