import type { SceneName } from '../lcd/scenes';

export interface Chapter {
  scene: Exclude<SceneName, 'hero'>;
  company: string;
  headline: string;
  text: string;
}

/** The career backwards, one result at a time. All figures are real. */
const story: Chapter[] = [
  {
    scene: 'tanso',
    company: 'Now, at Tanso',
    headline: 'Carbon accounting for manufacturers.',
    text: 'I work full stack, and I build the agent orchestration, skills and guardrails that help the whole engineering team ship better code with AI.',
  },
  {
    scene: 'returns',
    company: 'At Trove',
    headline: 'Five pop-\u2060ups became one form.',
    text: 'That saved customer service 4 minutes on each of about 200 returns a week.',
  },
  {
    scene: 'items',
    company: 'Also at Trove',
    headline: 'Move 20,000 things at once.',
    text: 'It used to take an engineer. Now warehouse admins do it themselves. Each pixel here is one item, and there really are 20,000.',
  },
  {
    scene: 'accounts',
    company: 'At ZenBusiness',
    headline: '120 hours a week, back.',
    text: 'I automated the creation of test accounts for developers across the company. That is how much time they got back.',
  },
  {
    scene: 'race',
    company: 'At Cvent',
    headline: 'Feel 1.6 seconds.',
    text: 'The main product took 6.4 seconds to load, because its network calls waited for each other. Run together, 4.8. The cats race in real time. How long each call takes is my illustration.',
  },
  {
    scene: 'translations',
    company: 'At Vrbo',
    headline: 'Never pay for the same sentence twice.',
    text: 'We kept buying translations we already had. The service I built remembers them, which freed more than $750,000 for new content. These listings are made up.',
  },
];

export default story;
