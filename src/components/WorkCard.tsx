import { GitHubIcon } from './icons/BrandIcons';
import type { WorkItem } from '../types';

const WorkCard = ({ link, image, name, description, tech, code }: WorkItem) => (
  <li className="work-card">
    {/* Decorative: the name is right next to it. */}
    <img
      className="work-card__image"
      src={image}
      alt=""
      width={220}
      height={110}
    />
    <div className="work-card__header">
      <h3>
        {link ? (
          <a
            className="work-card__link"
            href={link}
            target="_blank"
            rel="noreferrer"
          >
            {name}
          </a>
        ) : (
          name
        )}
      </h3>
      {code && (
        <a
          className="work-card__source"
          href={code}
          target="_blank"
          rel="noreferrer"
          aria-label={`${name} source code on GitHub`}
        >
          <GitHubIcon />
          Source
        </a>
      )}
    </div>
    <p className="work-card__description">{description}</p>
    <p className="work-card__tech">{tech.join(' · ')}</p>
  </li>
);

export default WorkCard;
