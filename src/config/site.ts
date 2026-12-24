/**
 * Replaces the `siteMetadata` block that used to live in gatsby-config.js and
 * was read through a `useStaticQuery` GraphQL query in the SEO component.
 */
export const siteConfig = {
  title: 'Chris Mlinac - Senior Product Engineer',
  titleTemplate: '%s',
  author: 'Christopher Mlinac',
  description:
    'Chris Mlinac is a senior product engineer in Munich with over 10 years of experience, working full stack at a climate tech startup.',
  /** No trailing slash. */
  siteUrl: 'https://www.mlin.ac',
  /**
   * Social preview card at 1200x630: src/images/avataar.svg rasterized into a
   * bordered circle over the theme background, with the name and role set the
   * way the site header sets them. A PNG rather than the source SVG because
   * Facebook, LinkedIn and X all decline to render an SVG og:image.
   */
  image: '/images/og-avatar.png',
  twitterUsername: '@ichbindev',
} as const;
