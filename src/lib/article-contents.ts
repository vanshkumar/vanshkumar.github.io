interface Branch {
  parent: HTMLAnchorElement;
  toggle: HTMLButtonElement;
  children: HTMLElement;
  manual?: boolean;
}

function addBranch(list: HTMLElement, parent: HTMLAnchorElement, index: number, label: string): Branch {
  const row = document.createElement('div');
  row.className = 'contents-row';
  const children = document.createElement('div');
  children.id = 'contents-children-' + index;
  children.className = 'contents-children';
  children.hidden = true;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.setAttribute('aria-label', `${label} (${parent.textContent})`);
  toggle.setAttribute('aria-controls', children.id);
  toggle.setAttribute('aria-expanded', 'false');
  row.append(toggle, parent);
  list.append(row, children);
  return { parent, toggle, children };
}

export function addArticleContents(prose: HTMLElement) {
  // Direct children exclude headings in footnotes, quotes and folded callouts.
  const headings = Array.from(prose.querySelectorAll<HTMLElement>(':scope > :is(h2, h3, h4, h5)[id]'))
    .filter((heading) => heading.id && heading.textContent?.trim());
  if (headings.length < 3) return;

  // Native fragment navigation tracks images and fonts as they load. A smooth
  // scroll instead stops at the heading's position before the layout settled.
  if (location.hash && document.readyState !== 'complete') {
    const root = document.documentElement;
    root.style.scrollBehavior = 'auto';
    window.addEventListener('pageshow', () => root.style.removeProperty('scroll-behavior'), { once: true });
  }

  const wideScreen = window.matchMedia('screen and (min-width: 80em)');
  const label = prose.dataset.contentsLabel!;
  const nav = document.createElement('nav');
  nav.className = 'article-contents';
  nav.setAttribute('aria-label', label);
  const list = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = label;
  list.open = wideScreen.matches;
  list.append(summary);
  nav.append(list);

  const branches: Branch[] = [];
  // Keep H2 and H3 visible. Each deeper level belongs to the preceding parent.
  const containers: HTMLElement[] = [];
  const links = headings.map((heading, index) => {
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(heading.id);
    link.textContent = heading.textContent!.trim();
    const level = Number(heading.tagName[1]);
    if (level === 3) link.className = 'subsection';
    containers.length = level + 1;
    const container = containers[level] ?? list;

    if (level >= 3 && headings[index + 1]?.tagName === 'H' + (level + 1)) {
      const branch = addBranch(container, link, index, label);
      branches.push(branch);
      branch.toggle.addEventListener('click', () => {
        branch.manual = branch.children.hidden;
        const active = showCurrent();
        if (active && branch.children.contains(active)) keepVisible(active);
      });
      containers[level + 1] = branch.children;
    } else {
      container.append(link);
    }
    return link;
  });
  // Resolve a folded inner group to its parent before checking the outer group.
  branches.reverse();
  prose.before(nav);

  function currentSection(top: number) {
    // Several links can land at the same scroll position near the end of a page.
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
      const target = headings.findIndex((heading) =>
        heading.matches(':target') && heading.getBoundingClientRect().top >= top - 2
      );
      if (target !== -1) return target;
      if (window.scrollY > 0) return headings.length - 1;
    }

    // Allow for fractional scroll positions without picking up the next subsection.
    return headings.findLastIndex((heading) => heading.getBoundingClientRect().top <= top + 16);
  }

  let current = -1;
  let highlighted: HTMLAnchorElement | null = null;
  function showCurrent() {
    let link = current < 0 ? null : links[current];
    for (const branch of branches) {
      const inside = branch.parent === link || branch.children.contains(link);
      // A manual fold lasts until we leave the section. Deliberately opened
      // groups stay available while the reader browses other sections.
      if (!inside && branch.manual === false) branch.manual = undefined;
      const expanded = branch.manual ?? inside;
      if (branch.children.hidden === expanded) {
        if (!expanded && branch.children.contains(document.activeElement)) {
          branch.toggle.focus({ preventScroll: true });
        }
        branch.children.hidden = !expanded;
        branch.toggle.setAttribute('aria-expanded', String(expanded));
      }
      if (inside && !expanded) link = branch.parent;
    }
    if (link !== highlighted) {
      highlighted?.removeAttribute('aria-current');
      highlighted = link;
      highlighted?.setAttribute('aria-current', 'location');
    }
    return link;
  }

  function updateCurrent(resized = false) {
    // The inline list moves with the page. Only the sticky margin follows the reader.
    if (!wideScreen.matches) return;
    const { top, height } = nav.getBoundingClientRect();
    if (!height) return;

    const index = currentSection(top);
    if (index === current && !resized) return;
    current = index;
    const link = showCurrent();

    if (!link || index === 0) {
      nav.scrollTop = 0;
    } else {
      keepVisible(link);
    }
  }

  // Scroll only the outline when a long list would hide the current link.
  function keepVisible(link: HTMLAnchorElement) {
    if (link.offsetTop < nav.scrollTop) {
      nav.scrollTop = link.offsetTop;
    } else if (link.offsetTop + link.offsetHeight > nav.scrollTop + nav.clientHeight) {
      nav.scrollTop = link.offsetTop + link.offsetHeight - nav.clientHeight;
    }
  }

  const refresh = () => updateCurrent(true);
  wideScreen.addEventListener('change', () => {
    list.open = wideScreen.matches;
    current = -1;
    showCurrent();
    refresh();
  });
  window.addEventListener('scroll', () => updateCurrent(), { passive: true });
  window.addEventListener('hashchange', () => {
    const target = links.find(link => link.hash === location.hash);
    for (const branch of branches) {
      if (target && branch.children.contains(target) && branch.manual === false) branch.manual = undefined;
    }
    refresh();
  });
  window.addEventListener('resize', refresh);
  const observer = new ResizeObserver(refresh);
  observer.observe(prose);
}
