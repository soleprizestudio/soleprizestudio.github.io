import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const metadataDefinition = () =>
  z
    .object({
      title: z.string().optional(),
      ignoreTitleTemplate: z.boolean().optional(),

      canonical: z.url().optional(),

      robots: z
        .object({
          index: z.boolean().optional(),
          follow: z.boolean().optional(),
        })
        .optional(),

      description: z.string().optional(),

      openGraph: z
        .object({
          url: z.string().optional(),
          siteName: z.string().optional(),
          images: z
            .array(
              z.object({
                url: z.string(),
                width: z.number().optional(),
                height: z.number().optional(),
              })
            )
            .optional(),
          locale: z.string().optional(),
          type: z.string().optional(),
        })
        .optional(),

      twitter: z
        .object({
          handle: z.string().optional(),
          site: z.string().optional(),
          cardType: z.string().optional(),
        })
        .optional(),
    })
    .optional();

// CMS date/datetime widgets can save an empty string when left blank
// (instead of omitting the key), which z.date() otherwise rejects and
// crashes the entire site build. Treat '' as unset.
const optionalDate = z.preprocess((val) => (val === '' ? undefined : val), z.coerce.date().optional());

// Lets each entry opt out of the comments+reactions widget or the
// table-of-contents sidebar independently, e.g. for short posts/pages
// that don't need a TOC, or pages where comments aren't wanted.
// TableOfContents' showCommentsAction prop already hides the "댓글로
// 이동" quick-nav button whenever showComments is off, so turning off
// the default here is enough - no template changes needed per collection.
const pageFeatureToggles = (defaults: { showComments?: boolean; showToc?: boolean } = {}) => ({
  showComments: z
    .boolean()
    .optional()
    .default(defaults.showComments ?? true),
  showToc: z
    .boolean()
    .optional()
    .default(defaults.showToc ?? true),
});

// Translations live as sibling files (e.g. board-game-dice-en.md) rather than
// separate folders, so the CMS keeps showing one flat list per collection.
// `lang` marks which language a file is, and `translationKey` pairs it with its
// counterpart - that shared key is also what the URL slug is built from, so
// /games/<key> and /en/games/<key> line up for hreflang.
const localeFields = () => ({
  lang: z.enum(['ko', 'en']).optional().default('ko'),
  translationKey: z.string().optional(),
});

const postCollection = defineCollection({
  loader: glob({ pattern: ['*.md', '*.mdx'], base: 'src/data/posts' }),
  schema: z.object({
    publishDate: optionalDate,
    updateDate: optionalDate,
    draft: z.boolean().optional(),

    title: z.string(),
    excerpt: z.string().optional(),
    image: z.string().optional(),

    category: z.string().optional(),
    tags: z.array(z.string()).optional(),
    author: z.string().optional(),

    ...localeFields(),
    ...pageFeatureToggles(),

    metadata: metadataDefinition(),
  }),
});

const gamesCollection = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/data/games' }),
  schema: z.object({
    title: z.string(),
    teaser: z.string(),
    playPath: z.string(),
    // A few words for the home page card. The teaser/description is written
    // for the listing and detail pages and runs too long for a bento tile.
    summary: z.string().optional(),
    thumbnail: z.string().optional(),
    draft: z.boolean().optional().default(false),

    ...localeFields(),
    ...pageFeatureToggles({ showComments: false }),
  }),
});

const appsCollection = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/data/apps' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // A few words for the home page card. The teaser/description is written
    // for the listing and detail pages and runs too long for a bento tile.
    summary: z.string().optional(),
    icon: z.string().optional(),
    iconImage: z.string().optional(),
    // Where the app itself runs, for apps playable in the browser. Games carry
    // the same thing as `playPath`; apps only set it when there is one.
    liveUrl: z.string().optional(),
    // schema.org applicationCategory. Most of these are tools; the ones that
    // are really toys say so, so the structured data matches what the app
    // itself claims.
    appCategory: z.enum(['UtilitiesApplication', 'EntertainmentApplication']).optional(),
    storeUrl: z.string().optional(),
    privacyUrl: z.string().optional(),
    draft: z.boolean().optional().default(false),

    ...localeFields(),
    ...pageFeatureToggles({ showComments: false }),
  }),
});

export const collections = {
  post: postCollection,
  games: gamesCollection,
  apps: appsCollection,
};
