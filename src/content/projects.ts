import esistblog from '../images/projects/esistblog.webp';
import fiveStarProspects from '../images/projects/fiveStarProspects.webp';
import psych from '../images/projects/psych.webp';
import trainmethod from '../images/projects/trainmethod.webp';
import newtritious from '../images/projects/newtritious.webp';
import whichCat from '../images/projects/whichCat.webp';
import saffronSharkLabs from '../images/companies/saffronSharkLabs.webp';
import type { WorkItem } from '../types';

const projects: WorkItem[] = [
  {
    link: 'https://www.saffronsharklabs.com',
    image: saffronSharkLabs,
    name: 'SSL Marketing Site',
    description:
      'The marketing site for my consulting business. I chose Astro for its speed and flexibility, and for the chance to learn something new.',
    code: 'https://github.com/ichbindev/saffron-shark-labs',
    tech: ['Astro', 'TypeScript', 'Web Components'],
    id: 6,
  },
  {
    link: 'https://github.com/newtritious/Newtritious',
    image: newtritious,
    name: 'Newtritious',
    description:
      'An app for searching, saving and sharing recipes. I mentored the six bootcamp graduates who wrote most of it, with detailed code reviews, weekly planning and regular standups, and coached three of them into full-time developer jobs. The app is retired, but the code lives on.',
    code: 'https://github.com/newtritious/Newtritious',
    tech: ['React', 'JavaScript', 'Node', 'Express', 'Mongo'],
    id: 0,
  },
  {
    link: 'https://github.com/ichbindev/joglogs/',
    image: trainmethod,
    name: 'trainmethod',
    description:
      'Built a custom running schedule for your race, from a casual 5k to a competitive marathon, based on your current activity and race date. The app is retired and the public algorithm is deliberately simplified: one of our collaborators used the real one in his coaching business.',
    code: 'https://github.com/ichbindev/joglogs/',
    tech: ['React', 'JavaScript', 'Node', 'Express', 'MySQL'],
    id: 1,
  },
  {
    link: 'https://github.com/ichbindev/whichCat.js/blob/master/README.md',
    image: whichCat,
    name: 'whichCat',
    description:
      'An iOS app that tells my cats apart. I trained the first model in Python and TensorFlow on my own photos, built a better one with Teachable Machine, tested it live in the browser, then put it on a phone. It even recognized a painting of one of them.',
    code: 'https://github.com/ichbindev/whichCat.js',
    tech: [
      'AI',
      'Swift',
      'iOS',
      'TensorFlow Lite',
      'TensorFlow.js',
      'Machine Learning',
      'Image Classification',
    ],
    id: 2,
  },
  {
    link: 'https://ichbindev.github.io/Psych/',
    image: psych,
    name: 'Psych',
    description:
      'A memory game based on the TV show Psych. Click all nine characters exactly once. Get it wrong and you get a sassy quote and start over.',
    code: 'https://github.com/ichbindev/Psych',
    tech: ['React', 'JavaScript', 'CSS'],
    id: 3,
  },
  {
    link: 'https://github.com/ichbindev/ichbindev/',
    image: esistblog,
    name: 'ichbindev blog',
    description:
      'A bare-bones blog I built from scratch to try out Gatsby, Tailwind and react-dnd, and to write up my 100 days of code.',
    code: 'https://github.com/ichbindev/ichbindev/',
    tech: ['React', 'JavaScript', 'GraphQL', 'Gatsby', 'Tailwind'],
    id: 4,
  },
  {
    image: fiveStarProspects,
    name: 'FiveStar Prospects',
    description:
      "A recruiting tool, certified by the NCAA for the 2021-2022 college football season, that helped coaches find under-the-radar players. Athletes shared stats and highlight reels, and coaches searched by position, measurables, school and graduation year. I got it running and through the NCAA's privacy and security requirements. The owner has since retired it.",
    tech: ['JavaScript', 'jQuery', 'Node', 'Express', 'MySQL'],
    id: 5,
  },
];

export default projects;
