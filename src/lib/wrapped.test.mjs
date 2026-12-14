import assert from 'node:assert/strict';
import test from 'node:test';
import { wrapped } from './wrapped.mjs';

const book = (slug, finished, data = {}) => ({
  slug, data:{title:slug, authors:['A'], finished, ...data}
});

test('the prior year milestone uses exact completions, independently of coauthors and current status', () => {
  const recap = wrapped([
    book('second','2026-02-14',{authors:['A','B'], status:'currently-reading'}),
    book('undated', null), book('planned',undefined),
    book('first','2026-02-01'), book('prior','2025'), book('other','2025-04'),
    book('partial','2026-01')
  ],2026);
  assert.equal(recap.count,3);
  assert.equal(recap.matched.finished,'2026-02-14');
  assert.equal(recap.byAuthor('B').length,1);
  assert.equal(recap.newAuthors.length,1);
  assert.deepEqual(recap.chronological.map(e=>e.book.title), ['partial','first','second']);
});

test('the peak month uses reference pages and the publication span skips year zero', () => {
  const recap = wrapped([
    book('ancient','2024-02-28',{publicationYear:-1, pageCount:500}),
    book('modern','2024-03-01',{publicationYear:1, pageCount:200}),
    book('unknown','2024-03-02')
  ],2024);
  assert.equal(recap.peak.label,'February');
  assert.equal(recap.span,1);
  assert.equal(recap.days,2);
  assert.equal(recap.matched,undefined);
  assert.equal(recap.pages,700);
});
