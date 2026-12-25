import { useCallback, useEffect, useRef, useState } from 'react';
import Layout from '../components/Layout';
import Header from '../components/Header';
import Main from '../components/Main';
import Footer from '../components/Footer';
import Social from '../components/Social';
import type { ArticleName } from '../types';

/** Delays (ms) that stage the panel's open/close CSS transitions. */
const LOADING_DELAY = 100;
const TIMEOUT_DELAY = 250;
const ARTICLE_TIMEOUT_DELAY = 275;

/**
 * Runs just before the header and panel swap, while both are faded out. On a
 * phone either can be taller than the screen, and the browser would otherwise
 * carry the old scroll position over and open a panel below its heading.
 */
const scrollToTop = () => window.scrollTo(0, 0);

interface HomePageProps {
  /** Opens straight to this article, used by the /contact route. */
  article?: ArticleName;
}

const HomePage = ({ article: initialArticle = '' }: HomePageProps) => {
  // Routes like /contact open straight to an article. Seed that from the prop
  // rather than opening it from an effect, which would setState during the
  // first commit: a cascading render, and `react-hooks/set-state-in-effect`.
  //
  // This only settles the wrapper's `is-article-visible` class before
  // hydration. #main still carries inline `display: none` until the `timeout`
  // flag flips 250ms in, so the prerendered HTML does not show the panel.
  //
  // Because this is a useState initializer it runs on mount only. App.tsx
  // gives / and /contact distinct keys so switching between them remounts
  // rather than reusing one instance with stale state.
  const [isArticleVisible, setIsArticleVisible] = useState(
    Boolean(initialArticle)
  );
  const [timeout, setTimeoutFlag] = useState(false);
  const [articleTimeout, setArticleTimeout] = useState(false);
  const [article, setArticle] = useState<ArticleName>(initialArticle);
  const [loading, setLoading] = useState('is-loading');

  const wrapperRef = useRef<HTMLDivElement>(null);
  /**
   * The staged open/close transitions used to leak: the class component fired
   * nested setTimeouts that nothing ever cleared. Track them so unmount can.
   */
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const schedule = useCallback((fn: () => void, delay: number) => {
    timers.current.push(setTimeout(fn, delay));
  }, []);

  useEffect(() => {
    const timersOnMount = timers.current;
    return () => {
      timersOnMount.forEach(clearTimeout);
      timersOnMount.length = 0;
    };
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setLoading(''), LOADING_DELAY);
    return () => clearTimeout(id);
  }, []);

  /**
   * The class version toggled each flag off its own `this.state` inside a
   * setTimeout (`{ timeout: !this.state.timeout }`), which reads stale state
   * under React 18+ batching. Each transition drives the flags to a known
   * value instead, so the toggles cannot desynchronize.
   */
  const handleOpenArticle = useCallback(
    (next: ArticleName) => {
      setIsArticleVisible(true);
      setArticle(next);
      schedule(() => {
        scrollToTop();
        setTimeoutFlag(true);
      }, TIMEOUT_DELAY);
      schedule(() => setArticleTimeout(true), ARTICLE_TIMEOUT_DELAY);
    },
    [schedule]
  );

  const handleCloseArticle = useCallback(() => {
    setArticleTimeout(false);
    schedule(() => {
      scrollToTop();
      setTimeoutFlag(false);
    }, TIMEOUT_DELAY);
    schedule(() => {
      setIsArticleVisible(false);
      setArticle('');
    }, ARTICLE_TIMEOUT_DELAY);
  }, [schedule]);

  // The panel itself is already open (see useState above); this only runs the
  // staged transitions that reveal it. These fire from timers, not during the
  // effect body, so they do not cascade a render.
  useEffect(() => {
    if (!initialArticle) return;
    schedule(() => setTimeoutFlag(true), TIMEOUT_DELAY);
    schedule(() => setArticleTimeout(true), ARTICLE_TIMEOUT_DELAY);
  }, [initialArticle, schedule]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const wrapper = wrapperRef.current;
      if (!wrapper || wrapper.contains(event.target as Node)) return;
      if (isArticleVisible) {
        handleCloseArticle();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isArticleVisible, handleCloseArticle]);

  return (
    <Layout bare>
      <div
        className={`body ${loading} ${isArticleVisible ? 'is-article-visible' : ''}`}
      >
        <div id="wrapper">
          <Header onOpenArticle={handleOpenArticle} timeout={timeout} />
          <Main
            ref={wrapperRef}
            timeout={timeout}
            articleTimeout={articleTimeout}
            article={article}
            onCloseArticle={handleCloseArticle}
          />
          <Social />
          <Footer timeout={timeout} />
        </div>
        <div id="bg"></div>
      </div>
    </Layout>
  );
};

export default HomePage;
