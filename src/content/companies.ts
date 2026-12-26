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
      'Tanso helps industrial companies measure and cut their carbon emissions, keep up with ESG and packaging rules, and produce reports that hold up in an audit. I work full stack, and I build the agent orchestration, skills and guardrails that help the whole engineering team ship better code with AI.',
    tech: ['TypeScript', 'Next.js', 'Postgres', 'Claude', 'Cursor'],
    id: 7,
  },
  {
    link: 'https://www.saffronsharklabs.com',
    image: saffronSharkLabs,
    name: 'Saffron Shark Labs',
    description:
      "My own consulting business, building modern web applications for startups looking to get off the ground, including an EdTech startup's first product.",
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
    tech: ['React', 'JavaScript', 'Node', 'Express', 'GraphQL', 'Postgres'],
    id: 0,
  },
  {
    link: 'https://www.zenbusiness.com/',
    image: zenbusiness,
    name: 'ZenBusiness',
    description:
      'ZenBusiness helps people start, protect and run a small business. I worked on customer registration, the business dashboards, and a custom chat tool that became the main way customers talked to us. I was promoted to Staff Engineer and led a team of six.',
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
    tech: ['React', 'JavaScript', 'Java', 'C#', 'Postgres'],
    id: 2,
  },
  {
    link: 'https://www.vrbo.com/',
    image: vrbo,
    name: 'Vrbo',
    description:
      "Vrbo, called HomeAway when I joined, is Expedia's marketplace for vacation rentals. I worked on machine translation, image storage and serving, destination landing pages, and the service behind all of the property content.",
    tech: ['Java', 'Spring', 'Mongo', 'Scala', 'Python'],
    id: 3,
  },
];

export default companies;
