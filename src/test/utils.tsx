import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '../App';

/** Render the whole app at a given route, the way the entry points do. */
export function renderAt(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>
  );
}
