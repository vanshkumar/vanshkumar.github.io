import assert from 'node:assert/strict';
import test from 'node:test';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import config from '../../astro.config.mjs';

const processor = await createMarkdownProcessor(config.markdown);
const renderArticle = (markdown) =>
  processor.render(markdown, { fileURL: new URL('../content/terrain/example.md', import.meta.url) });

test('a Markdown H1 outline renders like the equivalent H2 outline, including section links', async () => {
  const authored = await renderArticle('# Notes\n\n# A *new* idea\n\n## Details\n\n## Examples');
  const expected = await renderArticle('## Notes\n\n## A *new* idea\n\n### Details\n\n### Examples');
  assert.equal(authored.code, expected.code);
  assert.match(authored.code, /<h2 id="a-new-idea">A <em>new<\/em> idea<\/h2>/);
  assert.deepEqual(authored.metadata.headings.map((heading) => heading.depth), [2, 2, 3, 3]);
});

for (const entry of ['shelf/book.md', 'logs/project/day-1.md']) {
  test(`${entry} nests sections under the title and closes heading gaps`, async () => {
    const fileURL = new URL(`../content/${entry}`, import.meta.url);
    const { code } = await processor.render('# Notes\n\n#### Details\n\n# Summary', { fileURL });
    const expected = await renderArticle('## Notes\n\n### Details\n\n## Summary');
    assert.equal(code, expected.code);
  });
}

test('skipped levels close at the right parent and the deepest heading stays at H6', async () => {
  const { metadata } = await renderArticle(`### Start
###### Detail
#### Sibling
# Next
## A
### B
#### C
##### D
###### E`);
  assert.deepEqual(metadata.headings.map((heading) => heading.depth), [2, 3, 3, 2, 3, 4, 5, 6, 6]);
});

test('code and footnote definitions do not change the surrounding outline', async () => {
  const { code } = await renderArticle(`Notes
=====

## Topic

See [^a].

[^a]: # Source

~~~
# Example
~~~

### Detail`);
  assert.match(code, /<h2 id="notes">/);
  assert.match(code, /<h4 id="detail">/);
  assert.match(code, /<h2 [^>]*id="footnote-label"/);
  assert.match(code, /<h2 id="source">/);
  assert.match(code, /# Example/);
});

test('the homepage keeps its own H1', async () => {
  const fileURL = new URL('../content/pages/home.md', import.meta.url);
  const { code } = await processor.render('# Home', { fileURL });
  assert.equal(code, '<h1 id="home">Home</h1>');
});

test('the Shelf landing page is independent of Shelf notes', async () => {
  const fileURL = new URL('../content/pages/shelf.md', import.meta.url);
  const { code } = await processor.render('# Shelf', { fileURL });
  assert.equal(code, '<h1 id="shelf">Shelf</h1>');
});
