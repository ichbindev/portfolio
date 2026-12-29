import { useEffect } from 'react';
import Layout from '../components/Layout';
import Hero from '../components/Hero';
import JobSection from '../components/JobSection';
import RegionAccess from '../components/demos/RegionAccess';
import MoveItems from '../components/demos/MoveItems';
import TestAccounts from '../components/demos/TestAccounts';
import LoadRace from '../components/demos/LoadRace';
import TranslationMemory from '../components/demos/TranslationMemory';
import Beginnings from '../components/Beginnings';
import Projects from '../components/Projects';
import About from '../components/About';
import Contact from '../components/Contact';
import jobs from '../content/jobs';

interface HomePageProps {
  /** Scrolls straight to this section, used by the /contact route. */
  section?: 'contact';
}

/** The career in reverse, one result to try per job. */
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
      <Hero />
      <main>
        <div id="work">
          <JobSection job={jobs.tanso}>
            <RegionAccess />
          </JobSection>
          <JobSection job={jobs.trove}>
            <MoveItems />
          </JobSection>
          <JobSection job={jobs.zenbusiness}>
            <TestAccounts />
          </JobSection>
          <JobSection job={jobs.cvent}>
            <LoadRace />
          </JobSection>
          <JobSection job={jobs.vrbo}>
            <TranslationMemory />
          </JobSection>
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
