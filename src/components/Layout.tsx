import type { MouseEventHandler, PointerEventHandler, ReactNode } from 'react';

// Served from this site rather than Google Fonts, so no visitor data goes to
// a third party. Latin only, and only the weights the theme uses.
import '@fontsource/schibsted-grotesk/latin-400.css';
import '@fontsource/schibsted-grotesk/latin-500.css';
import '@fontsource/schibsted-grotesk/latin-600.css';
import '../assets/scss/main.scss';

interface LayoutProps {
  children: ReactNode;
  /** Whether the card is unfolded; the stylesheet keys off `is-open`. */
  isOpen?: boolean;
  /** Pointer shortcuts for the space around the card; see HomePage. */
  onPointerDown?: PointerEventHandler<HTMLDivElement>;
  onClick?: MouseEventHandler<HTMLDivElement>;
}

const Layout = ({
  children,
  isOpen = false,
  onPointerDown,
  onClick,
}: LayoutProps) => (
  // A pointer shortcut only: Escape and the close button are the keyboard ways
  // out of a section.
  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
  <div
    className={isOpen ? 'page is-open' : 'page'}
    onPointerDown={onPointerDown}
    onClick={onClick}
  >
    <div className="backdrop" />
    {children}
  </div>
);

export default Layout;
