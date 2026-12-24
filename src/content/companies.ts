import cvent from '../images/companies/cvent.webp';
import trove from '../images/companies/trove.webp';
import vrbo from '../images/companies/vrbo.webp';
import zenbusiness from '../images/companies/zenbusiness.webp';
import saffronSharkLabs from '../images/companies/saffronSharkLabs.webp';
import type { WorkItem } from '../types';

const companies: WorkItem[] = [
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
    name: 'Trove Recommerce',
    description:
      'Trove runs branded resale programs, so brands can sell gently used products instead of losing them to landfill. I worked on the warehouse management software, plus admin tools for warehouse managers and customer service.',
    tech: ['React', 'JavaScript', 'Node', 'Express', 'GraphQL', 'Postgres'],
    id: 0,
  },
  {
    link: 'https://www.zenbusiness.com/',
    image: zenbusiness,
    name: 'ZenBusiness',
    description:
      'ZenBusiness helps people start and run a small business, from registration to first sale to first employee. I worked on customer registration, the business dashboards, and a custom chat tool that became the main way customers talked to us.',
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
      'Cvent is an all-in-one event management platform. I worked on the custom website builder, the customer portal, and a tool for requesting one-on-one meetings.',
    tech: ['React', 'JavaScript', 'Java', 'C#', 'Postgres'],
    id: 2,
  },
  {
    link: 'https://www.vrbo.com/',
    image: vrbo,
    name: 'Vrbo',
    description:
      'Vrbo, part of Expedia, is a marketplace for vacation rentals. I worked on machine translation, image storage and serving, destination landing pages, and the service behind all of the property content.',
    tech: ['Java', 'Spring', 'Mongo', 'Scala', 'Python'],
    id: 3,
  },
];

export default companies;
