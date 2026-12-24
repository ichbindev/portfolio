import type { ReactNode } from 'react';

// Served from this site rather than Google Fonts, so no visitor data goes to
// a third party. Latin only, and only the weights the theme uses.
import '@fontsource/source-sans-pro/latin-300.css';
import '@fontsource/source-sans-pro/latin-400.css';
import '@fontsource/source-sans-pro/latin-600.css';
import '../assets/scss/main.scss';

interface LayoutProps {
  children: ReactNode;
  /** Set by HomePage, which renders its own #wrapper around the header. */
  bare?: boolean;
}

const Layout = ({ children, bare = false }: LayoutProps) => {
  return (
    <>
      {bare ? (
        <div>{children}</div>
      ) : (
        <div id="wrapper" className="page">
          {children}
        </div>
      )}
    </>
  );
};

export default Layout;
