import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { canonicalWritingPath, isDraftPost, writingRedirectTags } from '../src/lib/writing.mjs';
import { normalizeWikiTarget } from '../src/lib/wiki-routing.mjs';
import { hasShelfReview } from '../src/lib/shelf.mjs';
import { getReadingLog } from '../src/lib/reading-log.mjs';
import { slugify } from './sync-content.mjs';

const dist = path.join(process.cwd(), 'dist');
const fileForRoute = (route) => {
  const relative = route === '/' ? 'index.html' : `${route.replace(/^\//, '')}/index.html`;
  return path.join(dist, relative);
};
const htmlFor = (route) => {
  const file = fileForRoute(route);
  assert.ok(fs.existsSync(file), `Missing built route: ${route}`);
  return fs.readFileSync(file, 'utf8');
};
const has = (route, pattern, message) =>
  assert.match(htmlFor(route), pattern, `${route}: ${message}`);
const canonical = (route, target) =>
  has(route, new RegExp(`<link rel="canonical" href="https://vanshkumar\\.net${target}"`), `canonical should be ${target}`);
const redirect = (route, target) => {
  has(route, /<meta name="robots" content="noindex,follow">/, 'redirect must be noindex,follow');
  canonical(route, target);
};

has('/', /<figure class="home-comic">[\s\S]*?<img\b[^>]*alt="[^"]+"/, 'comic needs non-empty alt text');
has('/', /class="skip-link" href="#main-content"/, 'missing skip link');
const homeHtml = htmlFor('/');
assert.doesNotMatch(homeHtml, /id="recent(?:-posts|-notes)?-title"/, 'homepage should use selected posts');
assert.doesNotMatch(homeHtml, />\s*see all\s*</i, 'homepage should not show redundant see-all links');
const selectedHtml = homeHtml.match(/<ol class="home-selected">[\s\S]*?<\/ol>/)?.[0];
const { data: homeData } = matter(fs.readFileSync('src/content/pages/home.md', 'utf8'));
assert.equal(Boolean(selectedHtml), homeData.home.selected.slugs.length > 0, 'homepage should show selected posts only when published selections exist');
if (selectedHtml) has('/', /<h2 id="selected-title">/, 'missing selected posts heading');
const selectedPaths = [...(selectedHtml ?? '').matchAll(/<a href="([^"]+)"/g)].map(([, href]) => href);
assert.deepEqual(
  selectedPaths,
  homeData.home.selected.slugs.map((slug) => `/posts/${slug}`),
  'homepage selections should match the authored list in order'
);
selectedPaths.forEach((route) => {
  has(route, /<article class="article">/, 'selected posts should resolve to an article, not a redirect');
});
assert.doesNotMatch(homeHtml, /class="home-selected-kind"/, 'post-only list should omit redundant type labels');
assert.doesNotMatch(homeHtml, /class="home-writing-nav"/, 'writing links should be integrated into the intro');
const homeDirectoryHtml = homeHtml.slice(
  homeHtml.indexOf('class="home-static home-static-directory"'),
  homeHtml.indexOf('class="home-section"')
);
for (const route of ['/posts', '/notes', '/poems']) {
  assert.ok(homeDirectoryHtml.includes(`href="${route}"`), `homepage intro should link to ${route}`);
}
assert.doesNotMatch(
  homeHtml,
  /<figure class="home-comic">[\s\S]*?<figcaption>/,
  'homepage comic should not have a caption'
);
const gardenMatches = homeHtml.match(/class="word-garden"/g) ?? [];
assert.equal(gardenMatches.length, 1, 'homepage should contain the Word Garden exactly once');
assert.ok(
  homeHtml.indexOf('class="word-garden"') > homeHtml.indexOf('id="selected-title"'),
  'Word Garden should appear after selected posts'
);
const { data: siteData } = matter(fs.readFileSync('src/content/pages/site.md', 'utf8'));
const subscriptionEmbeds = (html) => [...html.matchAll(/<iframe class="subscribe-embed"[\s\S]*?<\/iframe>/g)]
  .map(([block]) => block);
const assertSubscription = (html, label) => {
  const embeds = subscriptionEmbeds(html);
  assert.equal(embeds.length, 1, `${label}: should contain one subscription embed`);
  assert.ok(embeds[0].includes(`src="${siteData.site.subscription.src}"`), `${label}: subscription should use the configured destination`);
};
assertSubscription(homeHtml, 'homepage');
assert.ok(
  homeHtml.indexOf('class="subscribe-embed"') > homeHtml.indexOf('</section>', homeHtml.indexOf('class="word-garden"')),
  'homepage subscription should appear after the Word Garden'
);
assert.doesNotMatch(
  homeHtml,
  /The word garden|A year of tending this site|word-garden-stats/,
  'Word Garden should not display introductory copy or totals'
);
assert.doesNotMatch(htmlFor('/about'), /class="word-garden"/, 'About should not contain the Word Garden');
has('/posts', /<h1 id="posts-title">/, 'missing Posts archive heading');
has('/notes', /<h1 id="notes-title">/, 'missing Notes archive heading');
has('/poems', /<h1 id="poems-title">/, 'missing Poems archive heading');

const shelfHtml = htmlFor('/shelf');
const currentlyReadingStart = shelfHtml.indexOf('class="shelf-section shelf-current-section"');
const recommendationsStart = shelfHtml.indexOf('class="shelf-section shelf-recommendations-section"');
const readingLogStart = shelfHtml.indexOf('class="shelf-section shelf-reading-log"');
assert.notEqual(currentlyReadingStart, -1, 'Shelf needs a Currently reading section');
assert.notEqual(recommendationsStart, -1, 'Shelf needs a recommended books section');
assert.ok(
  currentlyReadingStart < recommendationsStart,
  'Currently reading should appear before recommended books'
);
const currentlyReadingHtml = shelfHtml.slice(currentlyReadingStart, recommendationsStart);
assert.ok(readingLogStart > recommendationsStart, 'Reading log should appear after recommendations');
const recommendationsHtml = shelfHtml.slice(recommendationsStart, readingLogStart);
const readingLogHtml = shelfHtml.slice(readingLogStart);
const readingRoot = path.join(process.cwd(), 'src/content/reading-log');
const readingBooks = fs.readdirSync(readingRoot, { recursive: true })
  .filter((name) => name.endsWith('.md'))
  .map((name) => ({
    slug: name.replace(/\.md$/, '').replace(/\\/g, '/'),
    data: matter(fs.readFileSync(path.join(readingRoot, name), 'utf8')).data
  }));
const expectedReads = getReadingLog(readingBooks);
const wrappedRoute = '/shelf/2026';
const wrapped = htmlFor(wrappedRoute);
canonical(wrappedRoute, wrappedRoute);
assert.ok(shelfHtml.includes(`href="${wrappedRoute}"`), 'Shelf should link to the recap');
assert.deepEqual(
  [...wrapped.matchAll(/data-read-id="([^"]+)"/g)].map(([, id]) => id),
  expectedReads.filter(e => e.finished?.startsWith('2026'))
    .sort((a,b) => a.finished.localeCompare(b.finished)).map(e => e.id),
  'The recap should include each completion for the year in chronological order'
);
assert.deepEqual(
  [...readingLogHtml.matchAll(/data-read-id="([^"]+)"/g)].map(([, id]) => id),
  expectedReads.map(({ id }) => id),
  'Reading log should render every completed read once, in date order'
);
assert.match(readingLogHtml, /<h2\b/, 'Reading log needs a Markdown-authored heading');
const statsHtml = htmlFor('/shelf/stats');
assert.ok(shelfHtml.includes('href="/shelf/stats"'), 'Shelf should link to its stats');
canonical('/shelf/stats', '/shelf/stats');
const statsPayload = JSON.parse(statsHtml.match(/<script id="reading-stats-data" type="application\/json">([\s\S]*?)<\/script>/)?.[1] ?? 'null');
assert.ok(statsPayload, 'Stats should include locally generated data');
assert.deepEqual(statsPayload.events.map(event => event.id), expectedReads.map(event => event.id), 'Stats must use the same completed reads as the log');
assert.match(statsHtml, /id="stats-period"/, 'Stats should support period selection');
assert.match(statsHtml, /id="stats-compare-controls"/, 'Stats should support year comparison');
if (expectedReads.length) assert.match(statsHtml, /<details class="stats-bar"[^>]*><summary>/, 'Chart breakdowns should be keyboard accessible');
assert.match(statsHtml, /<table>/, 'Charts need text/table alternatives');
assert.doesNotMatch(statsHtml, /<script[^>]+src="https?:\/\/[^"]*thestorygraph/, 'Stats must not load StoryGraph scripts');

const shelfStylesheetHref = shelfHtml.match(/<link rel="stylesheet" href="([^"]+\.css)">/)?.[1];
assert.ok(shelfStylesheetHref, 'Shelf needs a built stylesheet');
const shelfCss = fs.readFileSync(
  path.join(dist, shelfStylesheetHref.replace(/^\//, '')),
  'utf8'
);
assert.match(
  shelfCss,
  /\.prose\s+\.shelf-cover\s+img\s*\{[^}]*height:\s*100%[^}]*object-fit:\s*contain[^}]*\}/,
  'Shelf cover sizing must outrank the generic prose image height rule'
);
assert.match(
  shelfCss,
  /\.prose\s+\.shelf-review-link\s*\{[^}]*align-self:\s*center[^}]*\}/,
  'Shelf notes links should be centered below their covers'
);
assert.match(
  shelfCss,
  /\.poem-body\s*>\s*p\s*\{[^}]*white-space:\s*pre-line[^}]*\}/,
  'Poem paragraphs should preserve authored line breaks'
);
const shelfCoverTitles = (html) =>
  [...html.matchAll(/<img\b[^>]*\balt="([^"]+) cover"/g)].map((match) => match[1]);
const assertAlphabeticalShelfOrder = (html, label) => {
  const titles = shelfCoverTitles(html);
  const sortedTitles = [...titles].sort((a, b) =>
    a.localeCompare(b, 'en', { sensitivity: 'base' })
  );
  assert.deepEqual(titles, sortedTitles, `${label} Shelf books should be alphabetized by title`);
};
assertAlphabeticalShelfOrder(currentlyReadingHtml, 'Currently reading');
assertAlphabeticalShelfOrder(recommendationsHtml, 'Recommended');
assert.match(currentlyReadingHtml, /<h2\b/, 'Currently reading needs a Markdown-authored heading');
assert.match(recommendationsHtml, /<h2\b/, 'Recommended books need a Markdown-authored heading');
assert.doesNotMatch(
  currentlyReadingHtml,
  /<a\b[^>]*>\s*<span\b[^>]*class="[^"]*\bshelf-cover\b/,
  'Currently reading covers should not be links'
);
assert.doesNotMatch(
  shelfHtml,
  /class="shelf-book-(?:title|author)"/,
  'Shelf cards should not repeat titles or authors beneath their covers'
);
assert.doesNotMatch(
  shelfHtml,
  /class="shelf-rating"|★|☆|out of 5 stars/,
  'Shelf should not display star ratings'
);
const shelfRoot = path.join(process.cwd(), 'src', 'content', 'shelf');
fs.readdirSync(shelfRoot).filter((name) => name.endsWith('.md')).forEach((name) => {
  const { content } = matter(fs.readFileSync(path.join(shelfRoot, name), 'utf8'));
  const route = `/shelf/${name.replace(/\.md$/, '')}`;
  const hasNotes = hasShelfReview({ body: content });
  assert.equal(fs.existsSync(fileForRoute(route)), hasNotes, `${route}: detail routes should depend on authored notes`);
  assert.equal(shelfHtml.includes(`class="shelf-review-link" href="${route}"`), hasNotes, `${route}: notes links should depend on authored notes`);
});

has('/terrain', /<meta name="robots" content="noindex,follow">/, 'legacy archive must be noindex');
has('/terrain', /id="projects"/, 'legacy Projects fragment missing');
has('/terrain', /id="questions"/, 'legacy Questions fragment missing');
has('/terrain', /id="hunches"/, 'legacy Hunches fragment missing');
redirect('/projects', '/posts');
redirect('/questions', '/notes');
redirect('/hunches', '/notes');
redirect('/guesses', '/notes');

const rss = fs.readFileSync(path.join(dist, 'rss.xml'), 'utf8');
const items = [...rss.matchAll(/<item>/g)];
const writingLinks = [...rss.matchAll(/<link>(https:\/\/vanshkumar\.net\/(?:posts|notes|poems)\/[^<]+)<\/link>/g)]
  .map((match) => match[1].replace(/\/$/, ''));
const writingRoot = path.join(process.cwd(), 'src', 'content', 'terrain');
const expectedWritingLinks = fs.readdirSync(writingRoot)
  .filter((name) => name.endsWith('.md'))
  .map((name) => {
    const { data } = matter(fs.readFileSync(path.join(writingRoot, name), 'utf8'));
    return `https://vanshkumar.net${canonicalWritingPath({ slug: name.replace(/\.md$/, ''), data })}`;
  });
const poemRoot = path.join(process.cwd(), 'src', 'content', 'poems');
const expectedPoemLinks = fs.readdirSync(poemRoot)
  .filter((name) => name.endsWith('.md'))
  .map((name) => `https://vanshkumar.net/poems/${name.replace(/\.md$/, '')}`);
const expectedFeedLinks = [...expectedWritingLinks, ...expectedPoemLinks];
assert.equal(items.length, expectedFeedLinks.length, 'RSS should contain every writing entry');
assert.deepEqual(writingLinks.sort(), expectedFeedLinks.sort(), 'RSS should use the canonical link for every writing entry');
assert.equal(new Set(writingLinks).size, expectedFeedLinks.length, 'RSS canonical links should be unique');

expectedFeedLinks.forEach((link) => {
  const route = new URL(link).pathname;
  canonical(route, route);
  has(route, /<meta property="og:type" content="article">/, 'writing must use article OG type');
  const html = htmlFor(route);
  assert.doesNotMatch(html, /class="content-updated"/, `${route}: writing should omit the separate last-updated line`);
  const reply = html.match(/<\/div>\s*<p class="content-reply">\s*<strong>[^<]+<\/strong>\s+<a href="([^"]+)">([^<]+)<\/a>\s*<\/p>/);
  assert.ok(reply, `${route}: a bold reply label and email link should appear directly after the writing`);
  const backlinksStart = html.indexOf('<section class="section backlinks">');
  if (backlinksStart !== -1) {
    assert.ok(reply.index < backlinksStart, `${route}: the reply link should appear above Backlinks`);
  }
  const replyUrl = new URL(reply[1]);
  assert.equal(replyUrl.protocol, 'mailto:', `${route}: reply should open an email draft`);
  assert.equal(replyUrl.pathname, siteData.site.content.replyEmail, `${route}: reply should use the configured email address`);
  assert.equal(reply[2], siteData.site.content.replyEmail, `${route}: reply link should display the configured email address`);
  assert.match(replyUrl.searchParams.get('subject') ?? '', /^Re: .+/, `${route}: reply should include a subject`);
});

expectedWritingLinks.forEach((link) => {
  const route = new URL(link).pathname;
  const slug = path.posix.basename(route);
  ['posts', 'notes', 'terrain', 'projects', 'questions', 'hunches', 'guesses', 'traces'].forEach((prefix) => {
    const alias = `/${prefix}/${slug}`;
    if (alias !== route) redirect(alias, route);
  });
});

const headerDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
fs.readdirSync(writingRoot).filter((name) => name.endsWith('.md')).forEach((name) => {
  const { data } = matter(fs.readFileSync(path.join(writingRoot, name), 'utf8'));
  const slug = name.replace(/\.md$/, '');
  const target = canonicalWritingPath({ slug, data });
  const header = htmlFor(target).match(/<header class="article-header[^"]*">([\s\S]*?)<\/header>/)?.[1] ?? '';
  const dates = [data.date, data.lastmod].filter(Boolean).map((date) => headerDate.format(new Date(date)));
  assert.match(header, /<a class="article-kind" href="[^"]+">[^<]+<\/a>\s*<h1>/, `${slug}: link the writing kind above the title`);
  assert.equal(
    header.match(/<p class="meta">([^<]*)<\/p>/)?.[1] ?? '',
    [...new Set(dates)].join(' – '),
    `${slug}: header metadata should show only distinct dates`
  );
  for (const tag of writingRedirectTags(data)) {
    const normalizedTag = normalizeWikiTarget(tag).replace(/\//g, '-');
    if (normalizedTag) redirect(`/terrain/${normalizedTag}/${slug}`, target);
  }
  assert.ok(htmlFor('/terrain').includes(`href="${target}"`), `${slug}: missing from legacy archive`);
});

const walk = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const file = path.join(directory, entry.name);
  return entry.isDirectory() ? walk(file) : [file];
});

const builtHtmlFiles = walk(dist).filter((file) => file.endsWith('.html'));
const draftSlugs = fs.readdirSync('vault', { withFileTypes: true })
  .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && entry.name.endsWith('.md'))
  .flatMap(({ name }) => {
    const { data } = matter(fs.readFileSync(path.join('vault', name), 'utf8'));
    return isDraftPost(data, `vault/${name}`) ? [slugify(data.slug ?? name)] : [];
  });
const writingPrefixes = new Set(['posts', 'notes', 'terrain', 'projects', 'questions', 'hunches', 'guesses', 'traces']);
for (const slug of draftSlugs) {
  assert.ok(!fs.existsSync(path.join(writingRoot, `${slug}.md`)), `${slug}: draft must not enter public content`);
  for (const file of builtHtmlFiles) {
    const [prefix, entry, taggedEntry] = path.relative(dist, file).split(path.sep);
    const isDraftRoute = writingPrefixes.has(prefix) &&
      (entry === slug || (prefix === 'terrain' && taggedEntry === slug));
    assert.ok(!isDraftRoute, `${slug}: draft route, redirect, or child log was built: ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    const backlinks = html.match(/<section class="section backlinks">[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.ok(!backlinks.includes(`href="/posts/${slug}"`), `${slug}: draft must not appear in backlinks`);
  }
  for (const route of ['/', '/posts', '/notes', '/terrain']) {
    assert.ok(!htmlFor(route).includes(`href="/posts/${slug}"`), `${slug}: draft must not appear on ${route}`);
  }
  assert.ok(!writingLinks.includes(`https://vanshkumar.net/posts/${slug}`), `${slug}: draft must not appear in RSS`);
}

const headingDepths = (html) =>
  [...html.matchAll(/<h([1-6])(?:\s|>)/g)].map((match) => Number(match[1]));

const homeHeadings = headingDepths(htmlFor('/'));
assert.equal(
  homeHeadings.filter((depth) => depth === 1).length,
  1,
  'homepage should contain exactly one H1'
);

builtHtmlFiles
  .forEach((file) => {
    const html = fs.readFileSync(file, 'utf8');
    for (const [tag, src] of html.matchAll(/<img\b[^>]*?\ssrc="([^"]*)"[^>]*>/g)) {
      assert.doesNotMatch(tag, /\sclass="[^"]*\bwikilink-missing\b/, `${file}: unresolved image embed: ${src}`);
      if (!src.startsWith('/assets/')) continue;
      const asset = decodeURIComponent(src.split(/[?#]/)[0].replaceAll('&amp;', '&'));
      const image = fs.statSync(path.join(dist, asset), { throwIfNoEntry: false });
      assert.ok(image?.isFile(), `${file}: missing image: ${asset}`);
    }
    if (file !== fileForRoute('/')) {
      assert.equal(subscriptionEmbeds(html).length, 0, `${file}: subscription signup belongs on the homepage only`);
    }
    if (!/<article class="article">/.test(html)) return;
    assert.doesNotMatch(html, /class="katex-error"/, `${file}: math must render without errors`);
    assert.doesNotMatch(html, /id="MathJax-script"/, `${file}: prose must not be reparsed as client-side math`);

    const depths = headingDepths(html);
    assert.equal(depths[0], 1, `${file}: article page should start with an H1`);
    assert.equal(
      depths.filter((depth) => depth === 1).length,
      1,
      `${file}: article page should contain exactly one H1`
    );
    depths.slice(1).forEach((depth, index) => {
      const previous = depths[index];
      assert.ok(
        depth <= previous + 1,
        `${file}: heading hierarchy should not jump from H${previous} to H${depth}`
      );
    });
  });

walk(path.join(dist, 'homepage-variants'))
  .filter((file) => file.endsWith('.html'))
  .forEach((file) => {
    assert.match(fs.readFileSync(file, 'utf8'), /<meta name="robots" content="noindex">/, `${file} must remain noindex`);
  });

console.log('Verified canonical writing routes, redirects, metadata, homepage, archives, Poems, Shelf, RSS, and prototype isolation.');
