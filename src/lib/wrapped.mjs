import { firstDay, lastDay, monthNames, readingStats, statsEvents } from './reading-stats.mjs';
import { formatReadingDate } from './reading-log.mjs';

export const number = n => n.toLocaleString('en-US');
export const pageTotal = ({pages, pageCoverage, count}) =>
  pageCoverage === count ? number(pages) : pageCoverage ? `${number(pages)}+` : '—';
export const shortDate = date => formatReadingDate(date).split(',')[0];
export const shortTitle = book => book.title.split(': ')[0];

function milestone(events, target) {
  if (!target || target > events.length) return;
  // Rank the earliest and latest possible finish dates independently.
  // A partial date can affect the order without changing the milestone day.
  const nth = bound => events.map(e => bound(e.finished)).sort()[target - 1];
  const earliest = nth(firstDay);
  if (earliest === nth(lastDay)) return events.find(e => e.finished === earliest);
}

// Keep the completion and reference-edition rules in sync with the Stats page.
export function wrapped(books, year) {
  const all = statsEvents(books.map(({slug,data}) => ({slug, data:{...data,slug}})));
  const stats = readingStats(all, {year});
  const previous = readingStats(all, {year: year - 1});
  const chronological = [...stats.events].sort((a,b) => a.finished.localeCompare(b.finished));
  // A book can appear several times in the library but earns its award once.
  const firstBySlug = new Map();
  for (const event of chronological) {
    const slug = event.book.slug;
    if (!firstBySlug.has(slug)) firstBySlug.set(slug, event);
  }
  const matched = milestone(chronological, previous.count);
  const peak = stats.timeline.reduce((best, month) => month.pages > best.pages ? month : best);
  const uniquePeak = stats.pageCoverage === stats.count && !stats.partial.some(e => e.finished.length === 4)
    && stats.timeline.every(m => m === peak || m.pages < peak.pages);
  const yearNumber = e => e.book.publicationYear < 0 ? e.book.publicationYear + 1 : e.book.publicationYear;
  const byYear = chronological.filter(e => e.book.publicationYear).sort((a,b) => yearNumber(a)-yearNumber(b));
  const oldest = byYear[0], newest = byYear.at(-1);
  const span = byYear.length ? yearNumber(newest) - yearNumber(oldest) : 0;
  const days = span && oldest.finished.length === 10 && newest.finished.length === 10
    ? Math.abs(Date.parse(oldest.finished)-Date.parse(newest.finished))/86400000 : undefined;
  const byAuthor = name => chronological.filter(e => e.book.authors.includes(name));
  const genre = name => stats.buckets.genres.find(g => g.label === name)?.count ?? 0;
  return { ...stats, previous, chronological, firstBySlug, matched, peak, uniquePeak, oldest, newest, span, days, byAuthor, genre };
}

function doubleFeature({chronological, firstBySlug}) {
  // Look for the actual pair, even if either book was also read on another day.
  for (const anchor of chronological) {
    if (anchor.book.slug !== 'ficciones' || anchor.finished.length !== 10) continue;
    const sameDay = chronological.filter(e => e.finished === anchor.finished);
    const answer = sameDay.find(e => e.book.slug === 'how-to-read-a-book');
    if (sameDay.length !== 2 || !answer) continue;
    const options = [firstBySlug.get('kokoro'), answer, firstBySlug.get('the-prophet')];
    if (options.some(e => e?.finished.length !== 10)) return;
    const [,month,day] = anchor.finished.split('-').map(Number);
    const choices = options.map(e => ({title:shortTitle(e.book), correct:e === answer}));
    if (new Set(choices.map(c => c.title)).size !== choices.length) return;
    return {date:`${monthNames[month-1]} ${day}`, anchor:shortTitle(anchor.book), answer:shortTitle(answer.book), choices};
  }
}

export function story2026(stats) {
  const quiz = doubleFeature(stats);
  const dune = ['dune','dune-messiah','children-of-dune','god-emperor-of-dune','heretics-of-dune','chapterhouse-dune'];
  const herbert = stats.byAuthor('Frank Herbert').filter(e => dune.includes(e.book.slug));
  const sandPages = herbert.reduce((n,e) => n + (e.pages ?? 0), 0);
  const share = stats.pages && stats.pageCoverage === stats.count ? Math.round(sandPages/stats.pages*100) : undefined;
  const ishiguro = stats.byAuthor('Kazuo Ishiguro');
  const first = Number(ishiguro[0]?.finished.slice(5,7));
  const last = Number(ishiguro.at(-1)?.finished.slice(5,7));
  const ishiguroLast = first >= 3 && first <= 5 && last > 5 ? monthNames[last-1] : undefined;
  return {quiz, herbert, sandPages, share, ishiguro, ishiguroLast};
}
