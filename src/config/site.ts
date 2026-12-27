/**
 * Replaces the `siteMetadata` block that used to live in gatsby-config.js and
 * was read through a `useStaticQuery` GraphQL query in the SEO component.
 */
export const siteConfig = {
  title: 'Chris Mlinac - Product Engineer in Munich',
  titleTemplate: '%s',
  author: 'Christopher Mlinac',
  description:
    'Chris Mlinac is a product engineer in Munich. Try his work: real results from his jobs, rebuilt as small demos.',
  /** No trailing slash. */
  siteUrl: 'https://www.mlin.ac',
  /**
   * Social preview at 1200x630: the top of the home page. A PNG rather
   * than an SVG because Facebook, LinkedIn and X all decline to render
   * an SVG og:image.
   */
  image: '/images/og-poster.png',
  twitterUsername: '@ichbindev',
} as const;
