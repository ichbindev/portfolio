import jobs from '../content/jobs';

/** The same career without the show, for anyone in a hurry. */
const Resume = () => (
  <section id="resume" className="resume" aria-labelledby="resume-title">
    <h2 id="resume-title">The same story, on paper</h2>
    <ol>
      {jobs.map(({ id, name, link, description, results, tech }) => (
        <li key={id}>
          <div>
            <h3>
              <a href={link} target="_blank" rel="noreferrer">
                {name}
              </a>
            </h3>
            <p className="resume__tech">{tech.join(', ')}</p>
          </div>
          <div>
            <p>{description}</p>
            {results.length > 0 && (
              <ul>
                {results.map((result) => (
                  <li key={result}>{result}</li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  </section>
);

export default Resume;
