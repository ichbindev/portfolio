import type { ComponentType, SVGProps } from 'react';
import { GitHubIcon, LinkedInIcon, TwitterIcon } from './icons/BrandIcons';

const LINKS: {
  href: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}[] = [
  {
    href: 'https://twitter.com/ichbindev',
    label: 'Twitter',
    Icon: TwitterIcon,
  },
  {
    href: 'https://linkedin.com/in/cmlinac',
    label: 'LinkedIn',
    Icon: LinkedInIcon,
  },
  { href: 'https://github.com/ichbindev', label: 'GitHub', Icon: GitHubIcon },
];

const Social = () => (
  <ul className="icons" style={{ margin: 0 }}>
    {LINKS.map(({ href, label, Icon }) => (
      <li key={label}>
        <a href={href} className="icon" aria-label={label}>
          <Icon />
        </a>
      </li>
    ))}
  </ul>
);

export default Social;
