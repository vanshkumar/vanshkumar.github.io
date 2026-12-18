import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import wikiLinkPlugin from '@flowershow/remark-wiki-link';
import rehypeExternalLinks from 'rehype-external-links';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkArticleHeadings } from './src/lib/article-headings.mjs';
import { rehypeObsidianCallouts } from './src/lib/callouts.mjs';
import { remarkImageCaptions } from './src/lib/image-captions.mjs';
import { remarkPdfEmbeds } from './src/lib/pdf-embeds.mjs';
import { buildWikiIndex } from './src/lib/wiki-index.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const CONTENT_ROOT = path.join(root, 'src/content');
const { data: sitePage } = matter(fs.readFileSync(path.join(root, 'vault/pages/site.md'), 'utf8'));

// Keep the changing index out of Astro's global configuration digest.
// sync-content fingerprints the actual dependencies of each generated file.
const { urlResolver, permalinks, emptyCollections } = buildWikiIndex(root);
function remarkWikiLinks() {
  return wikiLinkPlugin.call(this, { urlResolver, permalinks, newClassName: 'wikilink-missing' });
}

export default defineConfig({
  site: 'https://vanshkumar.net',
  output: 'static',
  cacheDir: './.astro/build-cache',
  build: { concurrency: 6 },
  devToolbar: { enabled: false },
  trailingSlash: 'never',
  markdown: {
    remarkPlugins: [
      [remarkArticleHeadings, { contentRoot: CONTENT_ROOT }],
      [remarkMath, { singleDollarTextMath: false }],
      // Astro's glob loader skips pruning old entries when the last file disappears.
      [remarkWikiLinks, { emptyCollections }],
      remarkImageCaptions,
      [remarkPdfEmbeds, sitePage.site.pdfReader]
    ],
    rehypePlugins: [
      rehypeKatex,
      rehypeObsidianCallouts,
      [
        rehypeExternalLinks,
        {
          target: '_blank',
          rel: ['noopener', 'noreferrer'],
          properties: { className: ['external-link'] }
        }
      ]
    ]
  }
});
