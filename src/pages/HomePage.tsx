import { useEffect } from 'react';
import Layout from '../components/Layout';
import Hero from '../components/Hero';
import JobSection from '../components/JobSection';
import RegionAccess from '../components/demos/RegionAccess';
import MoveItems from '../components/demos/MoveItems';
import TestAccounts from '../components/demos/TestAccounts';
import LoadRace from '../components/demos/LoadRace';
import TranslationMemory from '../components/demos/TranslationMemory';
import ExtraDemo from '../components/ExtraDemo';
import InventoryLabel from '../components/demos/InventoryLabel';
import MobileCheckout from '../components/demos/MobileCheckout';
import TranslationBacklog from '../components/demos/TranslationBacklog';
import PipelineCounter from '../components/demos/PipelineCounter';
import Beginnings from '../components/Beginnings';
import Projects from '../components/Projects';
import About from '../components/About';
import Contact from '../components/Contact';
import jobs, { extras } from '../content/jobs';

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
      <Hero />
      <main>
        <div id="work">
          <JobSection job={jobs.tanso}>
            <RegionAccess />
          </JobSection>
          <JobSection
            job={jobs.trove}
            more={
              <ExtraDemo demo={extras.label}>
                <InventoryLabel />
              </ExtraDemo>
            }
          >
            <MoveItems />
          </JobSection>
          <JobSection
            job={jobs.zenbusiness}
            more={
              <ExtraDemo demo={extras.checkout}>
                <MobileCheckout />
              </ExtraDemo>
            }
          >
            <TestAccounts />
          </JobSection>
          <JobSection job={jobs.cvent}>
            <LoadRace />
          </JobSection>
          <JobSection
            job={jobs.vrbo}
            more={
              <>
                <ExtraDemo demo={extras.backlog}>
                  <TranslationBacklog />
                </ExtraDemo>
                <ExtraDemo demo={extras.pipelines}>
                  <PipelineCounter />
                </ExtraDemo>
              </>
            }
          >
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
