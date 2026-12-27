import Calculator from './demos/Calculator';
import Placeholder from './Placeholder';

const Beginnings = () => (
  <section className="beginnings" aria-labelledby="beginnings-title">
    <div>
      <h2 id="beginnings-title">It started on a graphing calculator.</h2>
      <p>
        I started programming in 7th grade. First came math tools for Algebra,
        then text-based games that I passed around to classmates.
      </p>
      <p>
        That turned into a Computer Science degree from the University of Texas
        at Austin, where I found out that what I enjoy most is building
        products.
      </p>
      <Placeholder>
        This game is a stand-in. What was one of your real calculator games
        called, and how did it play?
      </Placeholder>
    </div>
    <Calculator />
  </section>
);

export default Beginnings;
