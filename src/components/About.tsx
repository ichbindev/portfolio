import headshot from '../images/headshot.webp';

const About = () => (
  <section
    id="about"
    className="about"
    aria-labelledby="about-title"
    data-surface
  >
    <img
      src={headshot}
      alt="Chris, a white man with brown hair and a beard, smiling"
      width={400}
      height={411}
      loading="lazy"
    />
    <div>
      <h2 id="about-title">Hi, I'm Chris.</h2>
      <p>
        I'm a product engineer with over 10 years of experience building SaaS,
        e-commerce and travel products. I started out on the backend with Java
        and moved to full stack, mostly TypeScript, React and Node, because I
        like owning the whole thing, from the data model to the button someone
        clicks.
      </p>
      <p>
        I've set technical direction for a team of 11, managed engineers, and
        coached three bootcamp graduates into full-time developer jobs. Helping
        the engineers around me do better work is my favorite part of the job.
      </p>
      <p>
        I've always been drawn to companies that do some good, and my last two
        have been focused on sustainability. I also do some consulting through{' '}
        <a
          href="https://www.saffronsharklabs.com"
          target="_blank"
          rel="noreferrer"
        >
          Saffron Shark Labs
        </a>
        , advising founders of early-stage startups and building the web
        applications they need.
      </p>
      <p>
        My wife, Haley, and I moved from Austin to Munich after years of
        planning. Away from the keyboard I'm hiking in the Alps, climbing
        (indoors), working on my German, or listening to podcasts about movies
        I've never seen. Our cats, Jackson and Johnny, do none of this.
      </p>
    </div>
  </section>
);

export default About;
