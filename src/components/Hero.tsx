import palace from '../images/palace.webp';
import palaceNarrow from '../images/palace-narrow.webp';
import PopUps from './demos/PopUps';

const Hero = () => (
  <header className="hero">
    <nav aria-label="Main">
      <ul>
        <li>
          <a href="#work">Work</a>
        </li>
        <li>
          <a href="#projects">Projects</a>
        </li>
        <li>
          <a href="#about">About</a>
        </li>
        <li>
          <a href="#contact">Contact</a>
        </li>
      </ul>
    </nav>
    <h1>Chris Mlinac</h1>
    <picture>
      <source media="(max-width: 45em)" srcSet={palaceNarrow} />
      <img
        className="hero__palace"
        src={palace}
        alt="Nymphenburg Palace in Munich, in flat poster colors"
        width={1920}
        height={880}
      />
    </picture>
    <div className="hero__intro">
      <p>
        I'm a product engineer in Munich. I find the slow, fiddly parts of
        people's work and take them out.
      </p>
      <p>
        The demos on this page are real results, rebuilt small enough to try.
        The details inside them are made up.
      </p>
    </div>
    <div className="hero__demo">
      <PopUps />
    </div>
  </header>
);

export default Hero;
