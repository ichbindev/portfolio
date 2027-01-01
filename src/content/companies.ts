import cvent from '../images/companies/cvent.webp';
import tanso from '../images/companies/tanso.webp';
import trove from '../images/companies/trove.webp';
import vrbo from '../images/companies/vrbo.webp';
import zenbusiness from '../images/companies/zenbusiness.webp';
import saffronSharkLabs from '../images/companies/saffronSharkLabs.webp';
import type { WorkItem } from '../types';

const companies: WorkItem[] = [
  {
    link: 'https://www.tanso.de/en',
    image: tanso,
    name: 'Tanso',
    description:
      'Tanso helps industrial companies measure and cut their carbon emissions, keep up with ESG and packaging rules, and produce reports that hold up in an audit. I work full stack on the team that owns ESG reporting, where I set product direction and make the technical decisions, writing RFCs to get feedback and explain the why.',
    highlights: [
      'Built fine-grained permissions, so a user can manage just their own business units within a larger organization. Most access used to be all or nothing.',
      'Built regional reporting for companies that collect ESG data region by region. A colleague used its new report duplication on a customer call about 20 minutes after I announced it.',
      'Work on CSRD and voluntary sustainability reports, where I took over the time-critical update to the new set of ESRS datapoints. Also built a document preview tool.',
      'Started a cleanup milestone that gives tech debt its own place in each project. It began on my team and is now used across engineering.',
      'Shape how our AI coding agents work: orchestration instead of one long chat, shared skills for the patterns they follow and the tests they write, and guardrails that keep mistakes from happening twice.',
    ],
    tech: ['TypeScript', 'Next.js', 'Postgres', 'Claude', 'Cursor'],
    id: 7,
  },
  {
    link: 'https://www.saffronsharklabs.com',
    image: saffronSharkLabs,
    name: 'Saffron Shark Labs',
    description:
      "My own consulting business. I advise founders of early-stage startups on product and technology, then design and build the web applications they need, including an EdTech startup's first product.",
    tech: [
      'Next.js',
      'TypeScript',
      'React',
      'Tailwind',
      'Postgres',
      'Vercel',
      'Supabase',
    ],
    id: 6,
  },
  {
    link: 'https://www.trove.com/',
    image: trove,
    name: 'Trove',
    description:
      'Trove builds resale and returns software for retail brands, so used and returned products get sold again instead of going to waste. I worked on the warehouse management system, the in-house device software for scanning, picking and shipping, and online storefronts for used goods.',
    highlights: [
      "Designed an inventory label around a prospective client's existing workflow, cutting warehouse integration from 8 days to 2 and helping win a high-value contract.",
      'Built a dashboard that lets warehouse admins move up to 20,000 items at a time, a job that used to need an engineer.',
      'Combined five separate pop-ups in the customer service return process into one, saving 4 minutes on each of about 200 returns a week.',
      'Improved search in the in-house CRM, cutting support tickets from the customer service team by 17%.',
    ],
    tech: ['React', 'JavaScript', 'Node', 'Express', 'GraphQL', 'Postgres'],
    id: 0,
  },
  {
    link: 'https://www.zenbusiness.com/',
    image: zenbusiness,
    name: 'ZenBusiness',
    description:
      'ZenBusiness helps people start, protect and run a small business. I worked on customer registration, checkout, the business dashboards, and a chat service I designed that came to handle 54% of user interactions. I was promoted to Staff Engineer, was tech lead for a team of 11, and later managed five engineers.',
    highlights: [
      'Built the front end of an A/B test that led directly to an 8.5% increase in yearly revenue.',
      'Reworked checkout for mobile, raising conversion by 14% overall and 27% on mobile devices.',
      'Automated the creation of test accounts, giving developers across the company back more than 120 hours a week.',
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
    id: 1,
  },
  {
    link: 'https://www.cvent.com/',
    image: cvent,
    name: 'Cvent',
    description:
      'Cvent is an event platform for in-person, virtual and hybrid events. I worked on the custom website builder, the customer portal, and a tool for requesting one-on-one meetings.',
    highlights: [
      "Cut our main product's page load time by 25%, from 6.4 to 4.8 seconds, by running network calls in parallel.",
      'Moved user-submitted content out of a legacy C# monolith and into a Java microservice, making retrieval 30% faster.',
      'Led the push for unit tests in a large React app, raising coverage by 32% and cutting reported bugs by 11%.',
    ],
    tech: ['React', 'JavaScript', 'Next.js', 'Java', 'C#', 'MySQL', 'Postgres'],
    id: 2,
  },
  {
    link: 'https://www.vrbo.com/',
    image: vrbo,
    name: 'Vrbo',
    description:
      "Vrbo, called HomeAway when I joined, is Expedia's marketplace for vacation rentals. I worked on machine translation, image storage and serving, destination landing pages, and the service behind all of the property content.",
    highlights: [
      'Built a translation memory service that stopped us paying for the same translation twice, freeing over $750,000 for new content.',
      'Cleared a two-year translation backlog in six months by changing how the work was prioritized.',
      'Built a content portal that let SEO writers update pages in less than half the time.',
      'Wrote pipelines that handled over 250,000 content events and 150,000 image transformations a day.',
    ],
    tech: ['Java', 'Spring', 'Mongo', 'Kafka', 'AWS', 'Scala', 'Python'],
    id: 3,
  },
];

export default companies;
