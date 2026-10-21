import type { WorkItem } from '../types';

/** Spaces the source-code icon from the project name that follows it. */
const linkStyle = { paddingRight: '0.25rem' };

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
          className="icon fa-github"
          target="_blank"
          rel="noreferrer"
          aria-label={`${name} source code on GitHub`}
        />
      ) : null}
      {name}
    </h4>
  </div>
);

export default Project;
