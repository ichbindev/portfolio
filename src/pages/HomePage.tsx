import { useEffect } from 'react';
import Layout from '../components/Layout';
import SiteNav from '../components/SiteNav';
import Hero from '../components/Hero';
import JobSection from '../components/JobSection';
import Beginnings from '../components/Beginnings';
import Projects from '../components/Projects';
import About from '../components/About';
import Contact from '../components/Contact';
import jobs from '../content/jobs';

interface HomePageProps {
  /** Scrolls straight to this section, used by the /contact route. */
  section?: 'contact';
}

/** The career in reverse, with results to try for each job. */
const HomePage = ({ section }: HomePageProps) => {
  useEffect(() => {
    // The demos have only just taken their final height, which moves whatever
    // the browser scrolled to. On a reload or Back it restores the position itself.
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
      <Hero />
      <main>
        <div id="work">
          {jobs.map((job) => (
            <JobSection key={job.id} job={job} />
          ))}
          <Beginnings />
        </div>
        <Projects />
        <About />
        <Contact />
      </main>
      <footer className="footer">
        <p>&copy; 2026 Chris Mlinac</p>
      </footer>
    </Layout>
  );
};

export default HomePage;
