/**
 * Replaces the `siteMetadata` block that used to live in gatsby-config.js and
 * was read through a `useStaticQuery` GraphQL query in the SEO component.
 */
export const siteConfig = {
  title: 'Chris Mlinac - Portfolio',
  titleTemplate: '%s',
  author: 'Christopher Mlinac',
  description:
    'Portfolio of Chris Mlinac, a senior software engineer based in Munich, Germany.',
  /** No trailing slash. */
  siteUrl: 'https://www.mlin.ac',
  /**
   * Social preview at 1200x630: the card's cover over the site's photo. A JPEG
   * rather than an SVG because Facebook, LinkedIn and X all decline to render
   * an SVG og:image.
   */
  image: '/images/og-avatar.jpg',
  twitterUsername: '@ichbindev',
} as const;
