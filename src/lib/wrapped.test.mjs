import assert from 'node:assert/strict';
import test from 'node:test';
import { wrapped, story2026, pageTotal } from './wrapped.mjs';

const book = (slug, finished, data = {}) => ({
  slug, data:{title:slug, authors:['A'], finished, ...data}
});

test('an earlier month counts toward the milestone, independently of coauthors and current status', () => {
  const recap = wrapped([
    book('second','2026-02-14',{authors:['A','B'], status:'currently-reading'}),
    book('undated', null), book('planned',undefined),
    book('first','2026-02-01'), book('prior','2025'), book('other','2025-04'),
    book('partial','2026-01')
  ],2026);
  assert.equal(recap.count,3);
  assert.equal(pageTotal(recap),'—');
  assert.equal(recap.previous.count,2);
  assert.equal(recap.matched.finished,'2026-02-01');
  assert.equal(recap.byAuthor('B').length,1);
  assert.equal(recap.newAuthors.length,1);
  assert.deepEqual(recap.chronological.map(e=>e.book.title), ['partial','first','second']);
});

test('the annual library counts every finish and gives each book one award position per year', () => {
  const recap = wrapped([
    book('twice','2025-10-01',{rereads:['2026-08-01','2026-03-01'], pageCount:200}),
    book('other','2026-05-01',{pageCount:120})
  ],2026);
  assert.deepEqual(recap.chronological.map(e=>e.id), ['twice-3','other-1','twice-2']);
  assert.equal(recap.firstBySlug.get('twice').id,'twice-3');
  assert.equal(recap.pages,520);
  assert.equal(recap.previous.pages,200);
  assert.equal(recap.matched.id,'twice-3');
  assert.equal(recap.newAuthors.length,0);
});

test('only report the matching day when every possible ordering agrees', () => {
  const match = (...dates) => wrapped([
    book('prior','2023'), book('other','2023-04'),
    ...dates.map((date,i) => book(String(i),date))
  ],2024).matched?.finished;
  assert.equal(match('2024-02-14'), undefined);
  assert.equal(match('2024-01-01','2024-02'), undefined);
  assert.equal(match('2024-02','2024-02-14','2024-03-01'), undefined);
  assert.equal(match('2024','2024-02-14','2024-03-01'), undefined);
  assert.equal(match('2024-02','2024-02-29'), '2024-02-29');
  assert.equal(match('2024','2024-02-14','2024-02-14'), '2024-02-14');
  assert.equal(match('2024-04','2024-02-14','2024-01-01'), '2024-02-14');
});

test('the peak month uses reference pages and the publication span skips year zero', () => {
  const recap = wrapped([
    book('ancient','2024-02-28',{publicationYear:-1, pageCount:500}),
    book('modern','2024-03-01',{publicationYear:1, pageCount:200}),
    book('unknown','2024-03-02')
  ],2024);
  assert.equal(recap.peak.label,'February');
  assert.equal(recap.uniquePeak,false);
  assert.equal(recap.span,1);
  assert.equal(recap.days,2);
  assert.equal(recap.matched,undefined);
  assert.equal(recap.pages,700);
  assert.equal(pageTotal(recap),'700+');
  assert.equal(pageTotal(recap.peak),'500');
});

test('new reads update the page leader, Dune share, author dates and genre counts', () => {
  const herbert = {authors:['Frank Herbert'], pageCount:400, genres:['science fiction']};
  const ishiguro = {authors:['Kazuo Ishiguro'], pageCount:200};
  const books = [
    book('dune','2026-06-01',herbert),
    book('spring','2026-04',ishiguro), book('autumn','2026-11-05',ishiguro)
  ];
  const initial = wrapped(books,2026);
  assert.equal(initial.uniquePeak,true);
  assert.equal(story2026(initial).share,50);
  assert.equal(story2026(initial).ishiguroLast,'November');

  books.push(book('other-herbert','2026-12-02',herbert));
  assert.equal(wrapped(books,2026).uniquePeak,false);
  books.push(book('winter','2026-12-03',ishiguro));
  const grown = wrapped(books,2026);
  const story = story2026(grown);
  assert.equal(grown.peak.label,'December');
  assert.equal(grown.peak.pages,600);
  assert.equal(grown.genre('science fiction'),2);
  assert.equal(story.sandPages,400);
  assert.equal(story.share,29);
  assert.equal(story.ishiguroLast,'December');
  const uncertain = wrapped([...books,book('partial','2026',{authors:ishiguro.authors})],2026);
  assert.equal(uncertain.uniquePeak,false);
  assert.equal(story2026(uncertain).share,undefined);
  assert.equal(story2026(uncertain).ishiguroLast,undefined);
});

test('a partially dated publication extreme changes the span without inventing a day gap', () => {
  const recap = wrapped([
    book('ancient','2026-10',{publicationYear:-300, publicationYearApproximate:true}),
    book('middle','2026-04-01',{publicationYear:1990}),
    book('modern','2026-10-09',{publicationYear:2025})
  ],2026);
  assert.equal(recap.oldest.book.title,'ancient');
  assert.equal(recap.span,2324);
  assert.equal(recap.days,undefined);
  assert.equal(wrapped([],2026).days,undefined);
});

test('the quiz needs the intended pair on one exact day and two valid distractors', () => {
  const quiz = (dates, extra = []) => story2026(wrapped([
    ...['ficciones','kokoro','how-to-read-a-book','the-prophet'].map((slug,i) => book(slug,dates[i])),
    ...extra
  ],2026)).quiz;
  const dates = ['2026-03-19','2026-02-16','2026-03-19','2026-03-04'];
  const valid = quiz(dates,[book('later','2026-11-30')]);
  assert.deepEqual(valid.choices.map(c => c.correct),[false,true,false]);
  assert.equal(valid.date,'March 19');
  assert.equal(quiz(dates.with(0,'2026-04-01').with(2,'2026-04-01')).date,'April 1');
  assert.equal(quiz(dates.with(0,'2026-03')),undefined);
  assert.equal(quiz(dates.with(2,'2026-03-20')),undefined);
  assert.equal(quiz(dates.with(1,dates[0])),undefined);
  assert.equal(quiz(dates.with(3,'2025-03-04')),undefined);
  assert.equal(quiz(dates,[book('third',dates[0])]),undefined);
});

test('a reread on another day preserves the quiz while a third finish on that day hides it', () => {
  const books = [
    book('ficciones','2026-03-19',{rereads:['2026-10-10']}),
    book('how-to-read-a-book','2026-01-01',{rereads:['2026-03-19']}),
    book('kokoro','2026-02-16'), book('the-prophet','2026-03-04')
  ];
  const quiz = story2026(wrapped(books,2026)).quiz;
  assert.equal(quiz.date,'March 19');
  assert.deepEqual(quiz.choices.map(c => c.correct),[false,true,false]);
  books[2].data.rereads = ['2026-03-19'];
  assert.equal(story2026(wrapped(books,2026)).quiz,undefined);
});
