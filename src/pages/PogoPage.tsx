import Layout from '../components/Layout';
import StaticCard from '../components/StaticCard';

const PogoPage = () => (
  <Layout>
    <StaticCard>
      <h1>PoGo Friends</h1>
      <p>
        Reach out if you'd like to coordinate a time to hit Best Friends. Feel
        free to open gifts for Ultra Friend whenever.
      </p>
      <dl className="contact-details">
        <dt>Discord</dt>
        <dd>casattack</dd>
        <dt>Phone</dt>
        <dd>+1 (512) 436-0321</dd>
      </dl>
    </StaticCard>
  </Layout>
);

export default PogoPage;
