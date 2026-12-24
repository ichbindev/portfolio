import { useRoutes } from 'react-router';
import HomePage from './pages/HomePage';
import InfoPage from './pages/InfoPage';
import PogoPage from './pages/PogoPage';
import FcPage from './pages/FcPage';
import NotFoundPage from './pages/NotFoundPage';

/** Replaces Gatsby's filesystem routing over src/pages. */
//
// `/` and `/contact` render the same component, so without distinct keys React
// reconciles them as one instance and preserves its state across a client-side
// navigation between the two. HomePage seeds its open/closed state from the
// `article` prop in a useState initializer, which only runs on mount, so a
// navigation from / to /contact would leave the article shut. The keys force a
// remount, which is the intended behaviour: each route is its own page.
export const routes = [
  { path: '/', element: <HomePage key="home" /> },
  { path: '/contact', element: <HomePage key="contact" article="contact" /> },
  { path: '/info', element: <InfoPage /> },
  { path: '/pogo', element: <PogoPage /> },
  { path: '/fc', element: <FcPage /> },
  { path: '*', element: <NotFoundPage /> },
];

const App = () => useRoutes(routes);

export default App;
