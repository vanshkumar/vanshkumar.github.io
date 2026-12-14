import { readingStats, statsEvents } from './reading-stats.mjs';
import { formatReadingDate } from './reading-log.mjs';

export const number = n => n.toLocaleString('en-US');
export const shortDate = date => formatReadingDate(date).split(',')[0];
export const shortTitle = book => book.title.split(': ')[0];

// Keep the completion and reference-edition rules in sync with the Stats page.
export function wrapped(books, year) {
  const all = statsEvents(books);
  const stats = readingStats(all, {year});
  const previous = readingStats(all, {year: year - 1});
  const chronological = [...stats.events].sort((a,b) => a.finished.localeCompare(b.finished));
  const dated = chronological.filter(e => e.finished.length === 10);
  const matched = previous.count ? dated[previous.count - 1] : undefined;
  const peak = stats.timeline.reduce((best, month) => month.pages > best.pages ? month : best);
  const yearNumber = e => e.book.publicationYear < 0 ? e.book.publicationYear + 1 : e.book.publicationYear;
  const byYear = dated.filter(e => e.book.publicationYear).sort((a,b) => yearNumber(a)-yearNumber(b));
  const oldest = byYear[0], newest = byYear.at(-1);
  const span = byYear.length ? yearNumber(newest) - yearNumber(oldest) : 0;
  const days = byYear.length ? Math.abs(Date.parse(oldest.finished)-Date.parse(newest.finished))/86400000 : 0;
  const byAuthor = name => chronological.filter(e => e.book.authors.includes(name));
  const genre = name => stats.buckets.genres.find(g => g.label === name)?.count ?? 0;
  return { ...stats, previous, chronological, matched, peak, oldest, newest, span, days, byAuthor, genre };
}
