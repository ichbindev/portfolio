import { useCallback, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import SiteNav from '../components/SiteNav';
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
  const [zoom, setZoom] = useState(0);
  const zoomOut = useCallback(() => setZoom((count) => count + 1), []);

  useEffect(() => {
    // Safari and Chrome may scroll to a hash before the fonts settle the layout.
    // On a reload or Back the browser restores the position itself.
    const [visit] = (performance.getEntriesByType?.('navigation') ??
      []) as PerformanceNavigationTiming[];
    if (visit && visit.type !== 'navigate') return;
    const id = window.location.hash.slice(1) || section;
    if (id) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    }
  }, [section]);

  return (
    <Layout>
      <SiteNav />
      <main>
        <Story onEnd={zoomOut} />
        <Beginnings zoom={zoom} />
        <div className="paper">
          <Resume />
          <Projects />
          <About />
          <Contact />
        </div>
      </main>
      <footer className="footer">
        <p>&copy; 2026 Chris Mlinac</p>
        <a href="#start">Back to the start</a>
      </footer>
    </Layout>
  );
};

export default HomePage;
