import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  WIKI_INDEX_COLLECTIONS,
  isWikiAssetTarget,
  legacyCollectionsFor,
  normalizeWikiHeading,
  normalizeWikiTarget,
  urlForEntry
} from './wiki-routing.mjs';

const walkFiles = (dir) => {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  entries.forEach((entry) => {
    if (entry.name.startsWith('.')) return;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  });
  return files;
};

export const buildWikiIndex = (root) => {
  const contentRoot = path.join(root, 'src', 'content');
  // Pages can restore the published assets without checking out their originals.
  const published = path.join(root, 'public', 'assets');
  const assetsDir = fs.existsSync(published) ? published : path.join(root, 'vault', 'assets');
  const emptyCollections = [];
  const lookup = new Map();
  const permalinks = new Set();

  const addIfMissing = (key, url) => {
    if (!lookup.has(key)) {
      lookup.set(key, url);
    }
  };

  WIKI_INDEX_COLLECTIONS.forEach((collection) => {
    const collectionDir = path.join(contentRoot, collection);
    const files = fs.existsSync(collectionDir)
      ? walkFiles(collectionDir).filter((file) => file.endsWith('.md'))
      : [];
    if (!files.length) emptyCollections.push(collection);
    files.forEach((filePath) => {
      const slug = path
        .relative(collectionDir, filePath)
        .replace(/\\/g, '/')
        .replace(/\.md$/, '');
      const file = fs.readFileSync(filePath, 'utf8');
      const { data } = matter(file);
      const url = urlForEntry(collection, slug, data);
      permalinks.add(url);
      addIfMissing(normalizeWikiTarget(slug), url);
      if (collection === 'logs') {
        addIfMissing(normalizeWikiTarget(path.basename(slug)), url);
      }
      if (collection !== 'pages') {
        addIfMissing(normalizeWikiTarget(`${collection}/${slug}`), url);
        legacyCollectionsFor(collection).forEach((legacyCollection) => {
          addIfMissing(normalizeWikiTarget(`${legacyCollection}/${slug}`), url);
        });
      }

      if (data.title) {
        addIfMissing(normalizeWikiTarget(String(data.title)), url);
      }
      const aliases = Array.isArray(data.aliases)
        ? data.aliases
        : data.aliases
          ? [data.aliases]
          : [];
      aliases.forEach((alias) => {
        addIfMissing(normalizeWikiTarget(String(alias)), url);
      });
      if (collection === 'terrain' && Array.isArray(data.tags)) {
        data.tags.forEach((tag) => {
          addIfMissing(normalizeWikiTarget(`${tag}/${slug}`), url);
        });
      }
    });
  });

  if (fs.existsSync(assetsDir)) {
    const assets = walkFiles(assetsDir);
    assets.forEach((filePath) => {
      const rel = path.relative(assetsDir, filePath).replace(/\\/g, '/');
      if (!rel) return;
      permalinks.add(`/assets/${rel}`);
    });
  }

  const urlResolver = (name) => {
    const [raw, hash] = String(name).split('#');
    const normalized = normalizeWikiTarget(raw);
    if (isWikiAssetTarget(raw)) {
      const cleaned = raw.replace(/^assets\//i, '');
      return `/assets/${cleaned}`;
    }
    const resolved = lookup.get(normalized) ?? normalized;
    if (!hash) return resolved;
    return `${resolved}#${normalizeWikiHeading(hash)}`;
  };

  return { urlResolver, permalinks: [...permalinks], emptyCollections };
};

// Flowershow takes the first suffix match, even for a missing page. Embeds
// bypass urlResolver. Check both forms so escaped ! and nested brackets can't
// hide a dependency. A false positive (e.g. inside code) only costs a render.
export const wikiDependencyDigest = (body, { urlResolver, permalinks }) => {
  const match = (path) => permalinks.find((url) => url.endsWith(path));
  const dependencies = [];
  for (const [, target] of body.matchAll(/(?=\[\[([^\]|\r\n]+))/g)) {
    const url = urlResolver(target);
    dependencies.push([url, match(url.split('#')[0]), match(target)]);
  }
  if (!dependencies.length) return null;
  return createHash('sha256').update(JSON.stringify(dependencies)).digest('hex');
};
