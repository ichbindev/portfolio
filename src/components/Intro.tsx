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
      <h2 className="major">Intro</h2>
      <span className="image main">
        <img
          src={headshot}
          alt="headshot of myself, a white man with brown hair and a beard"
          style={{ width: '200px', margin: '0 auto' }}
        />
      </span>
      <p>
        Hi, I'm Chris. I'm a product engineer with over 10 years of experience,
        currently at Tanso, a climate tech startup in Munich. I started out on
        the backend and moved to full stack because I like owning the whole
        thing, from the data model to the button someone clicks.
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
      {close}
    </article>
  );
};

export default Intro;
