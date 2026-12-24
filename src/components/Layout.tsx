import type { ReactNode } from 'react';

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
