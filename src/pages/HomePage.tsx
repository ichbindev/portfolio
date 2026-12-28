import { useEffect } from 'react';
import Layout from '../components/Layout';
import Story from '../components/Story';
import Beginnings from '../components/Beginnings';
import Resume from '../components/Resume';
import Projects from '../components/Projects';
import About from '../components/About';
import Contact from '../components/Contact';

interface HomePageProps {
  /** Scrolls straight to this section, used by the /contact route. */
  section?: 'contact';
}

/** The career in reverse on an LCD, then the calculator it was all on. */
const HomePage = ({ section }: HomePageProps) => {
  useEffect(() => {
    // Safari and Chrome may scroll to a hash before the fonts settle the layout.
    // On a reload the browser restores the position itself.
    const [visit] = (performance.getEntriesByType?.('navigation') ??
      []) as PerformanceNavigationTiming[];
    const hash = visit?.type === 'navigate' && window.location.hash.slice(1);
    const id = section ?? hash;
    if (id) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    }
  }, [section]);

  return (
    <Layout>
      <main>
        <Story />
        <Beginnings />
        <div className="paper">
          <Resume />
          <Projects />
          <About />
          <Contact />
        </div>
      </main>
      <footer className="footer">
        <p>&copy; 2026 Chris Mlinac</p>
      </footer>
    </Layout>
  );
};

export default HomePage;
