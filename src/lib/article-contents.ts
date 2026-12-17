export function addArticleContents(prose: HTMLElement) {
  // Direct children exclude headings in footnotes, quotes and folded callouts.
  const headings = Array.from(prose.querySelectorAll<HTMLElement>(':scope > :is(h2, h3)[id]'))
    .filter((heading) => heading.id && heading.textContent?.trim());
  if (headings.length < 3) return;

  // Native fragment navigation tracks images and fonts as they load. A smooth
  // scroll instead stops at the heading's position before the layout settled.
  if (location.hash && document.readyState !== 'complete') {
    const root = document.documentElement;
    root.style.scrollBehavior = 'auto';
    window.addEventListener('pageshow', () => root.style.removeProperty('scroll-behavior'), { once: true });
  }

  const nav = document.createElement('nav');
  nav.className = 'article-contents';
  nav.setAttribute('aria-label', prose.dataset.contentsLabel!);
  const links = headings.map((heading) => {
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(heading.id);
    link.textContent = heading.textContent!.trim();
    if (heading.tagName === 'H3') link.className = 'subsection';
    nav.append(link);
    return link;
  });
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
  function updateCurrent(resized = false) {
    const { top, height } = nav.getBoundingClientRect();
    if (!height) return;

    const index = currentSection(top);
    if (index === current && !resized) return;
    if (index !== current) {
      links[current]?.removeAttribute('aria-current');
      current = index;
      links[current]?.setAttribute('aria-current', 'location');
    }

    // Scroll only the outline when a long list would hide the current link.
    const link = links[index];
    if (index <= 0) {
      nav.scrollTop = 0;
    } else if (link.offsetTop < nav.scrollTop) {
      nav.scrollTop = link.offsetTop;
    } else if (link.offsetTop + link.offsetHeight > nav.scrollTop + height) {
      nav.scrollTop = link.offsetTop + link.offsetHeight - height;
    }
  }

  const refresh = () => updateCurrent(true);
  window.addEventListener('scroll', () => updateCurrent(), { passive: true });
  window.addEventListener('hashchange', () => updateCurrent());
  window.addEventListener('resize', refresh);
  const observer = new ResizeObserver(refresh);
  observer.observe(prose);
  observer.observe(nav);
}
