import type { Job } from '../types';

/** Newest first. Every figure here is a real result. */
const jobs: Job[] = [
  {
    id: 'tanso',
    name: 'Tanso',
    link: 'https://www.tanso.de/en',
    description:
      'Tanso helps industrial companies measure and cut their carbon emissions, keep up with ESG and packaging rules, and produce reports that hold up in an audit. I work full stack on the team that owns ESG reporting, where I set product direction and make the technical decisions, writing RFCs to get feedback and explain the why.',
    results: [
      'Built fine-grained permissions, so a user can manage just their own business units within a larger organization. Most access used to be all or nothing.',
      'Built regional reporting for companies that collect ESG data region by region. A colleague used its new report duplication on a customer call about 20 minutes after I announced it.',
      'Work on CSRD and voluntary sustainability reports, where I took over the time-critical update to the new set of ESRS datapoints. Also built a document preview tool.',
      'Started a cleanup milestone that gives tech debt its own place in each project. It began on my team and is now used across engineering.',
      'Shape how our AI coding agents work: orchestration instead of one long chat, shared skills for the patterns they follow and the tests they write, and guardrails that keep mistakes from happening twice.',
    ],
    tech: ['TypeScript', 'Next.js', 'Postgres', 'Claude', 'Cursor'],
  },
  {
    id: 'trove',
    name: 'Trove',
    link: 'https://www.trove.com/',
    description:
      'Trove builds resale and returns software for retail brands, so used and returned products get sold again instead of going to waste. I worked on the warehouse management system, the in-house device software for scanning, picking and shipping, and online storefronts for used goods.',
    results: [
      'Combined five separate pop-ups in the customer service return process into one, saving 4 minutes on each of about 200 returns a week.',
      'Built a dashboard that lets warehouse admins move up to 20,000 items at once. It used to take an engineer.',
      "Designed an inventory label around a prospective client's existing workflow, cutting warehouse integration from 8 days to 2 and helping win a high-value contract.",
      'Improved search in the in-house CRM, cutting support tickets from the customer service team by 17%.',
    ],
    tech: ['React', 'JavaScript', 'Node', 'Express', 'GraphQL', 'Postgres'],
  },
  {
    id: 'zenbusiness',
    name: 'ZenBusiness',
    link: 'https://www.zenbusiness.com/',
    description:
      'ZenBusiness helps people start, protect and run a small business. I worked on customer registration, checkout, the business dashboards, and a chat service I designed that became the main way customers talked to us. I was promoted to Staff Engineer and set technical direction for a team of 11.',
    results: [
      'Automated the creation of test accounts, giving developers across the company back more than 120 hours a week.',
      'Built the front end of an A/B test that led directly to an 8.5% increase in yearly revenue.',
      'Reworked checkout for mobile, raising conversion by 14% overall and 27% on mobile devices.',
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
  {
    id: 'cvent',
    name: 'Cvent',
    link: 'https://www.cvent.com/',
    description:
      'Cvent is an event platform for in-person, virtual and hybrid events. I worked on the custom website builder, the customer portal, and a tool for requesting one-on-one meetings.',
    results: [
      'Cut the load time of the main product from 6.4 seconds to 4.8 by running its network calls in parallel.',
      'Moved user-submitted content out of a legacy C# monolith and into a Java microservice, making retrieval 30% faster.',
      'Led the push for unit tests in a large React app, raising coverage by 32% and cutting reported bugs by 11%.',
    ],
    tech: ['React', 'JavaScript', 'Next.js', 'Java', 'C#', 'MySQL', 'Postgres'],
  },
  {
    id: 'vrbo',
    name: 'Vrbo',
    link: 'https://www.vrbo.com/',
    description:
      "Vrbo, called HomeAway when I joined, is Expedia's marketplace for vacation rentals. I worked on machine translation, image storage and serving, destination landing pages, and the service behind all of the property content.",
    results: [
      'Built a service that compares texts sentence by sentence and translates only what is new, freeing more than $750,000 for new content.',
      'Cleared a two-year translation backlog in six months, mainly by splitting the queue by language pair so the translations in demand went first.',
      'Built a content portal that let SEO writers update pages in less than half the time.',
      'Wrote pipelines that handled over 250,000 content events and 150,000 image transformations a day.',
    ],
    tech: ['Java', 'Spring', 'Mongo', 'Kafka', 'AWS', 'Scala', 'Python'],
  },
];

export default jobs;
