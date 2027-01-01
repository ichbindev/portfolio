import Layout from '../components/Layout';
import StaticCard from '../components/StaticCard';
import ContactInfo from '../components/ContactInfo';

const InfoPage = () => (
  <Layout>
    <StaticCard>
      <h1>Contact Info</h1>
      <ContactInfo />
    </StaticCard>
  </Layout>
);

export default InfoPage;
