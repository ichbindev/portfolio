import type { SectionName } from '../types';

/** Card sections, in navigation order. */
const sections: { id: SectionName; label: string }[] = [
  { id: 'intro', label: 'Intro' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default sections;
