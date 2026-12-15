import { GitHubIcon } from './icons/BrandIcons';
import type { WorkItem } from '../types';

// Was `paddingRight: '0 0.25rem'`, which is two values on a single-value
// property and was therefore ignored, leaving the icon flush against the name.
const linkStyle = { marginRight: '0.4rem' };

type ProjectProps = Pick<WorkItem, 'link' | 'image' | 'name'> & {
  code?: string;
  onHover: () => void;
};

const Project = ({ link, image, name, code, onHover }: ProjectProps) => (
  <div
    className="project"
    style={{ margin: '1rem auto' }}
    onMouseEnter={onHover}
    onFocus={onHover}
    role="tooltip"
  >
    <a href={link} target="_blank" rel="noreferrer">
      <img
        src={image}
        alt={`link to ${name}`}
        style={{ width: '220px', height: '110px' }}
      />
    </a>
    <h4>
      {code ? (
        <a
          href={code}
          style={linkStyle}
          className="icon"
          target="_blank"
          rel="noreferrer"
          aria-label={`${name} source code on GitHub`}
        >
          <GitHubIcon />
        </a>
      ) : null}
      {name}
    </h4>
  </div>
);

export default Project;
