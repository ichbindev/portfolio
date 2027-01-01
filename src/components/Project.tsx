import { GitHubIcon } from './icons/BrandIcons';
import type { WorkItem } from '../types';

type ProjectProps = Omit<WorkItem, 'id'>;

const Project = ({
  link,
  image,
  name,
  description,
  highlights,
  tech,
  code,
}: ProjectProps) => (
  <li className="work-card">
    {/* Decorative: the heading right beside it already names the item. */}
    <img src={image} alt="" width={220} height={110} />
    <div className="work-card-body">
      <h3>
        {link ? (
          <a
            className="work-card-link"
            href={link}
            target="_blank"
            rel="noreferrer"
          >
            {name}
          </a>
        ) : (
          name
        )}
        {code ? (
          <a
            href={code}
            className="icon"
            target="_blank"
            rel="noreferrer"
            aria-label={`${name} source code on GitHub`}
          >
            <GitHubIcon />
          </a>
        ) : null}
      </h3>
      <p>{description}</p>
      {highlights ? (
        <ul className="work-card-highlights">
          {highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      ) : null}
      <p className="work-card-tech">{tech.join(' · ')}</p>
    </div>
  </li>
);

export default Project;
