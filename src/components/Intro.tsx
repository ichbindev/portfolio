import headshot from '../images/headshot.webp';
import type { ArticleProps } from '../types';

const Intro = ({ article, articleTimeout, close }: ArticleProps) => {
  return (
    <article
      id="intro"
      className={`${article === 'intro' ? 'active' : ''} ${
        articleTimeout ? 'timeout' : ''
      }`}
      style={{ display: 'none' }}
    >
      {close}
      <h2 className="major">Intro</h2>
      <span className="image main">
        <img
          src={headshot}
          alt="headshot of myself, a white man with brown hair and a beard"
          style={{ width: '200px', margin: '0 auto' }}
        />
      </span>
      <p>
        Hi, I'm Chris. I'm a product engineer with over 10 years of experience
        building SaaS, e-commerce and travel products, currently at Tanso, a
        climate tech startup in Munich. I started out on the backend with Java
        and moved to full stack, mostly TypeScript, React and Node, because I
        like owning the whole thing, from the data model to the button someone
        clicks.
      </p>
      <p>
        Along the way I've built the front end of a test that raised a company's
        yearly revenue by 8.5%, freed up $750,000 of another's translation
        budget, and given developers back 120 hours a week by automating test
        account setup. I've also set technical direction for a team of 11,
        managed engineers, and coached three bootcamp graduates into full-time
        developer jobs.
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
        .
      </p>
      <p>
        Away from the keyboard, I'm hiking in the Alps, climbing (indoors),
        working on my German, or listening to podcasts about movies I've never
        seen. Home is my wife, Haley, and our cats, Jackson and Johnny.
      </p>
    </article>
  );
};

export default Intro;
