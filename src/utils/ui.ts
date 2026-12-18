// Shared class strings for the card ("bento") design used across the site.
// Kept as plain strings so Tailwind sees every class in source.

/**
 * Page body: same width and side padding as the header, so card edges line up
 * with the logo. No `not-prose` here: it would switch off the typography of
 * any write-up (`.prose`) inside.
 */
export const pageSection = 'mx-auto max-w-7xl break-keep px-3 pb-16 pt-2 md:px-6 md:pt-4';

export const card = 'relative rounded-3xl border p-5 md:p-6';
const surface = 'border-stone-200 bg-stone-50 dark:border-white/10 dark:bg-white/[0.04]';
export const plainCard = `${card} ${surface}`;

/** Navy card - the page's lead card, like the home intro. */
export const navyCard = `${card} overflow-hidden border-transparent bg-[rgb(31_46_70)] text-white dark:border-white/10 dark:bg-[#0e1738]`;

/**
 * Bright gold fill for cards and buttons. Lighter than the theme's primary
 * gold, which stays as the text/link colour: as a large fill it read muddy.
 */
export const goldFill = 'bg-linear-to-br from-[#F6D68E] to-[#E8B95F]';

/** Gold card - used for "get in touch". Text is navy. */
export const goldCard = `${card} border-transparent ${goldFill} text-[rgb(31_46_70)]`;

/** Lift on hover for cards that are links as a whole. */
export const lift = 'transition duration-200 hover:-translate-y-0.5 hover:shadow-lg has-[a:focus-visible]:ring-2';
const linkHover = `${lift} hover:border-primary/60 hover:shadow-primary/10 has-[a:focus-visible]:ring-primary`;
export const linkCard = `${plainCard} ${linkHover}`;
/** A link card with no padding, for an image that runs to the card's edges. */
export const mediaCard = `group relative overflow-hidden rounded-3xl border ${surface} ${linkHover}`;

/**
 * The card's title link stretches over the whole card. Any other link inside
 * the card needs `relative z-10` to stay clickable above it.
 */
export const stretchedLink = 'after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none';

/** Small outlined pill (secondary actions). */
export const pill =
  'relative z-10 inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5';

/** Filled gold button (the main action on a card). */
export const goldButton = `relative z-10 inline-flex items-center gap-1.5 rounded-full ${goldFill} px-4 py-2 text-sm font-semibold text-[rgb(31_46_70)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`;

/** Outlined button on a navy card. */
export const ghostButton =
  'relative z-10 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

/** Larger outlined pill, for page-level links such as pagination. */
export const pillLarge =
  'inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5';

/** Body text inside a navy card. */
export const navyBody = 'text-[0.9375rem] leading-relaxed text-white/75 md:text-base';
