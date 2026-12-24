import Layout from '../components/Layout';

const NotFoundPage = () => (
  <Layout>
    <h1>Not found</h1>
    <p>There&#39;s nothing at this address. Probably my fault.</p>
    <a href="/" className="button">
      Back to the site
    </a>
  </Layout>
);

export default NotFoundPage;
