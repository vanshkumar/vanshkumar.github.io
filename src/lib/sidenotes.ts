const wideScreen = window.matchMedia('screen and (min-width: 80em)');
const maxNoteLines = 16;

for (const prose of document.querySelectorAll<HTMLElement>('.article > .prose')) {
  const footnotes = prose.querySelector(':scope > [data-footnotes]');
  if (!footnotes) continue;

  const referencesByNote = new Map<string, HTMLAnchorElement[]>();
  for (const reference of prose.querySelectorAll<HTMLAnchorElement>('a[data-footnote-ref]')) {
    if (footnotes.contains(reference)) continue;

    const target = reference.getAttribute('href') ?? '';
    const references = referencesByNote.get(target) ?? [];
    references.push(reference);
    referencesByNote.set(target, references);
  }

  const candidates = Array.from(footnotes.querySelectorAll<HTMLLIElement>(':scope > ol > li[id]'))
    .filter((note) => note.children.length === 1 && note.firstElementChild?.matches('p:not(:has(img, audio, video, iframe))'))
    .flatMap((note) => {
      const references = referencesByNote.get(`#${note.id}`);
      return references ? [{ note, references }] : [];
    });
  if (!candidates.length) continue;

  function placeNotes() {
    const showMargin = wideScreen.matches;
    prose.style.removeProperty('--sidenote-space');
    for (const { note } of candidates) note.toggleAttribute('data-sidenote', showMargin);
    if (!showMargin) return;

    // Measure in the margin before deciding which notes can fit there.
    const proseTop = prose.getBoundingClientRect().top;
    const measured = candidates.map(({ note, references }) => {
      const reference = references.find((link) => link.getClientRects().length > 0)?.getBoundingClientRect();
      const bounds = note.getBoundingClientRect();
      const lineHeight = parseFloat(getComputedStyle(note).lineHeight);
      const gap = lineHeight * 0.7;
      const maxHeight = maxNoteLines * lineHeight + 1;
      return {
        note,
        idealTop: reference ? reference.top - proseTop : Infinity,
        height: bounds.height,
        gap,
        maxOffset: maxHeight + gap,
        fits: bounds.height <= maxHeight && note.scrollWidth <= note.clientWidth + 1,
      };
    });
    measured.sort((a, b) => a.idealTop - b.idealTop);

    let lastBottom = -Infinity;
    for (const { note, idealTop, height, gap, maxOffset, fits } of measured) {
      const top = Math.max(idealTop, lastBottom + gap);
      if (!fits || !Number.isFinite(idealTop) || top - idealTop > maxOffset) {
        note.removeAttribute('data-sidenote');
        continue;
      }

      note.style.setProperty('--sidenote-top', `${top}px`);
      lastBottom = top + height;
    }

    // Leave room for a sidenote next to the last few lines of the article.
    const extraSpace = Math.ceil(lastBottom - prose.getBoundingClientRect().height);
    if (extraSpace > 0) prose.style.setProperty('--sidenote-space', `${extraSpace}px`);
  }

  let frame = 0;
  function scheduleLayout() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      placeNotes();
    });
  }

  placeNotes();
  window.addEventListener('resize', scheduleLayout);
  wideScreen.addEventListener('change', scheduleLayout);
  new ResizeObserver(scheduleLayout).observe(prose);
  document.fonts.ready.then(scheduleLayout);
}
