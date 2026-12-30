import type { SceneName } from '../lcd/scenes';

export interface Chapter {
  scene: Exclude<SceneName, 'hero'>;
  company: string;
  headline: string;
  text: string;
  /** What the key that plays the scene says. */
  action?: string;
}

/** The career backwards, one result at a time. All figures are real. */
const story: Chapter[] = [
  {
    scene: 'tanso',
    company: 'Now, at Tanso',
    headline: 'The keys to your region, not the whole company.',
    text: 'I work on ESG reporting for industrial companies. Most access used to be all or nothing, so I built permissions that let someone manage just their own business units. The company is made up.',
    action: 'Lock the rest',
  },
  {
    scene: 'returns',
    company: 'At Trove',
    headline: 'Five pop-\u2060ups became one form.',
    text: 'That saved customer service 4 minutes on each of about 200 returns a week.',
    action: 'Combine them',
  },
  {
    scene: 'items',
    company: 'Also at Trove',
    headline: 'Move 20,000 things at once.',
    text: 'It used to take an engineer. Now warehouse admins do it themselves. Each pixel here is one item, and there really are 20,000.',
    action: 'Move them all',
  },
  {
    scene: 'label',
    company: 'Also at Trove',
    headline: 'Eight days of setup, down to two.',
    text: 'We wanted a new client, but not to retrain their warehouse. So I designed a label with their own batch and part numbers and their bar code format. They kept their process, and it helped win the contract. The item is made up.',
    action: 'Print the label',
  },
  {
    scene: 'accounts',
    company: 'At ZenBusiness',
    headline: '120 hours a week, back.',
    text: 'I automated the creation of test accounts for developers across the company. That is how much time they got back.',
    action: 'Make accounts',
  },
  {
    scene: 'checkout',
    company: 'Also at ZenBusiness',
    headline: '27% more people pay on their phones.',
    text: 'Of every 100 people checking out on a phone, about 20 finished. I reworked checkout for mobile, and it became a little over 25.',
    action: 'Rework it',
  },
  {
    scene: 'race',
    company: 'At Cvent',
    headline: 'Feel 1.6 seconds.',
    text: 'The main product took 6.4 seconds to load, because its network calls waited for each other. Run together, 4.8. The cats race in real time. How long each call takes is my illustration.',
    action: 'Race',
  },
  {
    scene: 'translations',
    company: 'At Vrbo',
    headline: 'Never pay for the same sentence twice.',
    text: 'We paid by the character, and one new sentence meant translating the whole paragraph again. My service compares the sentences and sends only the new ones, which freed more than $750,000 for new content. The listing is made up.',
    action: 'Add a sentence',
  },
  {
    scene: 'backlog',
    company: 'Also at Vrbo',
    headline: 'Two years of waiting, gone in six months.',
    text: 'Translations into 14 languages shared one queue, so French to English waited behind Russian to Portuguese. I split it by language pair, and the ones in demand got through months sooner. Paying only for new sentences and better budgeting did the rest.',
    action: 'Split it up',
  },
  {
    scene: 'pipelines',
    company: 'Also at Vrbo',
    headline: 'Nearly five a second, all day.',
    text: 'My pipelines handled over 250,000 content events and 150,000 image transformations a day. This is what they would have done since you opened this page.',
  },
];

export default story;
