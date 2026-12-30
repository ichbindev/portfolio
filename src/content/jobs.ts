import type { Demo, Job } from '../types';

type JobId = 'tanso' | 'trove' | 'zenbusiness' | 'cvent' | 'vrbo';

/** Every figure here is a real result. Demo details that are not say so. */
const jobs: Record<JobId, Job> = {
  tanso: {
    id: 'tanso',
    name: 'Tanso',
    link: 'https://www.tanso.de/en',
    headline: 'The keys to your region, not the whole company.',
    demoNote:
      'Right now I work on ESG reporting for industrial companies. Most access used to be all or nothing, so I built permissions that let someone manage just their own business units. The company here is made up.',
    description:
      'Tanso helps industrial companies measure and cut their carbon emissions, keep up with ESG and packaging rules, and produce reports that hold up in an audit. I work full stack on the team that owns ESG reporting, where I set product direction and make the technical decisions, writing RFCs to get feedback and explain the why.',
    results: [
      'Built regional reporting for companies that collect ESG data region by region. A colleague used its new report duplication on a customer call about 20 minutes after I announced it.',
      'Work on CSRD and voluntary sustainability reports, where I took over the time-critical update to the new set of ESRS datapoints. Also built a document preview tool.',
      'Started a cleanup milestone that gives tech debt its own place in each project. It began on my team and is now used across engineering.',
      'Shape how our AI coding agents work: orchestration instead of one long chat, shared skills for the patterns they follow and the tests they write, and guardrails that keep mistakes from happening twice.',
    ],
    tech: ['TypeScript', 'Next.js', 'Postgres', 'Claude', 'Cursor'],
  },
  trove: {
    id: 'trove',
    name: 'Trove',
    link: 'https://www.trove.com/',
    headline: 'Move 20,000 things at once.',
    demoNote:
      'Bulk moves between warehouses used to need an engineer. I built a dashboard that lets the warehouse admins do it themselves. Every dot is one item, and there really are 20,000 of them.',
    description:
      'Trove builds resale and returns software for retail brands, so used and returned products get sold again instead of going to waste. I worked on the warehouse management system, the in-house device software for scanning, picking and shipping, and online storefronts for used goods.',
    results: [
      'Improved search in the in-house CRM, cutting support tickets from the customer service team by 17%.',
      'Combined five separate pop-ups in the customer service return process into one. That is the demo at the top of this page.',
    ],
    tech: ['React', 'JavaScript', 'Node', 'Express', 'GraphQL', 'Postgres'],
  },
  zenbusiness: {
    id: 'zenbusiness',
    name: 'ZenBusiness',
    link: 'https://www.zenbusiness.com/',
    headline: '120 hours a week, back.',
    demoNote:
      'I automated the creation of test accounts, which gave developers across the company back more than 120 hours a week. The businesses here are made up.',
    description:
      'ZenBusiness helps people start, protect and run a small business. I worked on customer registration, checkout, the business dashboards, and a chat service I designed that became the main way customers talked to us. I was promoted to Staff Engineer and set technical direction for a team of 11.',
    results: [
      'Built the front end of an A/B test that led directly to an 8.5% increase in yearly revenue.',
      'Made more than 15 payment pages PCI compliant with Stripe, a month ahead of schedule. The work passed investor due diligence for our Series C.',
    ],
    tech: [
      'React',
      'JavaScript',
      'Node',
      'GraphQL',
      'Python',
      'TypeScript',
      'Postgres',
    ],
  },
  cvent: {
    id: 'cvent',
    name: 'Cvent',
    link: 'https://www.cvent.com/',
    headline: 'Feel 1.6 seconds.',
    demoNote:
      'Our main product took 6.4 seconds to load. Its network calls waited for each other, so I made them run together and it took 4.8. The totals are real and run in real time. The length of each call is my illustration.',
    description:
      'Cvent is an event platform for in-person, virtual and hybrid events. I worked on the custom website builder, the customer portal, and a tool for requesting one-on-one meetings.',
    results: [
      'Moved user-submitted content out of a legacy C# monolith and into a Java microservice, making retrieval 30% faster.',
      'Led the push for unit tests in a large React app, raising coverage by 32% and cutting reported bugs by 11%.',
    ],
    tech: ['React', 'JavaScript', 'Next.js', 'Java', 'C#', 'MySQL', 'Postgres'],
  },
  vrbo: {
    id: 'vrbo',
    name: 'Vrbo',
    link: 'https://www.vrbo.com/',
    headline: 'Never pay for the same sentence twice.',
    demoNote:
      'We paid by the character, and one new sentence meant translating the whole paragraph again. My service compares the sentences and sends only the new ones, which freed more than $750,000 for new content. The listing is an example.',
    description:
      "Vrbo, called HomeAway when I joined, is Expedia's marketplace for vacation rentals. I worked on machine translation, image storage and serving, destination landing pages, and the service behind all of the property content.",
    results: [
      'Built a content portal that let SEO writers update pages in less than half the time.',
    ],
    tech: ['Java', 'Spring', 'Mongo', 'Kafka', 'AWS', 'Scala', 'Python'],
  },
};

/** Further results with a demo of their own, below the main one of their job. */
export const extras = {
  label: {
    headline: 'Eight days of setup, down to two.',
    demoNote:
      'We wanted a new client, but not to retrain their warehouse. So I designed an inventory label with their own batch and part numbers and their bar code format. They kept their process, and it helped win a high-value contract. The item is made up.',
  },
  checkout: {
    headline: '27% more people pay on their phones.',
    demoNote:
      'Of every 100 people checking out on a phone, about 20 finished. I reworked checkout for mobile, and it became a little over 25. Across all devices, conversion went up 14%.',
  },
  backlog: {
    headline: 'Two years of waiting, gone in six months.',
    demoNote:
      'Translations into 14 languages shared one queue, so French to English waited behind Russian to Portuguese. I split it by language pair, and the ones in demand got through months sooner. Paying only for new sentences and better budgeting did the rest. The queue is an example.',
  },
  pipelines: {
    headline: 'Nearly five a second, all day.',
    demoNote:
      'I wrote pipelines that handled over 250,000 content events and 150,000 image transformations a day. This is what they would have done since you opened this page.',
  },
} satisfies Record<string, Demo>;

export default jobs;
