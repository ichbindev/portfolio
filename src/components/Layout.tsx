import type { ReactNode } from 'react';

// Served from this site rather than a font host, so no visitor data goes to a
// third party. The first file has both the weight and the width axis.
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/jersey-10/latin-400.css';
import '../assets/scss/main.scss';

const Layout = ({ children }: { children: ReactNode }) => <>{children}</>;

export default Layout;
