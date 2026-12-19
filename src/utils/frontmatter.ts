import getReadingTime from 'reading-time';
import { toString } from 'mdast-util-to-string';
import type { RehypePlugin, RemarkPlugin } from '@astrojs/markdown-remark';

// reading-time counts every Hangul syllable as a whole word at 200 words a minute, so a
// Korean post came out about twice as long as its English translation. Hangul is counted
// on its own at a Korean reading pace; the library still counts the rest (English, code).
const HANGUL = /[\uac00-\ud7a3]/g;
const HANGUL_SYLLABLES_PER_MINUTE = 500;

export const readingTimeRemarkPlugin: RemarkPlugin = () => {
  return function (tree, file) {
    const textOnPage = toString(tree);
    const syllables = textOnPage.match(HANGUL)?.length ?? 0;
    const otherMinutes = getReadingTime(textOnPage.replace(HANGUL, ' ')).minutes;
    const readingTime = Math.ceil(syllables / HANGUL_SYLLABLES_PER_MINUTE + otherMinutes);

    if (typeof file?.data?.astro?.frontmatter !== 'undefined') {
      file.data.astro.frontmatter.readingTime = readingTime;
    }
  };
};

export const responsiveTablesRehypePlugin: RehypePlugin = () => {
  return function (tree) {
    if (!tree.children) return;

    for (let i = 0; i < tree.children.length; i++) {
      const child = tree.children[i];

      if (child.type === 'element' && child.tagName === 'table') {
        tree.children[i] = {
          type: 'element',
          tagName: 'div',
          properties: {
            style: 'overflow:auto',
          },
          children: [child],
        };

        i++;
      }
    }
  };
};
