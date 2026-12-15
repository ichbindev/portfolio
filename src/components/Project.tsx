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
  // No ARIA role: this is a card containing a link, not a tooltip. The old
  // role="tooltip" told assistive tech it was a popup describing another
  // element. onFocus is kept alongside onMouseEnter so keyboard users moving
  // through the links get the same description updates; focusin bubbles, so it
  // fires for the links inside.
  <div
    className="project"
    style={{ margin: '1rem auto' }}
    onMouseEnter={onHover}
    onFocus={onHover}
  >
    <a href={link} target="_blank" rel="noreferrer">
      <img
        src={image}
        alt={name}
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
