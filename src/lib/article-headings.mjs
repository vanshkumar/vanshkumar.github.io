import path from 'node:path';

const normalizeHeadings = (node, outline) => {
  if (node.type === 'heading') {
    // Compare authored levels to find siblings, then count parents below the page title.
    while (outline.length && outline.at(-1) >= node.depth) {
      outline.pop();
    }
    outline.push(node.depth);
    node.depth = Math.min(6, outline.length + 1);
    return;
  }

  // Footnotes render at the end, regardless of where their definitions appear.
  const childOutline = node.type === 'footnoteDefinition' ? [] : outline;
  node.children?.forEach((child) => normalizeHeadings(child, childOutline));
};

export const remarkArticleHeadings = ({ contentRoot }) => (tree, file) => {
  if (!file.path) return;
  const [collection] = path.relative(contentRoot, file.path).split(path.sep);
  if (['terrain', 'shelf', 'logs'].includes(collection)) normalizeHeadings(tree, []);
};
