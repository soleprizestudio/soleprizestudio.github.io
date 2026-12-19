import type { PaginateFunction } from 'astro';
import { getCollection, render } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import type { Post, Taxonomy } from '~/types';
import { APP_BLOG } from 'astrowind:config';
import { cleanSlug, trimSlash, BLOG_BASE, POST_PERMALINK_PATTERN, CATEGORY_BASE, TAG_BASE } from './permalinks';
import { DEFAULT_LOCALE, type Locale } from '~/i18n';

const generatePermalink = async ({
  id,
  slug,
  publishDate,
  category,
}: {
  id: string;
  slug: string;
  publishDate: Date;
  category: string | undefined;
}) => {
  const year = String(publishDate.getFullYear()).padStart(4, '0');
  const month = String(publishDate.getMonth() + 1).padStart(2, '0');
  const day = String(publishDate.getDate()).padStart(2, '0');
  const hour = String(publishDate.getHours()).padStart(2, '0');
  const minute = String(publishDate.getMinutes()).padStart(2, '0');
  const second = String(publishDate.getSeconds()).padStart(2, '0');

  const permalink = POST_PERMALINK_PATTERN.replace('%slug%', slug)
    .replace('%id%', id)
    .replace('%category%', category || '')
    .replace('%year%', year)
    .replace('%month%', month)
    .replace('%day%', day)
    .replace('%hour%', hour)
    .replace('%minute%', minute)
    .replace('%second%', second);

  return permalink
    .split('/')
    .map((el) => trimSlash(el))
    .filter((el) => !!el)
    .join('/');
};

// Lightweight markdown-to-plain-text for client-side search matching only;
// doesn't need to be perfect, just needs to not leave syntax noise behind.
const stripMarkdown = (markdown: string): string =>
  markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const getNormalizedPost = async (post: CollectionEntry<'post'>): Promise<Post> => {
  const { id, data } = post;
  const { Content, headings, remarkPluginFrontmatter } = await render(post);

  const {
    // Permalinks are slug- (filename-) based, not date-based, so a missing
    // publishDate only affects display/sort order - defaulting to "now" is
    // fine here and never used to fill in a stable date.
    publishDate: rawPublishDate = new Date(),
    updateDate: rawUpdateDate,
    title,
    excerpt,
    image,
    tags: rawTags = [],
    category: rawCategory,
    author,
    draft = false,
    showComments = true,
    showToc = true,
    metadata = {},
    lang = 'ko',
    translationKey: rawTranslationKey,
  } = data;

  // A translation is a sibling file (post-en.md) carrying the Korean post's
  // translationKey, so both language versions share one slug and their URLs
  // differ only by the /en prefix - which is what hreflang pairs on.
  const translationKey = cleanSlug(rawTranslationKey || id);
  const slug = translationKey;
  const publishDate = new Date(rawPublishDate);
  const updateDate = rawUpdateDate ? new Date(rawUpdateDate) : undefined;

  const category = rawCategory
    ? {
        slug: cleanSlug(rawCategory),
        title: rawCategory,
      }
    : undefined;

  // CMS tag-list widgets can leave a blank entry (e.g. an added-but-unfilled
  // row), and an empty tag breaks [tag] route generation for the whole site.
  const tags = rawTags
    .filter((tag: string) => tag.trim() !== '')
    .map((tag: string) => ({
      slug: cleanSlug(tag),
      title: tag,
    }));

  const basePermalink = await generatePermalink({ id, slug, publishDate, category: category?.slug });

  return {
    id: id,
    slug: slug,
    permalink: lang === DEFAULT_LOCALE ? basePermalink : `${lang}/${basePermalink}`,
    lang,
    translationKey,

    publishDate: publishDate,
    updateDate: updateDate,

    title: title,
    excerpt: excerpt,
    image: image,
    bodyText: stripMarkdown(post.body ?? '').toLowerCase(),

    category: category,
    tags: tags,
    author: author,

    draft: draft,
    showComments: showComments,
    showToc: showToc,

    metadata,

    Content: Content,
    // or 'content' in case you consume from API

    headings: headings,

    readingTime: remarkPluginFrontmatter?.readingTime,
  };
};

const load = async function (): Promise<Array<Post>> {
  const posts = await getCollection('post');
  const normalizedPosts = posts.map(async (post) => await getNormalizedPost(post));

  const results = (await Promise.all(normalizedPosts))
    .sort((a, b) => b.publishDate.valueOf() - a.publishDate.valueOf())
    // Drafts appear in `astro dev` so they can be read before publishing,
    // and never in a build, so nothing unpublished reaches the live site.
    .filter((post) => !post.draft || import.meta.env.DEV);

  return results;
};

let _posts: Array<Post>;

/** */
export const isBlogEnabled = APP_BLOG.isEnabled;
export const isRelatedPostsEnabled = APP_BLOG.isRelatedPostsEnabled;
export const isBlogListRouteEnabled = APP_BLOG.list.isEnabled;
export const isBlogPostRouteEnabled = APP_BLOG.post.isEnabled;
export const isBlogCategoryRouteEnabled = APP_BLOG.category.isEnabled;
export const isBlogTagRouteEnabled = APP_BLOG.tag.isEnabled;

export const blogListRobots = APP_BLOG.list.robots;
export const blogPostRobots = APP_BLOG.post.robots;
export const blogCategoryRobots = APP_BLOG.category.robots;
export const blogTagRobots = APP_BLOG.tag.robots;

export const blogPostsPerPage = APP_BLOG?.postsPerPage;

/** Every post in every language. */
const fetchAllPosts = async (): Promise<Array<Post>> => {
  if (!_posts) {
    _posts = await load();
  }

  return _posts;
};

/** Posts written in one language. */
export const fetchPostsFor = async (locale: Locale): Promise<Array<Post>> =>
  (await fetchAllPosts()).filter((post) => post.lang === locale);

/**
 * Korean posts. The Korean blog - list, categories, tags, search - is built
 * from this, so English translations never show up there.
 */
export const fetchPosts = async (): Promise<Array<Post>> => fetchPostsFor(DEFAULT_LOCALE);

/** Languages a post exists in, for hreflang and the language switcher. */
export const getPostLocales = async (post: Post): Promise<Locale[]> => {
  const all = await fetchAllPosts();
  const langs = new Set(all.filter((p) => p.translationKey === post.translationKey).map((p) => p.lang));
  return ([DEFAULT_LOCALE, 'en'] as Locale[]).filter((l) => langs.has(l));
};

/** Languages the blog itself has posts in. */
export const getBlogLocales = async (): Promise<Locale[]> => {
  const all = await fetchAllPosts();
  return ([DEFAULT_LOCALE, 'en'] as Locale[]).filter((l) => all.some((p) => p.lang === l));
};

/** */
export const findPostsBySlugs = async (slugs: Array<string>): Promise<Array<Post>> => {
  if (!Array.isArray(slugs)) return [];

  const posts = await fetchAllPosts();

  return slugs.reduce(function (r: Array<Post>, slug: string) {
    posts.some(function (post: Post) {
      return slug === post.slug && r.push(post);
    });
    return r;
  }, []);
};

/** */
export const findPostsByIds = async (ids: Array<string>): Promise<Array<Post>> => {
  if (!Array.isArray(ids)) return [];

  const posts = await fetchAllPosts();

  return ids.reduce(function (r: Array<Post>, id: string) {
    posts.some(function (post: Post) {
      return id === post.id && r.push(post);
    });
    return r;
  }, []);
};

/** */
export const findLatestPosts = async ({ count }: { count?: number }): Promise<Array<Post>> => {
  const _count = count || 4;
  const posts = await fetchPosts();

  return posts ? posts.slice(0, _count) : [];
};

/** */
export const findCategories = async (): Promise<Array<Taxonomy>> => {
  const posts = await fetchPosts();
  const categories: Record<string, Taxonomy> = {};

  posts.forEach((post) => {
    if (post.category?.slug) {
      categories[post.category.slug] = post.category;
    }
  });

  return Object.values(categories).sort((a, b) => a.title.localeCompare(b.title, 'ko'));
};

export type TagWithCount = Taxonomy & { count: number };

/** Tags on the Korean posts with how many posts carry each, most used first. */
export const findTags = async (): Promise<Array<TagWithCount>> => {
  const posts = await fetchPosts();
  const tags: Record<string, TagWithCount> = {};

  posts.forEach((post) => {
    post.tags?.forEach((tag) => {
      if (!tag?.slug) return;
      tags[tag.slug] = { ...tag, count: (tags[tag.slug]?.count ?? 0) + 1 };
    });
  });

  return Object.values(tags).sort((a, b) => b.count - a.count || a.title.localeCompare(b.title, 'ko'));
};

/** */
export const getStaticPathsBlogList = async ({ paginate }: { paginate: PaginateFunction }) => {
  if (!isBlogEnabled || !isBlogListRouteEnabled) return [];
  return paginate(await fetchPosts(), {
    params: { blog: BLOG_BASE || undefined },
    pageSize: blogPostsPerPage,
  });
};

/** */
export const getStaticPathsBlogPost = async () => {
  if (!isBlogEnabled || !isBlogPostRouteEnabled) return [];
  return (await fetchPosts()).flatMap((post) => ({
    params: {
      blog: post.permalink,
    },
    props: { post },
  }));
};

/** English post pages, at /en/posts/<slug>/. */
export const getStaticPathsBlogPostEn = async () => {
  if (!isBlogEnabled || !isBlogPostRouteEnabled) return [];
  return (await fetchPostsFor('en')).map((post) => ({
    params: { slug: post.slug },
    props: { post },
  }));
};

/** English blog list, at /en/posts/ and /en/posts/<n>/. */
export const getStaticPathsBlogListEn = async ({ paginate }: { paginate: PaginateFunction }) => {
  if (!isBlogEnabled || !isBlogListRouteEnabled) return [];
  const posts = await fetchPostsFor('en');
  // paginate([]) still yields an empty first page; with no English posts there
  // should be no /en/posts/ at all rather than a thin "nothing here" page.
  if (posts.length === 0) return [];
  return paginate(posts, { pageSize: blogPostsPerPage });
};

/** */
export const getStaticPathsBlogCategory = async ({ paginate }: { paginate: PaginateFunction }) => {
  if (!isBlogEnabled || !isBlogCategoryRouteEnabled) return [];

  const posts = await fetchPosts();
  const categories: Record<string, Taxonomy> = {};
  posts.map((post) => {
    if (post.category?.slug) {
      categories[post.category.slug] = post.category;
    }
  });

  return Array.from(Object.keys(categories)).flatMap((categorySlug) =>
    paginate(
      posts.filter((post) => post.category?.slug && categorySlug === post.category?.slug),
      {
        params: { category: categorySlug, blog: CATEGORY_BASE || undefined },
        pageSize: blogPostsPerPage,
        props: { category: categories[categorySlug] },
      }
    )
  );
};

/** */
export const getStaticPathsBlogTag = async ({ paginate }: { paginate: PaginateFunction }) => {
  if (!isBlogEnabled || !isBlogTagRouteEnabled) return [];

  const posts = await fetchPosts();
  const tags: Record<string, Taxonomy> = {};
  posts.map((post) => {
    if (Array.isArray(post.tags)) {
      post.tags.map((tag) => {
        tags[tag.slug] = tag;
      });
    }
  });

  return Array.from(Object.keys(tags)).flatMap((tagSlug) =>
    paginate(
      posts.filter((post) => Array.isArray(post.tags) && post.tags.find((elem) => elem.slug === tagSlug)),
      {
        params: { tag: tagSlug, blog: TAG_BASE || undefined },
        pageSize: blogPostsPerPage,
        props: { tag: tags[tagSlug] },
      }
    )
  );
};

/** */
export async function getRelatedPosts(originalPost: Post, maxResults: number = 4): Promise<Post[]> {
  const allPosts = await fetchPostsFor(originalPost.lang);
  const originalTagsSet = new Set(originalPost.tags ? originalPost.tags.map((tag) => tag.slug) : []);

  const postsWithScores = allPosts.reduce((acc: { post: Post; score: number }[], iteratedPost: Post) => {
    if (iteratedPost.slug === originalPost.slug) return acc;

    let score = 0;
    if (iteratedPost.category && originalPost.category && iteratedPost.category.slug === originalPost.category.slug) {
      score += 5;
    }

    if (iteratedPost.tags) {
      iteratedPost.tags.forEach((tag) => {
        if (originalTagsSet.has(tag.slug)) {
          score += 1;
        }
      });
    }

    acc.push({ post: iteratedPost, score });
    return acc;
  }, []);

  postsWithScores.sort((a, b) => b.score - a.score);

  const selectedPosts: Post[] = [];
  let i = 0;
  while (selectedPosts.length < maxResults && i < postsWithScores.length) {
    selectedPosts.push(postsWithScores[i].post);
    i++;
  }

  return selectedPosts;
}
