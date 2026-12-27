import headshot from '../images/headshot.webp';

const Intro = () => (
  <div className="intro">
    <img
      src={headshot}
      alt="headshot of myself, a white man with brown hair and a beard"
      width={400}
      height={411}
    />
    <p>
      Hi! My name is Chris, and I'm a Senior Software Engineer at Tanso, living
      in Munich, Germany. My hobbies include hiking (the Alps are hard to beat),
      (indoor) rock climbing, and listening to podcasts about movies (that I've
      never seen). When I'm not doing any of those, you can find me working on
      my German, or hanging out with my wife, Haley, and cats, Jackson and
      Johnny.
    </p>
  </div>
);

export default Intro;
