import Calculator from './Calculator';
import PixelCat from './PixelCat';

const Beginnings = () => (
  <section
    className="beginnings"
    aria-labelledby="beginnings-title"
    data-surface
  >
    <div>
      <h2 id="beginnings-title">It all came from this.</h2>
      <p>
        I started programming in 7th grade, on a graphing calculator. First came
        math tools for Algebra, then text-based games that I passed around to
        classmates.
      </p>
      <p>
        That turned into a Computer Science degree from the University of Texas
        at Austin, where I found out that what I enjoy most is building
        products.
      </p>
      <p>Every key works. PRGM has a game on it.</p>
    </div>
    <div className="beginnings__device">
      <PixelCat fur="tuxedo" pose="sleep" />
      <Calculator />
    </div>
  </section>
);

export default Beginnings;
