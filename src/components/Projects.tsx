import projects from '../content/projects';
import WhichCat from './demos/WhichCat';

const Projects = () => (
  <section
    id="projects"
    className="projects"
    aria-labelledby="projects-title"
    data-surface
  >
    <h2 id="projects-title">Side projects</h2>
    <ul>
      {projects.map(({ id, name, link, image, description, tech, code }) => (
        <li key={id}>
          {/* Decorative: the name is right next to it. */}
          <img src={image} alt="" width={220} height={110} loading="lazy" />
          <div>
            <h3>{name}</h3>
            <p className="projects__tech">{tech.join(', ')}</p>
          </div>
          <div>
            <p>{description}</p>
            {name === 'whichCat' && <WhichCat />}
            <p className="projects__links">
              {link && link !== code && (
                <a href={link} target="_blank" rel="noreferrer">
                  Visit <span className="visually-hidden">{name}</span>
                </a>
              )}
              {code && (
                <a href={code} target="_blank" rel="noreferrer">
                  Source code <span className="visually-hidden">of {name}</span>
                </a>
              )}
            </p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

export default Projects;
