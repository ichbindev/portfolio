import Layout from '../components/Layout';
import StaticCard from '../components/StaticCard';

const NotFoundPage = () => (
  <Layout>
    <StaticCard>
      <h1>Not found</h1>
      <p>There's nothing at this address. Probably my fault.</p>
      <a className="button" href="/">
        Back to the site
      </a>
    </StaticCard>
  </Layout>
);

export default NotFoundPage;
