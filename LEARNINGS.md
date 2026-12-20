# Learnings

## What Has Worked

**[2026-12-20] — Paragraph endings in long reads**
- Observation: At 390px in Chrome, `text-wrap: pretty` reduced one-word final lines from 181 to 56 across 955 ordinary paragraphs in Posts, Notes, logs and Shelf notes. The total stayed at 6,534 lines. The phone test used the site's Caslon fixture and excluded paragraphs with forced breaks, footnote markers, images or math.
- Action: For future wrapping comparisons, count the last two words across inline markup and check the same paragraphs after the fonts load. Use the opening of “Is intrinsic motivation real?” in Virtue should stay its own reward to see the effect on a paragraph with a link and bold text.
- Confidence: high

**[2026-12-20] — Measuring the Shelf grid in Chrome**
- Observation: On GitHub Actions, separate Playwright measurements during the smooth scroll to `/shelf/#reading-log` put the first title about 183px above the bottom of its own date. The local run missed this timing issue.
- Action: For layout checks, open `/shelf/` without the fragment and read each date and title together in one `evaluateAll` call. This also lets the test check every log entry at each width.
- Confidence: high

**[2026-12-20] — Keeping larger footnote links with the text**
- Observation: An inline-block superscript let Chrome strand the reference on a new line after “sick” in the 2026 Annual Review at 375px. Adding padding and transparent borders to inline links kept the markers with their words and gave Blindsight’s first three links separate 25px tap areas. The 1440px layout still placed 46 notes in the margin.
- Action: Keep the numbered references inline. Test the repeated first note in Blindsight by following its second return arrow, and check that the highlight lands on the corresponding reference.
- Confidence: high

**[2026-12-20] — Larger calendar and chart labels**
- Observation: At 320px, adjacent month names could touch when Word Garden aligned the final month to the right. Centering labels over the starting week and right-aligning only the last column left about 7px between the closest simulated labels. In Stats, selecting an even month can put its name between two visible labels.
- Action: Check the final month in both Word Garden rows and focus an active day near each edge. For the narrow Stats chart, keep the selected month visible and hide its immediate neighbors.
- Confidence: high

**[2026-12-20] — Measuring the tradeoff in mobile Shelf dates**
- Observation: With the shared 1rem gutters, stacking the full date above each book at 320px reduced titles spanning at least four lines from 38 to 1 across 129 entries with almost no change in log height. At 360px this saved 16 long wraps and added 10% to the log height. At 390px it saved nine and added 18%.
- Action: When trying stacked dates, compare both title line counts and total log height around 360px. Keep the full year visible in either arrangement.
- Confidence: high

**[2026-12-20] — Previewing article type and both margins together**
- Observation: The larger reading text starts at 48em, while the margin layout starts at 80em. At 1440px, the 2026 Annual Review showed 19.36px prose alongside a 14.08px outline and 14.43px sidenotes.
- Action: Use the 2026 Annual Review at 1440px to compare all three sizes together. Check the intermediate width separately for larger prose with inline Contents and endnotes.
- Confidence: high

**[2026-12-20] — Checking reading size at the full article width**
- Observation: At 1440px, using 1.1rem Libre Caslon Text in the 710px column reduced the median full line in Posts and Notes from 83 to 76 characters. All 46 margin notes stayed in the margin. The Shelf overview, Stats and poems kept their own sizing through the layout’s `proseClass` prop.
- Action: Use the default `reading-prose` class for long-form pages. When changing its size, compare full paragraph lines after the fonts load and check the margin notes alongside them.
- Confidence: high

**[2026-12-20] — Linking to local Astro previews**
- Observation: With this repository’s `trailingSlash: 'never'`, Astro preview returned 404 for `/posts/impact/` and served the built article at `/posts/impact`. The browser test server accepts both.
- Action: Share extensionless preview links without a final slash and verify them against the running Astro server.
- Confidence: high

**[2026-12-20] — Tracing extra space on Posts and Notes**
- Observation: The built canonical Posts and Notes also contain the `body` rule from `RedirectLayout.astro`. Its `3rem 1.25rem` padding adds 53px above the masthead and 22px on either side. At 320px, Impact had 246px of prose width while Now had 290px. Both passed the horizontal overflow check.
- Action: Compare computed body padding and prose bounds on a Post, a Note and Now at 320px and 680px. Scope redirect padding to a redirect-only class when addressing this, and keep one shared gutter through tablet widths.
- Confidence: high

**[2026-12-20] — Detecting split totals in Shelf Stats**
- Observation: At 320px the 2026 estimated page total put the final zero of 12,250 on a second line despite matching scroll and client widths. One label and value per row held both the 2026 and All time totals on single lines in a browser preview.
- Action: Check the rendered line count of each `.stats-summary dd` with a five-digit total, including its thousands separator, when testing narrow Stats layouts.
- Confidence: high

**[2026-12-20] — Nested sections in the Annual Review**
- Observation: The five H5 questions under “My answers” sit inside two folds. At 1280×420, manually reopening the inner group left the last highlighted question below the sidebar until the next scroll event.
- Action: Resolve the inner fold before its parent. When reopening the active group, check the highlighted link’s position within the sidebar. Use a long H5 group in the browser test so edits to the 2026 review keep the case covered.
- Confidence: high

**[2026-12-20] — Article heading and list spacing**
- Observation: The original “Very detailed notes” H4 was only 0.88px larger than regular body text. Nested bullets had no top margin, while siblings had 0.45rem.
- Action: Keep the bold serif H4 and semibold sans-serif H5 visually distinct. Check the March entry in the 2026 review when changing list spacing, including the gap between the parent bullet and its first nested list.
- Confidence: high

**[2026-12-20] — Refreshing Shelf Wrapped downloads**
- Observation: The December 13 standalone HTML and poster still showed 41 books after the live recap picked up the December 16 reread. The offline page embeds the built reading log, fonts and poster script.
- Action: Rebuild the standalone file from `dist/shelf/2026/index.html` after log changes. Check its rows against the log with networking disabled, then use its Save poster button to regenerate the matching PNG.
- Confidence: high

**[2026-12-20] — Inline article contents on narrow screens**
- Observation: The 2025 Annual Review has a hand-written contents list, and three articles start with an H2 whose top margin stacks with the space under the inline outline. The desktop scroll tracker also needs a width check now that the narrow outline has a visible summary.
- Action: Keep the generated nav next to the prose and hide the old list only when the generated one is present on screen. Below 80em, reset the first visible block’s top margin and let the native disclosure stay open on jumps so Back returns to the selected link.
- Confidence: high

**[2026-12-20] — Left-hand outline arrows**
- Observation: The 1.6rem subsection indent fits a 28px toggle. Using that space for the smaller arrow keeps expandable labels aligned with their siblings and lets the 2025 Annual Review’s longer labels fit on one line.
- Action: Keep the button before its link in the same grid cell, aligned to the first line. Keep the row unpositioned so link offsets for scrolling stay relative to the sticky outline.
- Confidence: high

**[2026-12-20] — Verifying a Shelf Wrapped release**
- Observation: Vault backup `79d934f` included the entire Shelf Wrapped implementation, including the Astro route and font dependencies. The live recap subsequently showed 42 completions and the 41 originally authored awards.
- Action: For a delayed publish request, compare the live `data-read-id` sequence with the year's chronological log and check the link from Shelf before pushing. Award count is independent of completion count.
- Confidence: high

**[2026-12-20] — Keyboard focus when the outline folds**
- Observation: In both annual reviews, Chrome dropped focus to the page body when scrolling into the next section hid a focused link in the left margin.
- Action: Move focus to the group’s toggle with `preventScroll: true` before hiding its links. Test by focusing a child in an automatically opened group and scrolling the next section heading into view without clicking its link.
- Confidence: high

**[2026-12-20] — Third-level article contents**
- Observation: The 2026 Annual Review starts with Markdown H1s, so the seven `###` headings under Pathless Path render as H4s. The user wants Pathless Path and its siblings visible by default, with the next level folded. The 2025 review has intervening content between parent and child headings.
- Action: Group direct H4s by the preceding H3 in heading order, keep H2 and H3 links visible, and reveal the active group for fragment navigation. Test against the sequence of headings rather than an adjacent-sibling selector.
- Confidence: high

**[2026-12-17] — Publishing new posts with cached Markdown**
- Observation: Adding a post that resolved a missing alias made Astro render 312 Markdown files with the global wiki index in its config. With per-file link hashes, just the post and one referring article rendered. Adding an unlinked post rendered one file. Both incremental builds matched forced builds byte for byte.
- Action: This supersedes the global lookup hash below. Keep the changing index inside the remark plugin closure and fingerprint resolved links in generated YAML comments after asset sync. Include the first suffix match and the literal embed target because Flowershow bypasses the URL resolver for embeds.
- Confidence: high

**[2026-12-17] — Pages builds on ARM**
- Observation: All 1,393 files from ARM run 50238642924 matched the x64 deployment byte for byte, including the WebP pages. The ARM runner already had Node 24. The x64 run 50238043629 spent 20.6 seconds queued before any workflow steps started.
- Action: Keep the architecture and Node version in the dependencies cache key. When only the asset hash differs, move the restored public directory aside before expanding the sparse checkout. In a local check this removed both an obsolete public file and an obsolete vault image.
- Confidence: high

**[2026-12-17] — Pages upload and test CPU**
- Observation: Pages accepted the 71.9 MB uncompressed ZIP in run 50237803706. The upload took 3.18 seconds versus 3.37 seconds for the prior 63.8 MB ZIP. Running the 84 tests in one Node process took 1.70 seconds on the new runner and reduced CPU use alongside Astro locally.
- Action: Keep a single `artifact.tar` in the ZIP, including `.nojekyll`, and pass the archive name through to Chrome. Scope shared test execution to the Pages build. A workflow edit invalidates the app cache, so time a subsequent push separately.
- Confidence: high

**[2026-12-17] — Caching Pages builds across writing edits**
- Observation: A filtered checkout retained the full Word Garden history in 15.45 MiB of Git objects. Fresh checkouts with either, both or neither of the app and public caches produced the same 1,393 files. Changing a wiki alias alone leaves the permalink list unchanged.
- Action: Use Git tree IDs for sources outside the sparse checkout and include the Coffee Rush relay setting in the app key. Keep Astro's store separate and hash the wiki lookup in the Markdown options so unchanged articles pick up new targets. Measure publication through Pages reporting success on the build runner. Chrome checks the uploaded artifact afterward, superseding the separate deploy job.
- Confidence: high

**[2026-12-17] — Pages checks on a hosted runner**
- Observation: The same six Chrome tests took 5.2 and 19.4 seconds on two hosted runners. Rerunning the build in run 50232822157 left two artifacts named `github-pages` and both deploy attempts rejected the ambiguous name.
- Action: Install Playwright from the separate `e2e/` lockfile in a job alongside deployment. Use the build attempt's artifact name for upload, browser download and both deploy steps so a deploy-only retry still uses the successful build.
- Confidence: high

**[2026-12-17] — Fast browser checks for Pages**
- Observation: Serving the three Apartment planning floor plans and local fonts through the test server let Chrome reuse both on reload. With the four app builds overlapping, the deployment shell steps took 9.8–9.9 seconds locally including Playwright, down from 11.5–11.7 seconds. The assembled files matched byte for byte.
- Action: Keep normal motion for the cold fragment test and use reduced motion for the two outline click tests. Serve the assembled `site/` with the runner's Chrome, keep Playwright request routing off for the warm cache check and wait for each app's exit status before assembling.
- Confidence: high

**[2026-12-17] — Uncertain authorship in the neuro inbox**
- Observation: The original mathematical-language note in `97c80c4` has the vault’s only three full-path links into the neuro inbox. Those links shortened in `ae626d0` when the memo script switched to short links for existing notes. Two passages in the hypothesis-tree note resemble the saved Claude draft without matching it exactly.
- Action: Search for `unconfirmed` to find all six tentative attributions. The four March 9 notes on dendritic computation, brain theory components, natural selection and simulation use `Possibly LLM-generated` for the weaker evidence. Keep them separate from the likely cases and confirmed passages.
- Confidence: high

**[2026-12-17] — Marking model wording in neuro notes**
- Observation: The neuron architecture note links Claude, but both prose paragraphs match a March 12 ChatGPT rewrite. The DNA example adapts one sentence and copies the next from Claude’s Neuronal Dynamics chapter 2 transcript. The ion-channel solution matches ChatGPT’s LaTeX.
- Action: Search for `LLM-generated` in the neuro inbox to find verified passages. Keep the architecture source link outside the callout and the equation attribution outside the math delimiters. The DNA highlight covers only the copied sentence.
- Confidence: high

**[2026-12-17] — Tracing authorship in the neuro inbox**
- Observation: Aliveline Day 30 separates Vansh’s rough list from Codex’s suggestions. Nine current neuro notes have predecessors in `afdc0c4` under `vault/traces/Dec2025Aliveline/`. The March 9 voice memo suggestion in `ae626d0` preserves both the spoken hypothesis-tree idea and Claude’s proposed draft.
- Action: Compare individual passages with the two sections of Day 30, earlier filenames and speaker-labelled transcripts. Check `vault/voice inbox/` in older backups for drafts. The current `_voice_inbox/.processed` file records inputs only.
- Confidence: high

**[2026-12-17] — Dating the Aliveline worm reading**
- Observation: The December 20, 2025 Day 17 log links Chenchen Li’s three posts under `ccli.substack.com` without naming her. The links and response were already in the 8:30 p.m. PST backup `29342e1`. An earlier December 18 entry also carried the Day 17 heading before renumbering.
- Action: Use the Substack URL and dated filename in `_posts/December 2025 Aliveline/` to identify the original entry. The backup time gives an upper bound on the reading time.
- Confidence: high

**[2026-12-16] — Buttondown migration assessment**
- Observation: Nine published Posts and Notes link to eight distinct articles on Vansh’s Substack. The homepage build check in `scripts/verify-build.mjs` recognizes only an iframe, while Buttondown also accepts a standard HTML signup form.
- Action: If switching to a native form, update the verifier to check its destination, placement after the Word Garden and absence on article pages. Keep the old archive available until those eight destinations have working replacements.
- Confidence: high

**[2026-12-16] — Ranker mobile layout**
- Observation: The ranker's form, comparison cards and result actions each caused horizontal scrolling independently at 320px. Applying `overflow-wrap: anywhere` at the app root also split the fixed-width Restart label across two lines.
- Action: Wrap long entries on `.card` and the result `.content` only. Check all three screens with a 50-character name and an unbroken description, including the action buttons below the results.
- Confidence: high

**[2026-12-16] — Article images and narrow screens**
- Observation: The Montessori note and Day 18 log built successfully with 22 unresolved Obsidian images. The wiki plugin emitted `img.wikilink-missing` with bare filenames. At 320px, seven more articles overflowed than at 390px, including a Shelf caption and list text without links.
- Action: Restore matching originals under `vault/assets/` and check both unresolved embeds and the files referenced by built `/assets/` images. Test prose at 320px as well as 390px and keep long-token wrapping on the article body so it reaches captions and nested lists.
- Confidence: high

**[2026-12-16] — First visit to a section link**
- Observation: On a cold visit to Apartment planning's `#180-window-place`, smooth scrolling stopped about 1,800px early as the floor plans loaded. Reserving image dimensions alone still left the heading 164px from the top after the fonts loaded. Letting the browser position the fragment without animation placed it at 39px.
- Action: On direct section links, leave initial positioning to the browser until `pageshow`, then restore the site's scroll preference. Test with delayed images and fonts and normal motion as well as a warm reload.
- Confidence: high

**[2026-12-16] — Reviewing the outline across window sizes**
- Observation: At 1920×1440, the final two links in The Structure of Scientific Revolutions land at the same scroll position. Shrinking the 2025 Annual Review from 1280×900 to 1280×420 also hid its highlighted link without changing the current section.
- Action: At the page bottom, check the visible fragment target on hash changes. Recheck the active link's position inside the outline after a resize even when the section stays the same. Test both routes when changing the outline.
- Confidence: high

**[2026-12-16] — Article contents in the left margin**
- Observation: The 2025 Annual Review has 16 H2/H3 sections outside its folded template. Highlighting at 20% of the viewport skipped ahead on seven jumps. The in-app browser landed 1.04px below the sticky top on Apartment planning's Window Place link. A 16px allowance matched all 129 links in Chrome.
- Action: Collect direct H2 and H3 children of `.prose` before SectionLinks appends its copy controls. Keep the scroll margin aligned with the sticky top, allow for fractional offsets and check adjacent headings in the review. Use Apartment planning to check both margins together.
- Confidence: high

**[2026-12-16] — Aliveline equations inside lists**
- Observation: The Day 23 predictor appeared as raw TeX between square brackets. Four-space-indented `$$` fences kept the display equation inside step 2. After formatting both logs, Day 21 and Day 23 retained their heading and list structure and all links.
- Action: In numbered project log steps, indent both fences and the equation to match the step’s continuation text. Use inline `$$…$$` around the symbols in the surrounding prose.
- Confidence: high

**[2026-12-16] — Literal dollar signs in site Markdown**
- Observation: The live 2026 Annual Review paired two `$2000` prices as one KaTeX expression. With `singleDollarTextMath: false` and double delimiters on the five Kuhn equations, only the Annual Review's rendered body changed. All 30 dollar signs in Arabian Nights stayed literal, including the two in its footnotes.
- Action: This supersedes the September 20 advice to escape currency. Write prices directly, use `$$f = ma$$` inline, and put each `$$` on its own line for display math. Existing `\$` escapes still work.
- Confidence: high

**[2026-12-16] — Rereads in the public reading log**
- Observation: Adding the December 16 reread of The Pathless Path kept its July 15, 2024 row and added 220 estimated pages to 2026. The log, Stats and Wrapped use completion IDs, while Shelf notes and annual awards belong to the book.
- Action: For an explicit reread, use the capture helper's top-level `reread: true`. Keep `finished` and append to `rereads` in storage order so earlier IDs stay stable. Use `replaceFinished` only for a confirmed correction. Leave previously removed StoryGraph repeats out of the log.
- Confidence: high

**[2026-12-15] — Measuring a split between two notes**
- Observation: Moving the November 17 through December 4 entries from The AoA Connection Course into Feeling my feelings added 2,164 words touched. The same 1,082 words appeared on both sides after ignoring date formatting. The original file remained, so Git's rename detection did not apply. A scan of the preceding 90 days found one other move of at least 50 matching words within a single backup, into Return it to Nature.
- Action: To assess a spike after splitting a note, compare the removed and added passages in the same backup or Weather saved diff using the tracker's word tokens. Check new links, introductions and subsequent entries separately. Literal line matching misses entries with restyled dates.
- Confidence: high

**[2026-12-14] — Annual review scratch section visibility**
- Observation: The live 2026 Annual Review renders the post’s `# Scratch` heading at `#scratch`. The live page and GitHub copy ended in March while the working copy continued through December.
- Action: For a visibility check, compare the local post, the default branch file and the live fragment separately. The exclusion for the `vault/scratch/` folder applies only to separate files there.
- Confidence: high

**[2026-12-14] — Dating experiments in running posts**
- Observation: `vault/Media fast 2027.md` has an October 15, 2026 post date and December 13 lastmod. Its dated entries put the actual start on October 16, 2026 and the stop on December 12, superseding a November plan to continue through year-end.
- Action: When building a timeline from this post, use the entries for the start, rule changes and stop. Keep the title and frontmatter dates for publication history.
- Confidence: high

**[2026-12-14] — Shelf Wrapped milestone dates**
- Observation: A January-only finish followed by February 1 and 14 matches a two-book prior year on February 1. A year-only finish in the same fixture leaves the matching day uncertain. The 2026 log itself has exact dates for all 41 finishes and matches 2025’s 25 books on July 19.
- Action: Rank the Stats `firstDay` and `lastDay` bounds separately across all annual completions. Show the milestone date only when both ranks agree. Keep the library’s display order separate from this calculation.
- Confidence: high

**[2026-12-14] — Comparing writing frequency with Word Garden**
- Observation: `getWordActivity` returns 53 Sunday-aligned weeks. Its `activeDays` total covers that entire calendar, and a day spent only updating an experiment log counts as active.
- Action: For a before-and-after comparison, flatten `weeks[].days`, filter to equal date ranges and count days with `touched > 0`. To check the log’s contribution, use the `runGit` option to append an exclusion for its path only to the `log` call. Keep the shared site allowlist unchanged.
- Confidence: high

**[2026-12-13] — Shelf Wrapped poster export**
- Observation: The running book’s trailing sneaker extends past the left edge of its inline SVG. The cover showed the whole shoe, but canvas clipped it in the downloaded poster. Expanding the exported viewBox to `-20 0 680 610` preserved the shoe in the 1080×1350 PNG.
- Action: Keep the padded SVG clone in `src/lib/wrapped-poster.ts` and inspect the actual poster download after changing the character’s pose.
- Confidence: high

**[2026-12-12] — Tracing rewrites across drafts and published text**
- Observation: The Aliveline retrospective starts in `vault/drafts/December 2025 Aliveline.md` at `afdc0c4`. The TJ article replaces the earlier lottery question in `b878ac8` under the same slug. Both look like new files in Git. In Self-reliance, `8259545` strikes out the plan and reverses the ending while retaining the old words.
- Action: For writing audits, match earlier drafts by subject and slug across deletions and additions. Read the Markdown diff alongside word counts so a crossed-out conclusion remains visible as a revision.
- Confidence: high

**[2026-12-12] — Recovering writing dates across vault moves**
- Observation: The installed Update modified date plugin fills a missing `date` from `file.stat.ctime`. Thirteen current files inherited May 27 and three inherited July 21 even though earlier revisions already contained the writing. The February 3 import in `896e196` retains two original date lists that were lost in `c312fd2`. Vault Weather also used the following UTC day for evening creations.
- Action: Preserve explicit dates across moves. For an inherited date, check older filenames, pre-vault `src/content/fixed-points/` and the prior Markdown body. Treat the earliest surviving `lastmod` as a bound on creation. Use Weather's `localDay` for new files and keep stored calendar dates unchanged. See `audits/vault-dates-2026-12-12.md` for the evidence behind `de9aea3`.
- Confidence: high

**[2026-12-12] — GitHub Support for the personal Pages repository**
- Observation: GitHub Support routed a history cleanup for this repository through the personal account under Repositories → Repository features → Branches. The Deletes form asks to remove an entire repository.
- Action: For a file-level cleanup after rewriting history, include the first changed commit and affected pull request count in the private ticket. Keep case details out of the site repository.
- Confidence: high

**[2026-12-12] — Verifying default branch protection**
- Observation: The repository’s “Don't kill it” ruleset applies to the default branch. It protects against branch deletion and non-fast-forward updates, with no bypass actors.
- Action: After an authorized ruleset change, compare the restored configuration with the saved original and verify both rules are effective on `main` using GitHub’s `rules/branches/main` endpoint.
- Confidence: high

**[2026-12-11] — Dating changes to Now and the Shelf**
- Observation: The Now page carries a May 27 site date. Its two learning questions were present in February, and the letter from Pasadena first appeared on August 25. The Shelf had a book grid in June and gained its reading log and statistics on October 21.
- Action: For a chronology of either page, date the specific passage or feature from its revision history. The current page date can cover several distinct versions.
- Confidence: high

**[2026-12-11] — Dating study sessions and notebook rereadings in Personal**
- Observation: The Anki changelogs in `How do we learn?/Anki/changelogs/` date individual card decisions across March and April. September’s Stream entries pair new captions with photographs of older handwritten pages.
- Action: Use the changelogs to date work on a chapter or paper. For Stream, use the entry date for the rereading and look for a date on the original page before assigning the idea to a month.
- Confidence: high

**[2026-12-11] — Annual review sources outside the periodic notes**
- Observation: Nine 2026 family dispatches in Personal’s `IRL/` run from January 11 through March 8. `Publish party.md` contains individually dated April and May pieces. The undated `Essays/Tennis financials.md` has a related Grand Slam data archive with July 2026 work in the separate `tennis-prize-money` repository.
- Action: For family milestones and short pieces, use the dispatch dates and the dates inside `Publish party.md`. Use the tennis repository’s July history to date the project independently of the undated essay stub.
- Confidence: high

**[2026-12-11] — Linking the annual review index to personal journals**
- Observation: The 2026 daily and weekly journals live in the separate `Personal` vault under `Periodic/Daily` and `Periodic/Weekly`. April 7 and April 24 each have a second, different entry in the site vault’s `scratch/` folder.
- Action: For sources in Personal, use an Obsidian open link with the vault name and encoded note path. Use a folder-qualified wikilink for each site scratch note so both entries from the same day can be reopened.
- Confidence: high

**[2026-12-11] — Reconstructing a month for the annual review**
- Observation: The annual-review reading index lists the PhD note under May 27, but the March 2 vault backup already contains its conclusion under the earlier filename `Should I apply for a formal PhD program?.md`. The index alone misses work from that month.
- Action: For month-by-month retrospectives, check the historical vault filenames and dated personal weekly notes alongside the site's reading index. Use the reading log's `finished` field to date book completions.
- Confidence: high

**[2026-12-10] — Shelf and project log heading coverage**
- Observation: A forced Astro build with H1 sections in The Structure of Scientific Revolutions and an H1 followed by H5 in Aliveline Day 4 preserved both pages’ heading levels and IDs. The renderer produced identical HTML for all seven existing Shelf notes and 32 project logs.
- Action: Match `terrain`, `shelf`, and `logs` by the first directory under `src/content/`. This covers nested `logs/<project>/<slug>.md` files while letting `pages/shelf.md` and the homepage control their own headings.
- Confidence: high

**[2026-12-09] — Automatic article heading levels**
- Observation: A forced Astro build with both failing revisions (`0155ee7` and `9367a77`) passed the site verifier using `remarkArticleHeadings`. All 89 published Posts and Notes at `ff63e8b` retained identical HTML and heading metadata. A Markdown heading in a footnote definition can change the following section's nesting unless it has its own outline.
- Action: Let the renderer handle Markdown heading levels in Posts and Notes. Process footnote definitions separately and keep checking the final HTML.
- Confidence: high

**[2026-12-09] — 2026 Annual Review deployment**
- Observation: Pages run 48447453878 failed on the public review's opening section. Changing its heading to H2 preserved the fragment `#a-summary-of-what-i-wrote-this-year` and passed the full build. The companion reading index in `vault/scratch/` is outside the published collection.
- Action: When expanding `vault/2026 Annual Review.md`, keep review prompts under their respective H2 sections and leave the scratch index separate.
- Confidence: high

**[2026-12-06] — Firsthand examples for professional and teaching courses**
- Observation: `vault/Impact.md` describes Vansh cofounding Pasadena LEARNs with friends, working on ads forecasting at Google, leading a Google.org team on the Health Equity Tracker, and managing a telehealth team at Verily. The account includes what he valued and regretted in those roles.
- Action: Use this essay alongside the Annual Review syllabi when looking for courses Vansh could teach from experience, especially on school outreach, public data, and choosing a technical role.
- Confidence: high

**[2026-12-06] — Word Garden without sideways scrolling**
- Observation: The homepage column tops out at 710px. The old 41rem calendar minimum exceeded that width at the site's 110% root font size. A fluid grid fits all 53 weeks on desktop and two rows of 27 and 26 weeks at phone widths.
- Action: Size the homepage calendar to its container and repeat the weekday labels on the second row. Check the final month label and daily tooltips at the right edge of each row.
- Confidence: high

**[2026-12-05] — Posts archive naming**
- Observation: Vansh switched the archive label back to “Posts.” The homepage directory uses lowercase “posts,” and the article links, legacy Terrain heading, redirects, and RSS description also name this collection.
- Action: Keep these labels in sync across `vault/pages/home.md`, `posts.md`, `site.md`, and `terrain.md` when renaming the archive.
- Confidence: high

**[2026-12-05] — Adaptive behaviors post outline**
- Observation: Vault backup `0155ee7` promoted all five headings in the Adaptive behaviors post. Restoring the previous outline passed Pages verification and retained the section fragments, including `#2afc-task`.
- Action: Keep Notes and the following section on neuron cultures at H2. Keep the three subsections beneath the latter at H3 so their nesting matches the author's outline.
- Confidence: high

**[2026-12-05] — Copying section links**
- Observation: Astro already gives the Adaptive behaviors post’s italicized heading a working fragment. Vansh prefers the `#` to appear when hovering the heading. The shared article layout also renders a generated Footnotes heading.
- Action: Use the rendered heading ID for the link. Reveal the control on heading hover or keyboard focus, keep it visible on touchscreens, and skip headings inside the footnotes block.
- Confidence: high

**[2026-12-05] — Finding prior teaching material**
- Observation: Under “Other (random projects etc),” the 2025 Annual Review links three class syllabi Vansh drafted on Anki, newborn care, and Studio Ghibli and parenting. It lists the Education Anti-Book Club separately and gives no teaching dates for the syllabi.
- Action: Use that section to find existing material when brainstorming classes. Look for a separate account of a session before describing any of the three as a class Vansh has taught.
- Confidence: high

**[2026-12-05] — Teaching from Partition Summer**
- Observation: The published comic post documents the gift Pappi received on his 85th birthday and the production choices Vansh would change. The linked Comic Co-Creation Workflow records the plan he made before illustrating.
- Action: When drawing teaching examples from this project, use the post for what happened and the workflow for the original storyboard process. Character sheets and separate caption layers belong among the improvements Vansh would make on a second comic.
- Confidence: high

**[2026-12-02] — Diagnosing a missing Obsidian sidenote**
- Observation: Live Sidenotes 1.0.3 recognized the Adaptive behaviors footnote. With Make room enabled, the user saw its inline fallback in Minimal 8.2.1 and confirmed that the margin card appeared in the Default theme. The `live-sidenotes-minimal.css` snippet moves the right padding to the editor box the plugin measures. A Chromium fixture with the installed CSS verified room for the 240 px card and 16 px gap across four pane widths. The snippet still needs a live Obsidian check.
- Action: For this theme-specific fallback, keep Make room enabled and try the vault's `live-sidenotes-minimal` snippet in Live Preview. Keep the fix in a snippet so plugin and theme updates can replace their own CSS.
- Confidence: high

**[2026-12-02] — Live Sidenotes compatibility with site footnotes**
- Observation: Live Sidenotes 1.0.3 ignores existing unmarked footnotes. In-memory copies with marked labels parsed all five Arabian Nights notes, including the blockquote, and all 18 Blindsight notes, including its repeated reference. The configured Astro renderer accepts `[^~label]` in the normal footnote sequence, but changing an existing label changes its published fragment. The inline `^[~text]` form renders literally on the site.
- Action: Use the paired reference and definition form for new publishable sidenotes. If trying the plugin on existing published notes, test on a copy so established fragment links stay valid.
- Confidence: high

**[2026-12-02] — Inserting footnotes with stable labels**
- Observation: A fixture through this site's Astro Markdown configuration inserted `[^source]` between existing `[^1]` and `[^2]` references. It rendered as 1, 2, 3, kept the existing second note's fragment URL, and ordered the definitions by first reference. Obsidian's inline `^[text]` syntax rendered without a footnote.
- Action: Give each new footnote a unique label and use it in both the reference and definition. Leave existing labels in place so their published fragment links stay valid.
- Confidence: high

**[2026-11-29] — Letting margin footnotes stack farther**
- Observation: Among the 13 articles with footnotes, Blindsight was the only placement outlier when removing the distance limit. At 1280px unrestricted stacking placed all 18 citations in the margin, displaced one by 1,355px, and added 1,193px below the text. The user preferred keeping the stack in the margin even in this case.
- Action: Stack eligible footnotes without a distance limit. Reserve room below the text for a stack that extends beyond it, and retain endnotes for notes that do not fit the margin and for narrow screens. Test Blindsight for the full stack and Self-reliance for two notes from the same line.
- Confidence: high

**[2026-11-28] — Stacking footnotes from the same line**
- Observation: On Self-reliance at 1440px, both references lie on one line. The three-line displacement limit sent the second note to the endnotes after the first took 16 margin lines. The user was comfortable with note 2 appearing directly below note 1.
- Action: Check Self-reliance at 1440px for both notes and at 1280px for the first note’s length fallback. Unrestricted stacking supersedes the same-line exception.
- Confidence: high

**[2026-11-28] — Previewing a taller sidenote**
- Observation: A temporary 16-line cutoff put Self-reliance’s first footnote beside its reference at 1440px. Its second reference is on the same line, so footnote 2 fell back to the endnotes under the original spacing rule. At 1280px, footnote 1 still wrapped to 20 lines and footnote 2 took the margin slot.
- Action: When previewing a cutoff change, render this note at both widths and check which reference gets the shared margin space before choosing a limit.
- Confidence: high

**[2026-11-28] — Sidenotes in the in-app preview**
- Observation: The in-app preview measured 749 CSS pixels with every note at the bottom. A temporary desktop viewport gave it 1309 CSS pixels and placed Arabian Nights notes 1, 2, and 4 in the margin; the first aligned with its reference.
- Action: Check the actual CSS viewport when a preview shows only endnotes. Use a full-width browser or a desktop capture to demonstrate sidenotes, and restore any temporary in-app viewport override after verification.
- Confidence: high

**[2026-11-28] — Local footnote preview recovery**
- Observation: The first Astro preview on port 4387 stopped listening after the implementation turn. The existing build still contained the sidenote script, and a detached preview loaded the same footnote URL in the in-app browser.
- Action: For a local preview shared for review after a turn, run the mise Node Astro preview in a detached session bound to `127.0.0.1` and verify that the article loads in the in-app browser.
- Confidence: high

**[2026-11-28] — Responsive footnote placement**
- Observation: Positioning Astro's original footnote list items in the right margin preserved note numbers, fragment URLs, and both return links for Blindsight's repeated citation. In the Arabian Nights preview, three notes fit at 1440px and only one fit at 1280px, where the margin was narrower.
- Action: Measure footnotes at their actual margin width. Keep the original list items and use endnotes when a note exceeds the approved 16 rendered lines or the screen is narrower than 80em.
- Confidence: high

**[2026-11-28] — Local Astro build with native dependencies**
- Observation: ChatGPT's bundled Node 24.22.3 rejected the installed macOS arm64 Rollup and Sharp binaries because their signing Team IDs differ. The mise-installed Node 24.16.0 loaded both and passed the full site build and test suite.
- Action: For this checkout, use the mise Node 24 runtime when the app's Node fails with a Team ID mismatch; the Rollup error's missing-package headline does not require reinstalling dependencies.
- Confidence: high

**[2026-11-26] — Conditional publication of a reading-log and Shelf update**
- Observation: Momo’s capture added `vault/reading-log/momo.md` and removed the notes-free `vault/shelf/Momo.md`. The GitHub connector accepted the Shelf deletion with `sha: null`, and its resulting tree SHA matched the staged local tree exactly.
- Action: For an explicitly requested notes-free Shelf removal paired with a capture, pass the deletion and the new reading-log blob in the same connector tree request. Compare the returned SHA with `git write-tree` before updating `main` with the expected head.
- Confidence: high

**[2026-11-26] — Weather reload verification**
- Observation: Obsidian 1.14.4 initially retained the old 1,876-word November 23 count after the updated Weather bundle was installed. After reloading the plugin and the app interface through View → Force Reload, the live calendar reported 8 words. The local Obsidian CLI is disabled.
- Action: Verify an affected historical day's accessible calendar label after installing Weather changes; if toggling the plugin leaves a stale view, use the app's reload command and allow the interface to finish loading.
- Confidence: high

**[2026-11-26] — Writing activity after exact restoration**
- Observation: Deleting and exactly restoring Media fast in separate November 23 backups counted its 934 body words twice, inflating that day's total from 8 to 1,876. Both trackers use the shared word-diff parser.
- Action: Match same-path deletion/restoration pairs by full Git blob identity in topological history order before aggregating daily counts. Preserve ordinary edits and unmatched deletions; include saved Weather changes in the same matching pass without mutating cached history, and scan beyond the visible calendar for older deletions.
- Confidence: high

**[2026-11-23] — Media fast restoration**
- Observation: The November 23 vault backup `bb875bb` deleted `vault/Media fast 2027.md`; its parent retains the complete entry through November 13, classified as a Post despite being referred to conversationally as a note.
- Action: Preserve its `media-fast-2027` slug, `type: post`, and original date fields when restoring it; the recovered file matches the pre-deletion version exactly.
- Confidence: high

**[2026-11-21] — Tennis backhand research reader**
- Observation: `/tennis-trainer/backhand-cues/` is a self-contained reader copied through Astro from `public/tennis-trainer/backhand-cues/index.html`. Its canonical research and Pandoc-based generator live in the `tennis-trainer` repository, under `docs/references/two-handed-backhand-clarke.md` and `scripts/build_backhand_reader.py`.
- Action: Regenerate the reader in that repository before refreshing this public copy; retain the shared Google Analytics tag. The existing Pages workflow publishes this static route without an extra app-build step.
- Confidence: high


**[2026-11-17] — Weather title after a filename rename**
- Observation: Obsidian renamed the Self-reliance file and updated its incoming wikilinks, but retained the old frontmatter title. Weather and the site prefer that title over the filename, and normalization only fills missing titles.
- Action: When a note rename is intended to change its displayed title, update its frontmatter title too; preserve the existing slug so its public URL stays stable. Check the live Weather card after the metadata refresh.
- Confidence: high

**[2026-11-17] — Weather rename counting**
- Observation: An unstaged note rename leaves the destination untracked, so separate HEAD-diff and untracked-file counts treated the 474-word Self-reliance note as both deleted and added. Comparing all saved public files together reduced today's count from 952 to 6 actual body-word changes.
- Action: Build Weather's saved diff with an isolated temporary Git index and object store so rename detection sees untracked destinations. Keep the real index, repository objects, and notes unchanged; regression-test unstaged, partially staged, and staged renames plus edits and saved-to-committed parity.
- Confidence: high

**[2026-11-15] — Momo Shelf cover**
- Observation: The Shelf cover for Michael Ende's Momo uses the Puffin edition (ISBN 9780140317534), available from Penguin at `https://cdn.penguin.co.uk/dam-assets/books/9780140317534/9780140317534-jacket-large.jpg`.
- Action: Use this publisher source when refreshing `vault/assets/shelf/momo.jpg`.
- Confidence: high

**[2026-11-12] — East of Eden Shelf cover**
- Observation: The Shelf cover for John Steinbeck's East of Eden uses the Penguin Classics edition (ISBN 9780140186390), available from Penguin Random House at `https://images2.penguinrandomhouse.com/cover/9780140186390`.
- Action: Use this publisher source when refreshing `vault/assets/shelf/east-of-eden.jpg`.
- Confidence: high

**[2026-11-12] — The Discovery of the Child Shelf cover**
- Observation: The Shelf cover for Maria Montessori's The Discovery of the Child uses the Ballantine edition (ISBN 9780345336569), available from Penguin Random House at `https://images2.penguinrandomhouse.com/cover/9780345336569`.
- Action: Use this publisher source when refreshing `vault/assets/shelf/the-discovery-of-the-child.jpg`.
- Confidence: high

**[2026-11-12] — Reading log chat recovery**
- Observation: The dedicated Reading log chat remained accessible in signed-in Safari at `https://chatgpt.com/local/01a15fc5-fa0f-70ee-a9b2-6f07adc5c0f2`, including October 24 and October 30 captures, while desktop chat tools could not connect to its `durable` host or find it in local history. Its saved cloud environment still listed as ready. After restart, the cloud host later connected and the original chat could be read and opened in Codex. Moving it to `chats` succeeded and the user confirmed it was visible in the sidebar, but pinning still failed with `Failed to update sidebar thread membership` / `thread access denied` in the app log. The web chat menus offered no pin option.
- Action: Check this original web link before replacing a missing Reading log chat; an unavailable cloud host in desktop tools does not establish that the chat was deleted. Once the host connects, retry opening the original chat. Distinguish saved environment availability, chat access, and sidebar membership; verify sidebar restoration separately before claiming it succeeded.
- Confidence: high

**[2026-11-08] — Dewey anti-book-club source notes**
- Observation: The Democracy and Education club export contains about 18,000 text words and 191 location-marked highlights, with Vansh's assessment in the opening table and personal annotations after some locations. Existing vault notes already develop its ideas about goals, tested knowledge, rediscovery, and socially formed minds. The export also embeds a large base64 cover image.
- Action: For a future Shelf conversion, distinguish Dewey quotations from Vansh's annotations and template prompts, retain location references and authored emphasis, and consider linking those existing notes. Strip embedded image data when inspecting the text. The discussion alone does not settle selection, rewriting, or publication.
- Confidence: high

**[2026-11-08] — Democracy and Education Shelf cover**
- Observation: The existing reading-log record identifies ISBN 9780684836317; its matching Free Press cover is available from Simon & Schuster at `https://d28hgpri8am2if.cloudfront.net/book_images/onix/cvr9780684836317/democracy-and-education-9780684836317_lg.jpg`.
- Action: Use this publisher source when refreshing `vault/assets/shelf/democracy-and-education.jpg`.
- Confidence: high

**[2026-11-07] — Writing activity metadata inflation**
- Observation: Both trackers already omit commit messages, but the shared word-diff parser counted YAML frontmatter. The metadata-only backup 5b8a4f6 added six false words touched through title quote normalization and removal of exclude_modified_update; the preceding new-note commit included 17 metadata words.
- Action: Keep full-file context in shared WORD_DIFF_ARGS and count changed body fragments only after each side's frontmatter closes. Apply the same body filter to untracked notes; regression-test metadata-only edits, long headers, header insertion/removal, commit messages, and saved-to-committed parity in real Git fixtures.
- Confidence: high

**[2026-11-03] — Word Garden final month label**
- Observation: A month starting in the last calendar column extends beyond the right edge when its label is left-aligned, clipping November in the scroll container.
- Action: Right-align the final week's month label within its column so it stays inside the calendar without changing cell spacing or horizontal scrolling.
- Confidence: high

**[2026-10-31] — Unoffice Hours publication verification**
- Observation: Webring PR #28 merged on October 28 at 16:14:09 UTC. The live `https://unofficehours.com/sites.js` includes Vansh Kumar and reports modification four seconds later; a fresh browser renders his entry last, directly before Join. The upstream repo exposes no Actions runs or merge-commit checks despite the live update.
- Action: For missing-listing reports, inspect the live registry and rendered directory before inferring that an upstream release is needed; distinguish a confirmed live entry from a suspected stale browser copy.
- Confidence: high

**[2026-10-31] — Weather residual hover behavior**
- Observation: The user still saw grid hover activity after native title tooltips were removed; the tracker retained aria-label attributes that may invoke Obsidian tooltip behavior.
- Action: Use aria-labelledby with hidden text throughout the tracker and disable pointer events on the static calendar, leaving its scroll container interactive. Verify in Obsidian before claiming the live hover behavior is resolved.
- Confidence: medium

**[2026-10-30] — Weather words-touched experiment**
- Observation: During the media fast, the user wants editing and revision to feel worthwhile alongside new writing. Weather now shares the homepage's word-diff parser, calendar, and public-path allowlist, with saved HEAD diffs and untracked Markdown added to today's local count.
- Action: Keep the total and equal-weight added/edited/removed breakdown above Weather cards. Cache committed history by HEAD/date; include staged and unstaged changes once, and describe outstanding edits as today's estimate rather than a session log. Preserve the homepage's committed-only behavior and private-folder exclusions.
- Confidence: high

**[2026-10-29] — Published writing word count**
- Observation: The published corpus includes substantial project-log prose alongside Posts, Notes, poems, Shelf notes, and page bodies. Blindsight's citation definitions mostly support excluded quotations, and the Montessori effectiveness note also contains inline quoted research excerpts. Reading-log record bodies hold provenance that is not rendered on the site.
- Action: For a quote-free writing total, count each published Markdown body once, exclude draft Posts and their logs, remove both quote blocks and inline quotations, and count footnotes only when referenced by retained prose. Exclude reading-log provenance, private vault folders, frontmatter, code, and embedded-media text; read committed content when uncommitted writing is present.
- Confidence: high

**[2026-10-29] — Site-derived community profile copy**
- Observation: The old Pathless bio said “Quit my job last October,” while `vault/pages/now.md` dates the departure to late 2024 and centers the question of how a mind develops. On October 29 the user supplied an exact replacement bio with family and interests first, a separate Alphabet departure paragraph, and “More at vanshkumar.net.” The microschool remains a future plan.
- Action: Ground external profile suggestions in About and Now, preserving explicit dates and the distinction between current activities and future plans. For this update, preserve the user's exact bio and paragraph breaks and patch only the bio; no headline change was requested. The prepared Pathless preview still requires the user's browser approval before publication.
- Confidence: high

**[2026-10-28] — Unoffice Hours integration**
- Observation: The user approved `/unoffice-hours`, linked from the homepage email invitation, with booking at `https://calendly.com/vanshkumar95/let-s-chat`; Calendly displays a 45-minute event. The ring requires a published page before submission in `sites.js`. This site's external-link plugin adds `noreferrer`; the ring's `functions.js` supports an explicit `referrer` parameter and compares the resulting full URL with its registry.
- Action: Keep the invitation, booking link, and ring navigation in `vault/pages/unoffice-hours.md`, rendered by the matching Astro route. Preserve the exact registered page URL without `https://` as the encoded `referrer` on Previous/Next, including any future trailing-slash change. Keep scheduling through the plain Calendly link and update the stated duration if that event changes.
- Confidence: high

**[2026-10-27] — Pages identity-token timeout recovery**
- Observation: Deploy Pages run 40517000681 passed every build/test step but failed requesting its OIDC identity token with a request timeout. The action suggested missing `id-token: write` even though the workflow already declared it. Retrying only the deploy job succeeded for the same commit and artifact.
- Action: Keep one automatic retry of the Pages publishing step after a 20-second delay, reusing the successful build artifact. The second attempt must fail the job if unsuccessful. Inspect the underlying request error before changing permissions, then confirm the live page.
- Confidence: high

**[2026-10-27] — Weather reuses open note tabs**
- Observation: Weather's shared card-opening handler always requested a new tab. Obsidian's Markdown leaf state retains the full vault-relative file path even for deferred background tabs; revealing the matching leaf avoids reopening the file and preserves its view state.
- Action: Keep card and newly created note navigation routed through `vault-weather/src/lib/openWeatherFile.ts`; match the full path through `getViewState()` and reveal an existing leaf before falling back to a new tab. Rebuild/install the plugin and reload it in Obsidian after source changes.
- Confidence: high

**[2026-10-27] — Ancient-work publication-year coverage**
- Observation: Zhuangzi now uses `publicationYear: -300` with `publicationYearApproximate: true`, displaying c. 300 BCE. A continuous scale crowded modern books into about 4% of the chart, so a marked break now compresses the largest empty gap when it is at least 500 years and exceeds 65% of the selected span. Desktop, 390px, and 320px checks preserve readable labels and details; modern-only filters remove the break.
- Action: Keep BCE years negative and nonzero, preserve the approximation flag through capture/sync, and use the shared formatter for details, accessibility labels, and tables. Keep one-year spacing across 1 BCE/1 CE, exclude the empty interval from shaded bands, and stack mobile details so the longer date label fits. Use the ancient composition estimate documented in the record, not a translation or reprint year.
- Confidence: high

**[2026-10-26] — Kit subscription migration assessment**
- Observation: The user is considering Kit for site subscribers. The homepage and Post signup share `src/components/SubscribeEmbed.astro`; the existing RSS feed includes Posts, Notes, and Poems with descriptions and links rather than full bodies. Kit's current Free plan supports 10,000 subscribers and manual broadcasts, but native RSS campaigns require a paid plan; Recommendations can be disabled (https://help.kit.com/en/articles/16627071-the-kit-free-plan).
- Action: If migration is chosen, replace the shared signup and its vault-backed configuration. Treat automatic delivery as a separate decision, and define the intended content selection before connecting the mixed RSS feed. Recheck Kit's plan terms before implementation.
- Confidence: high

**[2026-10-25] — Embedded PDF reader layout**
- Observation: The wiki-link plugin emits PDF iframes with no height and `toolbar=0`, producing a 150px strip with a native border. The in-app browser showed the PDF blank even at its direct URL, while Safari rendered the same file correctly.
- Action: Keep PDF embeds in the shared `remarkPdfEmbeds` figure renderer with responsive height, native controls, and vault-backed open/download labels. Split mixed Markdown paragraphs around PDF figures and preserve image-caption figures. Use a native browser to verify PDF rendering when the in-app browser is blank.
- Confidence: high

**[2026-10-25] — Missing manually created Weather entries**
- Observation: The manually created Neuroscience of human social instincts file had dates but no `type`, so Weather showed it in All but excluded it from Posts and Notes. Adding `type: post` made the data service include it in Posts without changing its body or dates.
- Action: For a root file missing from a Weather group, inspect its `type` first. Files created outside Weather need that field explicitly; the filename does not determine membership.
- Confidence: high

**[2026-10-24] — Removing a finished book from Currently reading**
- Observation: Zhuangzi's completion was already recorded in `vault/reading-log/zhuangzi-basic-writings.md`, while its separate, notes-free `vault/shelf/Zhuangzi.md` still placed it in Currently reading. Shelf status only supports `reading` and `recommended`.
- Action: For removal-only requests involving a Shelf entry without notes, remove that Shelf entry and preserve its independent reading-log record; finishing a book does not by itself authorize adding it to Recommendations.
- Confidence: high

**[2026-10-22] — Science-book recommendation evidence**
- Observation: The Shelf notes for The Invention of Nature emphasize its narrative adventure and inspiration to explore nature; A Brief History of Intelligence is explicitly praised for clear explanations and called a favorite nonfiction book. Chaos is recommended but has no authored notes, while How Life Works and The Making of the Atomic Bomb are marked reading.
- Action: Use those authored appraisals when tailoring science recommendations from this Shelf. Do not invent personal reactions for metadata-only entries or treat currently-reading membership as a completed-book endorsement.
- Confidence: high

**[2026-10-21] — Finished-book capture validation**
- Observation: Astro's `astro/zod` export works in the standalone Node writer, allowing the canonical reading-record schema and YAML serializer to be shared with content sync. Historical partial/null dates remain valid while new captures require an exact date. The writer can update unfinished records without losing body notes or Shelf links, and refuses updates without a fresh SHA-256 digest.
- Action: Keep reading-record validation in `src/lib/reading-record.mjs`; use `npm run log-book` with enriched input for mobile captures. Refresh and inspect existing records before updating, and distinguish helper writes, GitHub commits, and confirmed Pages deployments in chat reports.
- Confidence: high

**[2026-10-21] — Stats dropdown arrow spacing**
- Observation: The native arrows in the Stats year/month and comparison selects sit against the right border despite extra text padding. All five controls share `.stats-controls select`.
- Action: Keep native select behavior but use `appearance: none` with a centered SVG chevron inset `.75rem` and reserved right padding in the shared Stats rule. Preserve the 44px minimum height, disabled Month styling, and native-arrow fallback in forced-color mode.
- Confidence: high

**[2026-10-21] — Publication chart layout and interaction**
- Observation: The user found the publication-year scatterplot with only endpoint labels and identical dots visually weak. The replacement uses regular year/date guides, fiction/nonfiction color and shape, and a selectable book detail row. Stats filters replace the entire results subtree.
- Action: Keep chart positions proportional while labels and HTML point controls retain readable sizes on narrow screens. Delegate selection and keyboard handling to the persistent results container so interactions survive year/month changes; resolve overlapping pointer hit targets by distance to the marker center, not DOM stacking. Keep publication and completion dates unchanged when laying out points.
- Confidence: high

**[2026-10-21] — Reading metadata enrichment and work identity**
- Observation: The eight-record enrichment leaves only two page-count gaps: Living from a Place of Surrender and The Untethered Soul at Work have no verified print editions. The Science of Enlightenment was imported as an older recorded course, but the user tentatively identified the 2016 book How Meditation Works. Prime Intellect's author dates its first public release to 2002, distinct from writing it in 1994.
- Action: Preserve the two unknown page counts instead of borrowing counts from other Michael Singer books. Keep the tentative Science of Enlightenment work match and print-reference sources documented in its Markdown body. Use 2002 for Prime Intellect's original publication year. Store enrichment evidence per record; mood/pace estimates must be identified as editorial inference, not StoryGraph aggregates or the user's ratings. The later title/ISBN corrections intentionally trigger the archived importer's identity guard; keep that guard and enrich local records directly.
- Confidence: high

**[2026-10-21] — Reading log migration from StoryGraph**
- Observation: The user chose the local reading log as their source of truth and plans to leave StoryGraph, with stats views deferred. The export contains 124 finished books, 12 did-not-finish books, and 5 to-read books. Its read counts total 129, but only 125 completion dates are recorded; four earlier reads lack dates. It includes 16 start dates but no page counts, genres, ratings, or moods.
- Action: Maintain book records in `vault/reading-log/` and retain unknown completion dates as explicit nulls. The later simplified Stats model supersedes the original `reads` array with one `finished` date per book. Derive the public log from completed reads rather than current status or the Shelf's editorial dates. Keep `imports/storygraph/2026-10-21.csv` as an immutable migration archive; add future stats metadata to the local records instead of resyncing StoryGraph. This supersedes StoryGraph as the comprehensive tracking source.
- Confidence: high

**[2026-10-21] — Reading-log ISBN serialization**
- Observation: gray-matter's YAML 1.1 writer leaves `0671212095` and `0679733736` unquoted, while Astro's YAML 1.2 reader treats them as numbers, losing the identifier type during content validation.
- Action: Keep ISBNs quoted in reading-log source and explicitly quote the `isbn` line after serializing that collection in `scripts/sync-content.mjs`; do not coerce numeric ISBNs back to strings because leading zeros may already be lost.
- Confidence: high

**[2026-10-21] — Shelf reading-history integration research**
- Observation: The user is considering a dated reading log below the Shelf's existing sections, inspired by `https://stevekrouse.com/books`. The current Shelf schema only supports `reading` and `recommended`, with no explicit completion-date field. StoryGraph's official API roadmap remains marked Long-term; its supported library export is available at `https://app.thestorygraph.com/user-export`.
- Action: For a future full-history import, inspect the user's StoryGraph CSV and use its recorded reading dates rather than the Shelf entries' existing `date` metadata. Account for undated books and rereads, and keep the archive's data separate from curated recommendation membership. Recheck API availability before promising automatic synchronization.
- Confidence: high

**[2026-10-20] — The Unconsoled Shelf cover source**
- Observation: The Unconsoled uses the Vintage paperback cover (ISBN 9780679735878), available from Penguin Random House at `https://images2.penguinrandomhouse.com/cover/9780679735878` as a 292×450 JPEG.
- Action: Use this publisher source when refreshing `vault/assets/shelf/the-unconsoled.jpg`.
- Confidence: high

**[2026-10-19] — Draft Post publishing**
- Observation: Boolean `draft: true` now excludes Posts and their logs at content sync, so routes, RSS, wiki lookup, and backlinks share the same published set. Homepage selections are filtered in generated copy and restored on publication; gray-matter caches parsed objects, so nested selection data must be copied before filtering. Word Garden counts and asset copying use separate inputs.
- Action: Mark Posts/Projects as drafts in vault frontmatter and clear the property or set it to false to publish; Notes do not support drafts yet. Keep homepage source selections intact, test publish/unpublish cycles with fixtures, and distinguish website exclusion from repository/asset privacy. This supersedes the earlier rule that every root-level Markdown file must be public.
- Confidence: high

**[2026-10-15] — Pages build failure diagnosis**
- Observation: The Pages workflow's `Build Astro site` step runs `scripts/verify-build.mjs` after Astro reports `Complete!`; the October 15 run generated all 812 routes before failing the postscript heading check.
- Action: Inspect the verification output at the end of that workflow step and run the full root build sequence when diagnosing deployment failures; Astro's completion message alone does not confirm the step passed.
- Confidence: high

**[2026-09-27] — Weather creation and publication state**
- Observation: Weather's `createNoteDraft` constructs Markdown, but `WeatherDataService.createNote` immediately writes Writing entries into the public vault root with a classification tag and current date fields. There is no separate unpublished-draft state in this creation flow.
- Action: Describe any proposed snapshot-copy action as creating a Post that enters the normal site sync, not as saving a private draft or sending a newsletter. Keep Substack delivery explicit when discussing how much publishing work that action would remove.
- Confidence: high

**[2026-09-27] — Note and snapshot URL identity**
- Observation: The site generates both `/posts/<slug>` and `/notes/<slug>` for each Terrain entry, redirecting the noncanonical namespace to the canonical one. Retagging a Note as a Post therefore moves the entry; it does not preserve an independently evolving Note alongside a dated snapshot.
- Action: If implementing paired Notes and snapshot Posts, keep separate vault files with distinct slugs and link the Post to the Note. Ordinary wikilinks and existing backlinks can express the relationship before introducing dedicated metadata or automation.
- Confidence: high

**[2026-09-27] — Compact Substack signup styling**
- Observation: The user finds the 480×320 Substack card too tall and wants the email signup without publication branding, on the site's cream background. Substack's own stylesheet hides the logo, subtitle, and publication name at iframe heights of 160px or less, but caps its inner signup form at about 360px regardless of the outer width.
- Action: Keep the shared embed full-column and 150px tall with no border. Do not claim that widening the iframe also widens Substack's inner form. This supersedes the original 480×320 presentation.
- Confidence: high

**[2026-09-27] — Substack embed preview diagnosis**
- Observation: The local preview and Substack embed endpoint return HTTP 200, and Substack sends `frame-ancestors *`. In the in-app browser, the supplied iframe stays at about:blank even on a bare diagnostic page, while same-origin and cross-origin local iframes load; the Substack embed renders when opened directly. The user's subsequent screenshot confirms that the embed renders in their browser; native Chrome and Safari computer-use access was not approved.
- Action: Distinguish a passing build and correct iframe markup from a working remote signup widget; use an independent browser check before attributing this blank frame to the site layout or claiming full signup verification.
- Confidence: high

**[2026-09-26] — Recent writing cadence audit**
- Observation: Aug 26–Sep 26 committed vault history shows five new general Notes after excluding Substack imports and the restored Comic Co-Creation Workflow; Return it to Nature was extracted from Always do what feels right. Self-reliance and self-awareness/intelligence are substantial prose, while other activity includes source collection, small revisions, and Blindsight quotations/citation maintenance. This does not establish three new standalone pieces per week.
- Action: Ground publishing-cadence advice in substantive body diffs, distinguishing writing occasions from new pieces and extracted files from new material; describe this month's similarity to blogging as a similarity of form, not demonstrated frequency. Keep uncommitted writing separate from historical counts.
- Confidence: high

**[2026-09-26] — Essay versus blog editorial review**
- Observation: The current Posts corpus contains standalone explainers (Virtue should stay its own reward, Arabian Nights), personal essays (Divorce kitchen, Celebration of a Train Person), life updates, project reports, and fiction. The user is considering an Essays/Blog split but has not selected a taxonomy.
- Action: Classify from the body and reader purpose rather than the existing `essays` tag or the presence of dates/personal anecdotes; account separately for Partition Summer's comic memoir and Preordained in the present's fiction when proposing a split.
- Confidence: high

**[2026-09-25] — Blindsight mirror citation correction**
- Observation: Shelf footnote 14 named Povinelli (1993), but Watts’s online endnotes attach Gallup (1997), note 123, to the same mirror-recognition sentence. The publisher lists Gallup’s article on pp. 73–82; Watts’s endnote gives a different page range.
- Action: Match imported citations to the corresponding sentence in Watts’s endnotes before adding source links, and verify article metadata with the publisher. Keep the direct link to endnotes p. 19 alongside the corrected Gallup citation.
- Confidence: high

**[2026-09-23] — Blindsight source links**
- Observation: Watts’s author-hosted endnotes list The User Illusion as 467pp. and How the Mind Works as 660pp.; the imported Shelf references had mistaken those total lengths for cited pages. The user prefers direct source links in footnotes over inline previews.
- Action: Keep article titles and direct source links in the Markdown definitions, distinguish full text from previews and related sources, and do not restore the false p. 467/p. 660 locators. The exact Economist article and the three books’ passage locations remain unverified.
- Confidence: high

**[2026-09-22] — Adjacent footnote spacing**
- Observation: Blindsight’s consecutive footnote references render as visually concatenated numbers when their Markdown markers touch; the repository scan found four missing spaces across three citation groups in this entry.
- Action: Separate adjacent Markdown footnote references with a space so the rendered superscript links remain visually distinct.
- Confidence: high

**[2026-09-22] — Blindsight footnote numbering**
- Observation: The user chose to renumber Blindsight’s quoted footnotes sequentially instead of preserving the book’s numbering through a custom renderer. The repeated citation reuses footnote 1.
- Action: Keep references and definitions numbered together in first-appearance order using standard Markdown footnotes; retain Astro’s automatic rendering.
- Confidence: high

**[2026-09-20] — Currency and math parsing**
- Observation: Client-side MathJax paired currency signs in Arabian Nights and the education note, typesetting intervening prose as math. Markdown also consumed LaTeX escapes before that renderer ran. The public Shelf equations include a Unicode en dash that KaTeX flags as an unsupported math symbol.
- Action: Supersede the client-side MathJax approach with remark-math and build-time rehype-katex; escape currency as `\$`, retain `$...$` and `$$...$$` for math, and use TeX minus/operators in equations. Keep KaTeX CSS on the renderer's 0.16 dependency line and regression checks on fixtures rather than fixed post counts.
- Confidence: high

**[2026-09-17] — Homepage nested directory links**
- Observation: Nested Markdown lists in the homepage directory inherited custom dashes while retaining browser bullets. The user clarified that Posts, Notes, and Poems should remain stacked, indented list items with the same dash as the parent lines; the horizontal row was unwanted.
- Action: Apply directory dashes to all list items, suppress native markers on nested lists, and retain the vertical nested layout with modest indentation.
- Confidence: high

**[2026-09-15] — Individual letter shapes**
- Observation: The user dislikes the unequal f shapes in the serif font's combined ff ligature and wants individual letter shapes throughout the site.
- Action: Keep `font-variant-ligatures: none` inherited from the shared body style for both headings and prose.
- Confidence: high

**[2026-09-15] — Wrapped title line spacing**
- Observation: The shared article title's `1.06` line height lets the J descender in the TJ admissions title touch the h on the following line.
- Action: Use `1.2` line height for shared article/archive titles, terrain hero titles, and Shelf section headings so wrapped display text has room between lines site-wide.
- Confidence: high

**[2026-09-13] — Homepage green-link preview**
- Observation: Removing the homepage writing-navigation, recent-title, and “see all” color overrides lets those links inherit the shared green treatment; the complete writing section fits a normal 1280×720 viewport after scrolling.
- Action: Preserve the user-approved green treatment on homepage writing navigation, recent titles, and “see all” links; archive title colors have separate selectors.
- Confidence: high

**[2026-09-13] — Homepage link color diagnosis**
- Observation: The editorial CSS explicitly overrides writing navigation and homepage/archive title links to `--text`, and section “see all” links to `--muted`, while ordinary links use `--link`; all retain the shared green underline.
- Action: When adjusting link consistency, account for `.home-writing-nav a`, the grouped homepage/archive title selectors, and `.section-heading > a`; changing the global link token alone will not affect their text colors.
- Confidence: high

**[2026-09-13] — Poem line-break rendering**
- Observation: A dedicated `poems` collection can preserve ordinary single newlines without changing Markdown behavior site-wide: Astro retains the newline in each rendered paragraph, and scoped `white-space: pre-line` displays it while blank lines still create stanza paragraphs.
- Action: Render poem entries through `ContentLayout` with the `poem-body` prose class; do not enable global hard breaks or require trailing Markdown backslashes for every poetic line.
- Confidence: high

**[2026-09-13] — Substack poem extraction**
- Observation: The five referenced Substack posts contain the authored poems “DUPONT Tyvek CommercialWrap,” bilingual “Ocho y la eternidad,” “Nobody loves you more than your Feed,” “Outside In,” and “Arachnid”; the Feed post also quotes an Al Ortolani poem, while “Crusade” also contains a separate short story.
- Action: Keep the Spanish original and English translation together as one poem entry, omit quoted work and surrounding prose or fiction, and lock each imported poem's `date` and `lastmod` to its source post's publication date with `exclude_modified_update: true`.
- Confidence: high

**[2026-09-13] — Missing comic workflow history**
- Observation: `vault/notes/Comic Co-Creation Workflow.md` was added in `2ca1ff8` and deleted in the June 4, 2026 vault backup `6b5622b`; Partition Summer retained its wikilink. The full 219-line document remains in Git history.
- Action: The restored source is `vault/Comic Co-Creation Workflow.md`, classified as a Note at `/notes/comic-co-creation-workflow`; its slug resolves Partition Summer's existing lowercase wikilink. Preserve the original May 12 modification date and the site's normalized heading hierarchy.
- Confidence: high

**[2026-09-13] — Substack corpus audit**
- Observation: The site's “Preordained in the present” is a section of Substack's “Crusade,” while “Celebration of a Train Person” and “Inscrutable exhortations” contain Substack `VideoEmbedPlayer` blocks that are absent from the imported Markdown even when the surrounding text/images match.
- Action: Match the fiction excerpt to `/p/crusade`; explicitly inventory video component blocks when auditing these imports, and report omitted surrounding sections separately from changes within the retained excerpt.
- Confidence: high

**[2026-09-13] — Last couple weeks import**
- Observation: “The last couple weeks” places its Medi-Cal footnote after the subscription widget, while two authored feedback links surround the closing prompt.
- Action: Preserve the footnote after removing the widget and retain both feedback links in this post’s Markdown.
- Confidence: high

**[2026-09-13] — Rami post import**
- Observation: “What would Rami do?” has two horizontal section breaks and three inline links, with no article images; the trailing subscription widget is separate from its closing paragraph.
- Action: Preserve those breaks and links in the vault Markdown, and end the imported body after the free-writing reflection.
- Confidence: high

**[2026-09-13] — Terminal post import**
- Observation: Terminal’s text-only Substack extraction omits its results screenshot and splits several source paragraphs; the original HTML retains the paragraph boundaries, emphasis, and image URL.
- Action: Use the original HTML for this post’s Markdown fidelity and keep its ranking screenshot at `vault/assets/terminal-results.png`.
- Confidence: high

**[2026-09-13] — Substack feedback link import**
- Observation: The 10.1.2024 post includes an authored anonymous-feedback button and a following paragraph referring to it, separate from Substack’s subscription widget.
- Action: Preserve authored feedback buttons as ordinary Markdown links and keep their accompanying prose when removing subscription widgets from imports.
- Confidence: high

**[2026-09-13] — Substack emphasis conversion**
- Observation: The Virtue post’s source splits continuous bold passages around bold-italic words and includes trailing whitespace inside an italic paper title; direct tag-to-delimiter conversion leaves invalid Markdown emphasis.
- Action: Merge adjacent bold spans around nested italics and move boundary whitespace outside emphasis delimiters when importing Substack HTML; compare rendered paragraphs with the original while allowing the site’s smart punctuation.
- Confidence: high

**[2026-09-13] — Substack post import**
- Observation: Arabian Nights’ Substack body includes five footnotes, a captioned image, and formula links split across multiple anchors; Astro renders Markdown footnotes including nested paragraphs and blockquotes correctly.
- Action: Import the article body without subscription widgets, use Markdown footnotes and vault image-caption embeds, and consolidate fragmented formula links using the matching complete source link.
- Confidence: high

**[2026-09-13] — Fiction post tagging**
- Observation: `fiction` works as an additional tag alongside `essays`; the existing Post classifier still requires `essays` or `projects`, and the new post passes the build without a tag registry change.
- Action: For fiction posts under the current classification scheme, keep `essays` alongside `fiction`.
- Confidence: high

**[2026-09-13] — Heading-to-list spacing cascade**
- Observation: The prose list margin reset appeared after the equally specific H2 sibling spacing rule, removing the gap below About’s Inspo heading while heading-to-paragraph spacing remained intact.
- Action: Keep the generic prose list reset before heading sibling spacing rules so H2 lists retain the standard 0.9rem gap and H3 lists retain their 1.25rem gap.
- Confidence: high

**[2026-09-12] — Montessori companion Pages deployment**
- Observation: The standalone Montessori app uses a pnpm lockfile, a `/montessori-books/` Vite base, hash routes and a release guard that emits only approved artwork. The root Astro build does not include it.
- Action: Keep its frozen pnpm install/build and dist-only copy in the Pages workflow, and verify `site/montessori-books/index.html`. Keep PDFs, research and review files outside the deployed artifact; preserve the release guard when updating publishing metadata.
- Confidence: high

**[2026-09-11] — Property edits and modification dates**
- Observation: The installed modified-date plugin's `useKeyupEvents` mode listens to CodeMirror input/delete/move transactions instead of broad editor-change events. Its event registration happens at plugin load; direct YAML typing still qualifies as an edit.
- Action: Enable this mode to avoid Properties-panel and external-edit date churn, then reload the plugin or Obsidian. Use the per-note exclusion flag when all automatic date updates must stop.
- Confidence: high

**[2026-09-11] — Locking imported post dates**
- Observation: The vault's `frontmatter-modified-date` Obsidian plugin rewrites `lastmod` after edits, but its configured `excludeField` is `exclude_modified_update` and a truthy value skips the update.
- Action: To preserve an imported post's historical modification date, set `exclude_modified_update: true` alongside its explicit `lastmod`; remove the flag to resume automatic updates.
- Confidence: high

**[2026-09-11] — Empty Post scaffold**
- Observation: A frontmatter-only `vault/Inscrutable exhortations.md` with an `essays` tag, stable slug, title, and date passes the site build and canonical writing verification.
- Action: For title-and-date-only Post creation, leave the Markdown body empty for the user's writing; no placeholder prose is required.
- Confidence: high

**[2026-09-10] — Billy Budd Shelf cover source**
- Observation: The Shelf entry for *Billy Budd and the Piazza Tales* uses the combined Barnes & Noble Classics volume (ISBN 9781593082536); its matching 321×500 cover is available from `https://covers.openlibrary.org/b/isbn/9781593082536-L.jpg?default=false`.
- Action: Keep this combined volume as one Shelf entry and use its matching cover when refreshing `vault/assets/shelf/billy-budd-and-the-piazza-tales.jpg`.
- Confidence: high

**[2026-09-10] — Content-driven build verification**
- Observation: Adding a valid vault note broke Pages because tests fixed the writing total at 53. The user requested removal of tests that freeze editorial content; the live-corpus unit test is now removed, and build checks derive RSS links, writing routes, and Shelf note availability from current content instead of fixed totals or named entries.
- Action: Keep unit tests on controlled fixtures and omit content sync from `npm test`. Do not assert fixed corpus sizes, specific books' note availability, or literal authored copy; retain content-independent behavior checks and source-to-output integrity checks.
- Confidence: high

**[2026-09-08] — Blindsight Shelf cover source**
- Observation: The local `vault/assets/shelf/blindsight.jpg` cover is the Tor Essentials edition (ISBN 9781250237484), sourced from Macmillan's linked cover CDN at `https://mpd-biblio-covers.imgix.net/9781250237484.jpg` and sized to 600px wide.
- Action: Use this publisher source when refreshing the Blindsight cover so the Shelf retains its matching Peter Watts edition.
- Confidence: high

**[2026-09-06] — Post subtitle metadata**
- Observation: A Post's `description` frontmatter supplies its subtitle, homepage and Posts archive summary, and RSS description; the TJ post uses “A short data analysis.”
- Action: Add or edit Post subtitles through the existing vault `description` field so all four surfaces share the authored text.
- Confidence: high

**[2026-08-26] — Shelf cover aspect-ratio preservation**
- Observation: The *Children of Dune* (251×450) and *Chapterhouse: Dune* (279×500) assets are narrower than the Shelf's fixed 2:3 frames. A `.shelf-cover img` rule with `height: 100%` and `object-fit: contain` still failed because the later, equally specific `.prose img { height: auto; }` rule won the cascade, leaving the images taller than their clipped frames.
- Action: Keep the cover-sizing selector more specific than generic prose image rules (`.prose .shelf-cover img`) and assert that selector plus `height: 100%` and `object-fit: contain` in the production build.
- Confidence: high

**[2026-08-25] — Markdown line breaks**
- Observation: The Now page uses Astro's standard Markdown rendering, where a single newline inside a paragraph is a soft break and renders as ordinary whitespace; consequently, adjacent signature lines appear on one visual line.
- Action: When an authored line break must remain visible, end the first Markdown line with a backslash or two spaces; use a blank line only when separate paragraphs and their larger spacing are intended.
- Confidence: high

**[2026-08-25] — Editorial serif bold weight**
- Observation: The editorial system used Libre Caslon Text for body copy but requested only its regular and italic faces from Google Fonts, leaving Markdown bold text to browser-synthesized weight that looked too light.
- Action: Keep Libre Caslon Text's real 700 normal face in the shared Google Fonts request whenever the editorial serif is used for bold prose.
- Confidence: high

**[2026-08-24] — Shelf batch cataloging**
- Observation: Adding many Shelf entries with the same `date` leaves their relative order to collection enumeration, which does not preserve the order of an authored reading list.
- Action: Use optional positive `order` metadata for explicitly ordered Shelf batches and sort it before the existing date fallback; leave older entries without `order` so they follow the curated batch in their normal date order.
- Confidence: high

**[2026-08-24] — Vault backup deployment drift**
- Observation: An automatic vault backup can land between related site commits and overwrite directly authored page Markdown; here it changed the Shelf heading from `Book reviews` to `Reviews`, so the following CSS-only commit inherited a source/build verification mismatch.
- Action: When a vault backup lands during a multi-commit site edit, diff its changes to touched `vault/pages/` files before the next push and rerun the full build from the new HEAD.
- Confidence: high

**[2026-08-24] — Shelf lifecycle implementation**
- Observation: Shelf lifecycle is represented by `status: reading` or `status: recommended`; because the landing page’s two grids are wrapped in semantic sections, the `.shelf-section` wrapper itself must span the wide prose track.
- Action: Move a book between Shelf sections by editing `status` on the same `vault/shelf/` entry, keep `author` on every entry, and preserve the wide-track rule when changing Shelf section markup.
- Confidence: high

**[2026-08-23] — Editorial background warmth study**
- Observation: The active editorial `:root` block overrides the earlier `--bg` token; in homepage captures, the user selected the moderate `#fbf7ef` “warm paper” option over the subtler previous-site `#fdfbf7` and the visibly grayer older `#f6f3ee` palette.
- Action: Keep the effective editorial background at `#fbf7ef`; when revisiting page warmth, edit the later editorial token rather than the stale first `:root` value.
- Confidence: high

**[2026-08-23] — Homepage comic attribution**
- Observation: The live homepage renders `home.comic.caption` verbatim from `vault/pages/home.md`; the local comic PNG's low-resolution syndication line looks like `3/16`, but GoComics and a contemporary March 13, 1995 newspaper page identify the pictured “inscrutable exhortations” strip as March 13, 1995.
- Action: Treat the homepage comic caption as authored copy, not inferred metadata, and verify publication dates against an archive or contemporary print page rather than the pasted-image filename or a blurry syndication line.
- Confidence: high

**[2026-08-23] — Static page removal**
- Observation: A vault-backed static page remains independently represented by its authored Markdown file, its Astro route, and any shared navigation entry in `vault/pages/site.md`; content sync removes the generated page entry after the source Markdown is deleted.
- Action: When retiring a static page entirely, delete both `vault/pages/<page>.md` and `src/pages/<page>.astro`, remove its shared links, update page-inventory documentation, then sync and confirm the build emits no route.
- Confidence: high

**[2026-08-23] — Vault-backed site copy**
- Observation: The live site's authored prose and display labels can all use the existing pages collection: Markdown bodies hold page prose, typed frontmatter holds structured page/global labels, and Astro stays responsible for layout. Empty frontmatter-only page entries may have an undefined `body`.
- Action: Edit live copy under `vault/pages/`—especially `home.md` for the homepage and `site.md` for shared text—keep optional-body checks null-safe, and leave the isolated `src/pages/homepage-variants/` sample copy with those noindex prototypes.
- Confidence: high

**[2026-08-21] — Canonical Posts/Notes over internal Terrain**
- Observation: The Astro site can preserve Terrain as its vault, sync, backlink, and collection identity while exposing a strict Posts/Notes split; generating both public namespaces for every entry makes later category changes redirect-safe without rewriting authored Markdown.
- Action: Keep classification, ordering, canonical writing URLs, log URLs, wiki resolution, archives, homepage queries, RSS, and legacy redirects routed through `src/lib/writing.mjs`; require exactly one tag group and Post-only log parents at build time.
- Confidence: high

**[2026-08-21] — Isolated homepage concept routes**
- Observation: Standalone, `noindex` routes under `/homepage-variants` make it possible to compare homepage directions against the same real content without disturbing `/`; Astro compiles `getStaticPaths` independently, so it cannot close over a frontmatter-local concepts array.
- Action: Keep exploratory homepage studies out of primary navigation, define their descriptors inside `getStaticPaths` (or import them from a module), and use a separate comparison index while the live homepage remains unchanged.
- Confidence: high

**[2026-08-21] — Personal timeline ingestion path**
- Observation: The Astro build regenerates collection directories in `src/content/` from `vault/`, while root Terrain sync intentionally ignores nested vault folders; a publishing worker that copies the reference implementation's `src/content/timeline/` target would bypass this repo's source-of-truth model.
- Action: Store bot-authored micro-posts in `vault/timeline/`, add a dedicated timeline collection to the vault sync and Astro content config, and render that collection inline on one reverse-chronological page without per-post routes.
- Confidence: high

**[2026-08-23] — Homepage Word Garden placement**
- Observation: The Word Garden is now a standalone homepage section after Recent notes, so its labels can live in `vault/pages/home.md` and the About page no longer needs marker-based Markdown splitting.
- Action: Render the Word Garden after `recent-notes-title` in `src/pages/index.astro`, keep About on the normal `<Content />` path, and preserve the homepage ordering/absence-from-About assertions in `scripts/verify-build.mjs`.
- Confidence: high

**[2026-08-23] — Homepage Word Garden visual review**
- Observation: At the desktop 1280×720 viewport, one normal screenshot can frame Recent notes, the complete Word Garden, and the footer; the in-app browser's stitched full-page capture duplicated the homepage ending.
- Action: Review the homepage garden with a regular viewport capture focused on the page ending rather than a stitched full-page screenshot.
- Confidence: medium

**[2026-08-19] — Build-time word activity history**
- Observation: The homepage Word Garden derives daily word edits from current and legacy public vault paths during the Astro build; a shallow GitHub Pages checkout silently loses the history, while a broad vault glob would include private writing folders.
- Action: Keep the Pages checkout at `fetch-depth: 0`, and update the Word Garden public-path allowlist whenever a published collection path changes instead of widening it to all vault Markdown.
- Confidence: high

**[2026-07-19] — Discord domain verification DNS**
- Observation: Namecheap's Advanced DNS Host field automatically appends `vanshkumar.net`; entering Discord's full `_discord.vanshkumar.net` name publishes the TXT record at `_discord.vanshkumar.net.vanshkumar.net`, which Discord cannot find.
- Action: For Discord DNS verification on Namecheap, set the TXT Host to `_discord` only and put the complete `dh=...` token in Value.
- Confidence: high

**[2026-07-21] — Unified Terrain corpus**
- Observation: Public general writing now consists only of Markdown files directly at the vault root; projects, essays, questions, hunches, topics, and untagged notes are views over one optional `tags` array, while project logs and Shelf entries remain structured collections.
- Action: Route, sync, normalize, index wikilinks/backlinks, and publish RSS through the `terrain` collection; preserve retired collection paths as redirects or lookup aliases, and never make a root-level Markdown file private.
- Confidence: high

**[2026-07-21] — Unified Terrain dev verification**
- Observation: The in-app browser exercises HTML pages and meta-refresh redirects correctly on the Astro dev server, but blocks direct display of the `/rss.xml` document even though the endpoint returns normally.
- Action: Use the browser for Terrain, legacy redirects, logs, Shelf, and interactive reader checks; verify the dev RSS payload with a direct local Node fetch and assert its item/link counts.
- Confidence: high

**[2026-06-17] — Markdown architecture assessment**
- Observation: The site's Markdown rendering is mostly Astro content collections plus remark/rehype plugins; custom behavior is concentrated in vault-to-content sync, wikilink routing/backlinks, Obsidian callouts, and a terrain excerpt helper.
- Action: Prefer consolidating small Astro/unified helpers over replacing the renderer with Pandoc unless the goal is non-web export or wholesale Markdown dialect conversion.
- Confidence: high

**[2026-06-17] — Markdown image captions**
- Observation: `@flowershow/remark-wiki-link` preserves Obsidian embed aliases on `embed.data.alias`, but images can share a paragraph with preceding text if there is no blank line before the embed.
- Action: For Obsidian image caption behavior, transform parsed remark `embed` nodes and split mixed paragraphs around captioned images; use `astro build --force` when validating changes to imported Markdown plugin helpers because Astro's content cache may not notice those helper edits.
- Confidence: high

**[2026-06-21] — Sibling app routing check**
- Observation: `/terminal-desires-ranker/` is not produced by the root Astro `dist/` alone; GitHub Actions builds `terminal-desires-ranker/` separately and copies its `dist/` into `site/terminal-desires-ranker/`.
- Action: Treat absolute vault links to `/terminal-desires-ranker` as valid for deployed Pages, but include the sibling app build/copy step when doing local full-site verification.
- Confidence: high

**[2026-06-25] — Terrain card UI verification**
- Observation: The package `build` script runs vault/content and asset sync before Astro, while direct Astro verification can run with the bundled Node binary via `node node_modules/astro/astro.js build`.
- Action: For source-only UI changes when the worktree has unrelated vault edits, verify with direct Astro first so generated content/assets are not rewritten from unrelated changes.
- Confidence: high

**[2026-06-25] — Terrain question card spacing**
- Observation: Question cards inherit the full `.terrain-card` top padding even after their meta row is removed, so the title can still look like it is leaving space for the old date/arrow row.
- Action: Override spacing on `.terrain-card-question` in `src/styles/global.css` when question-specific card chrome changes, instead of changing the shared project/essay card padding.
- Confidence: high

**[2026-06-26] — Site typography scaling**
- Observation: The shared layout mostly scales through rem units, but placing the footer inside `.page` makes it inherit the page shell instead of behaving like a full-width bottom band.
- Action: For global type increases, scale the root font size, convert fixed content/card/footer dimensions that frame text to rems, and keep `.site-footer` as a sibling of `.page` with its own centered `.site-footer-inner`.
- Confidence: high

**[2026-06-26] — Obsidian math rendering**
- Observation: Astro emits Obsidian-style `$...$` and `$$...$$` math delimiters as plain prose text unless the shared content layout opts pages into a client-side math renderer.
- Action: Gate MathJax loading through `BaseLayout` with an `enableMath` prop, enable it from `ContentLayout`, and keep MathJax sizing/overflow rules in the `.prose` CSS block.
- Confidence: high

**[2026-06-26] — Mixed root and sibling app changes**
- Observation: Root-site tasks can share a worktree with unrelated sibling app changes such as `coffee-rush/LEARNINGS.md`.
- Action: When committing root-site fixes, stage explicit root paths instead of broad `git add -A` so sibling app edits stay untouched.
- Confidence: high

**[2026-06-27] — Analytics setup**
- Observation: User-facing Astro pages share `src/layouts/BaseLayout.astro`, while `/traces/[...slug].astro` is a standalone zero-delay redirect document with its own `<head>`.
- Action: Put global head scripts in `BaseLayout.astro` for normal site pages, and handle the traces redirect separately only when the redirect page itself needs instrumentation.
- Confidence: high

**[2026-06-27] — Direct publish**
- Observation: The active branch for this site repo is `main` tracking `origin/main`, and explicit "commit and push" requests are intended as direct publishes rather than PR branch work.
- Action: Commit scoped site changes on the current tracking branch and push `origin/main`, while staging explicit paths when the worktree contains unrelated edits.
- Confidence: medium

**[2026-08-23] — Mixed-file direct publish**
- Observation: Homepage work can share `src/styles/global.css` and `LEARNINGS.md` with concurrent archive or article edits, so staging those whole files would include unrelated work even when every other path is scoped.
- Action: Before a direct publish from a dirty `main`, recheck the current HEAD and use hunk-level staging for shared files in addition to explicit path staging.
- Confidence: high

**[2026-06-27] — Side-app analytics**
- Observation: Deployed sibling apps `coffee-rush/` and `terminal-desires-ranker/` are separate Vite builds with their own `index.html`; their GitHub Pages SPA fallbacks live in each app's `public/404.html`.
- Action: Global root-site head changes do not reach sibling apps; add shared analytics snippets directly to each app's `index.html`, and include the app `public/404.html` fallback only when redirect/fallback hits should be measured.
- Confidence: high

**[2026-06-27] — Analytics documentation**
- Observation: `README.md` is the clearest durable orientation point for cross-app implementation rules; `SCHEMA.md` should stay focused on content collections and vault sync.
- Action: Document shared analytics requirements in the root README editing notes when adding or changing deployed sub-app patterns.
- Confidence: high

**[2026-07-02] — Content collection rename**
- Observation: Published collection names are repeated across Astro content config, vault sync/normalize scripts, wiki routing/backlink helpers, and route files; Astro's wiki index reads generated `src/content/<collection>` during config evaluation.
- Action: When renaming a published collection, update `src/content.config.ts`, `scripts/sync-content.mjs`, `scripts/normalize-content.mjs`, `src/lib/wiki-routing.mjs`, `src/lib/wiki.ts`, and page routes together, then run `scripts/sync-content.mjs` before direct Astro build verification.
- Confidence: high

**[2026-07-02] — Collection terminology follow-up**
- Observation: A collection can accumulate multiple public names during terminology changes; `src/lib/wiki-routing.mjs` already supports arrays of legacy prefixes, and old route files can each redirect to the current route.
- Action: Preserve every prior public prefix as a wiki alias and route redirect when renaming collection terminology, even if an intermediate name was short-lived.
- Confidence: high

**[2026-07-03] — GitHub Pages Node 24 deployment**
- Observation: The Pages workflow builds the root Astro site plus `terminal-desires-ranker/` and `coffee-rush/`; all three direct production builds run under the bundled Node 24 runtime even when host `node`/`npm` are not on PATH. `actions/upload-pages-artifact@v5` excludes dotfiles unless `include-hidden-files: true` is set, which matters because the assembled artifact intentionally creates `site/.nojekyll`.
- Action: Keep the Pages workflow on Node 24 and current GitHub-owned action majors, and keep `include-hidden-files: true` when uploading the Pages artifact. For local workflow-only verification, use the bundled Node binary to run Astro/Vite CLIs directly when avoiding repo sync scripts that would rewrite dirty vault-derived content.
- Confidence: high

**[2026-07-03] — Root npm ci lockfile validation**
- Observation: With the Pages workflow using `npm ci` under newer npm, the root lockfile must include package entries for every `sharp` optional dependency; missing `@img/sharp-*linuxmusl*` entries cause npm to fail before build even though they are platform-specific optional packages.
- Action: When changing Sharp or regenerating the root lockfile, keep the linux musl optional package entries in `package-lock.json` and verify that each `optionalDependencies` item has a matching `node_modules/<package>` entry.
- Confidence: high

**[2026-07-03] — Pages artifact asset filenames**
- Observation: A Pages deployment can fail in the deploy job even after all build/upload steps pass, and the backend may only report `Deployment failed, try again later.` Comparing successful and failed `github-pages` artifacts with `gh run download` is useful for narrowing the changed deployment surface; in one failure the only artifact delta was a newly added timestamped screenshot asset.
- Action: Prefer stable, slug-like names for new vault assets that are embedded in published pages, and compare downloaded Pages artifacts when the deploy step fails without a build error.
- Confidence: medium

**[2026-07-03] — Pages artifact size reduction**
- Observation: The published artifact included both raw `partition-summer/*.png` comic pages and optimized `partition-summer/web/*.webp` pages; the raw PNGs dominated the deploy artifact size while the reader already served the optimized copies.
- Action: Keep raw comic source pages in `vault/assets`, but prune numeric comic PNGs from generated `public/assets` after web optimization and link the reader click-throughs to the optimized assets.
- Confidence: high

**[2026-07-05] — Removed side app deployment cleanup**
- Observation: Removing a deployed sibling app directory can leave `.github/workflows/deploy.yml` install/build/copy/verify steps and app-specific workflows pointing at a missing working directory, causing Pages builds to fail before artifact upload.
- Action: When removing a side app from the parent repo, update the Pages deploy assembly and delete or rewrite any app-specific workflows in the same change; verify with `rg` for the app path outside `.git`.
- Confidence: high

**[2026-07-05] — Branch drift after side app removal**
- Observation: Feature branches based before `tennis-prize-money/` was removed can show the entire app as locally deleted even though `origin/main` already removed it cleanly.
- Action: Before staging side-app deletions from an older branch, compare with `origin/main` and move fixes onto main or merge main first so already-published removals are not recommitted from stale branch state.
- Confidence: high

**[2026-07-06] — Obsidian Git detached checkout diagnosis**
- Observation: Obsidian Git commit-and-sync can fail with `ambiguous argument 'undefined'` and `No upstream-branch is set` when the vault checkout is on detached `HEAD`; in this repo that can happen while `main` is checked out in a separate Codex worktree.
- Action: Before troubleshooting Obsidian Git settings, check `git status --short --branch` and `git worktree list`; if another Codex worktree holds `main`, remove that clean worktree, fast-forward local `main` to `origin/main`, then `git switch main` in the vault checkout.
- Confidence: high

**[2026-07-06] — Content header metadata**
- Observation: `src/layouts/ContentLayout.astro` is shared by Terrain entries, Shelf items, logs, and static pages, but only general Terrain entries should show the start-to-last-modified date range in the header.
- Action: Keep date-range header metadata opt-in from the unified Terrain detail route; Terrain pages should not display a required classification label.
- Confidence: high

**[2026-07-07] — Terrain accent-only hero**
- Observation: `src/pages/terrain.astro` now supports a terrain hero with no normal `heroTitle`: a lone `heroAccent` renders in the existing title position, and empty page body content no longer emits the subtitle wrapper.
- Action: For a single accent-styled terrain prompt, omit `heroTitle` in `vault/pages/terrain.md`, set `heroAccent`, and keep accent-only spacing scoped through `.terrain-hero-title-accent-only`.
- Confidence: high

**[2026-07-07] — Terrain accent-only hero sizing**
- Observation: The generic `.terrain-hero-title span:first-child` selector is more specific than `.terrain-hero-accent`, so a lone accent span inherits the normal green title color unless the generic selector opts out.
- Action: For accent-only terrain heroes, exclude `.terrain-hero-title-accent-only` from the generic first-child color rule, then use scoped single-line sizing rules and the wider `.terrain-hero-content-accent-only` wrapper.
- Confidence: high

## Patterns and Preferences

**[2026-12-20] — Shelf date placement**
- Observation: Vansh prefers completion dates beside book titles whenever space allows and above them only on narrow screens.
- Action: Keep the reading log in two columns by default. Check that dates stack at 375px and return to the same row as the title at 376px with default browser font settings.
- Confidence: high

**[2026-12-20] — Fourth homepage selection**
- Observation: Vansh added How Do We Learn Dec 2025 Aliveline after Inscrutable exhortations. The homepage rendered all four posts in order with no template change.
- Action: Keep the Aliveline retrospective as the fourth selection using `how-do-we-learn-dec-2025-aliveline`. The daily logs belong under that post.
- Confidence: high

**[2026-12-20] — Feeling my feelings journal entries**
- Observation: Grouping the entries under `## 2026` let all 13 month/day dates render as H3s with distinct section links. Astro removes the slash from each fragment, so `11/17` links to `#1117`.
- Action: In this post, start each year with an H2, then use `### M/D` for each entry and a blank line before its capitalized opening paragraph.
- Confidence: high

**[2026-12-14] — Annual review mentorship references**
- Observation: Vansh revised both the August and November mentorship entries in the 2026 Annual Review to describe participation using group counts.
- Action: Keep those references at the group level when condensing the timeline into the review.
- Confidence: high

**[2026-12-09] — Annual review reading index**
- Observation: For the 2026 Annual Review, Vansh asked for the original writing and projects as Obsidian links so he could do the reflection himself. Sixteen site Notes have a 2026 `lastmod` and no `date`.
- Action: Keep the rereading list in `vault/scratch/` with dates and wikilinks, separate update-only entries from dated writing, and leave the review prompts unanswered. Use web links for project artifacts outside the vault.
- Confidence: high

**[2026-11-28] — Visible address in the reply sign-off**
- Observation: The user wants “Reply by email: vanshkumar95@gmail.com” with a bold label, an uppercase R, and a linked email address.
- Action: Keep the label and colon in `site.content.replyLabel`. Render it in bold, then show `replyEmail` as the linked text with the entry title still prefilled as the subject.
- Confidence: high

**[2026-11-28] — Footnotes in the article margin**
- Observation: The user likes right-margin footnotes and asked how long notes would fit. Built pages already pair standard Markdown references with numbered endnotes and return links. Arabian Nights includes multi-paragraph notes and a block quotation, while Blindsight uses one citation more than once.
- Action: If the user requests a margin layout, keep the existing vault syntax and numbering. Use these pages to check long notes, repeated references, and the endnote fallback when space is limited.
- Confidence: high

**[2026-11-28] — Reply placement around backlinks**
- Observation: The body-sized reply link looked like part of Backlinks when placed beneath the list. The user approved moving it directly after the writing with its existing styling.
- Action: Render the sign-off immediately after the prose, before project logs or Backlinks. Keep the current spacing, font size, and underline.
- Confidence: high

**[2026-11-28] — Reply link as a sign-off**
- Observation: The H2-sized reply link formed a prominent standalone line below Arachnid. After reviewing options, the user picked the body-sized “Reply by email” sign-off for Posts, Notes, and Poems.
- Action: Keep the link left-aligned with the writing at 1rem, with 1.25rem above it and the standard green underline. This supersedes the H2-sized reply treatment.
- Confidence: high

**[2026-11-28] — Poem dates and reply link sizing**
- Observation: The Poem route passed its modification date to `ContentLayout`, which displayed it below the poem. Posts and Notes use the header date-range option instead. The user wants Poem pages to omit the separate update line and the reply link to be H2-sized across all three formats.
- Action: Pass only the publication date to the Poem layout and keep modification dates in the vault. Share the prose H2 font size and line height with `.content-reply` while keeping the reply as an email link in a paragraph.
- Confidence: high

**[2026-11-28] — Email replies on Posts, Notes, and Poems**
- Observation: The user asked to keep the Substack signup on the homepage only and clarified that the email reply link belongs on Notes and Poems as well as Blog posts.
- Action: Keep the signup beneath the homepage Word Garden. Use the reply label and email in `vault/pages/site.md` at the bottom of each Post, Note, and Poem, with the entry title as the draft subject. This supersedes the September 27 signup placement on posts.
- Confidence: high

**[2026-11-21] — Backhand guide visual preference**
- Observation: The user rejected the first backhand reader as too text-heavy and asked for a visual version with minimal text.
- Action: Keep this guide's default view centered on stroke sketches and selectable cue diagrams; leave the full research and source inventory inside an optional disclosure.
- Confidence: high


**[2026-11-09] — Dewey notes draft without new prose**
- Observation: For the first Democracy and Education notes draft, the user wants only words already present in the club document and an honest assessment of whether the existing personal writing is sufficient. The source supports a short assessment and annotated highlights; extended personal commentary would require new writing.
- Action: Organize existing text verbatim, use the three authored takeaways as headings, preserve quotation/comment boundaries, and verify every text segment against the source. The user approved adding the draft to the Shelf entry on November 9; preserve its wording and do not invent transitions, reactions, or thematic explanations.
- Confidence: high

**[2026-10-31] — Writing belief-audit attribution**
- Observation: The current writing corpus lives at the vault root and in `vault/writing inbox/`, with no `vault/writing/` directory. Several notes preserve earlier positions inline: `Unpredictable upsides of cognitive offloading` labels its restrictive LLM rules as previous thinking, `Why am I interested in alt-ed?` separates earlier rough notes, and the annual review interleaves imported prompts with authored answers. October's Long Content and Media fast notes also qualify the older account of commitment.
- Action: For future audits of the author's beliefs, distinguish current endorsed prose from superseded sections, quotations, generated suggestions, and template prompts; check later related notes before treating an older statement as a current commitment.
- Confidence: high

**[2026-10-31] — Weather daily total placement**
- Observation: After trying the total on the right, the user switched back to the number on the left and requested a right-aligned calendar and more prominent number. The centered label and dark green card color remain.
- Action: Keep the total first, centered above its label, with a 7rem/800-weight number in --vw-activity-high. Align the calendar to the far right and let it scroll within the remaining width in narrow panes.
- Confidence: high

**[2026-10-31] — Minimal Weather writing tracker**
- Observation: The user wants only today's words-touched total and calendar in Weather; the saved-changes caption, added/edited/removed breakdown, and hover activity are unwanted.
- Action: Keep Weather's calendar static without tooltips or individual cell tab stops, retain accessible daily totals, and omit the breakdown and caption. This supersedes the initial Weather breakdown preference; saved-change counting stays enabled.
- Confidence: high

**[2026-10-27] — Publication chart labels**
- Observation: The user finds the visible “Axis break” label unattractive and the positive-year “CE” suffix redundant.
- Action: Show the break using its diagonal marks only, retain its accessible description, and label positive publication years without an era suffix while preserving BCE and approximate dates.
- Confidence: high

**[2026-10-27] — Publication chart space allocation**
- Observation: The user wants a taller publication chart with 25-year modern guides; the lone c. 300 BCE book and break previously consumed 30% of the plot.
- Action: Use a 420px desktop / 380px mobile plot with up to eight year intervals. Reserve 10% for a single ancient date and 6% for the break, leaving 84% for modern books; retain 25-year guides for the current year and all-time ranges.
- Confidence: high

**[2026-10-25] — Posts and Notes without subtype tags**
- Observation: The user removed the Project/Post and Hunch/Question distinctions. Root writing now uses `type: post` or `type: note`; topic tags such as `fiction` remain independent. Migrating metadata preserves canonical URLs, while retired tag-qualified URLs require explicit redirects.
- Action: Use `type` for routing, archive membership, drafts, and log-parent validation. Do not restore subtype tags or separate Hunch/Question sections; retain legacy URL and wikilink compatibility. This supersedes the earlier tag-group classification rules.
- Confidence: high

**[2026-10-24] — Long Content brainstorming**
- Observation: The user clarified that Long Content should improve with little ongoing effort from them; recurring interviews and expanding archives mostly fail because they require continued additions. They are interested in mechanisms such as biological growth, self-replication, and stories that people voluntarily spread. The note connects long horizons with sustained mentoring relationships and microschool plans.
- Action: Identify what supplies continuing energy or effort independently of the author, what retains the gains, and why the result improves rather than merely persists or spreads. Do not offer author-maintained collections as satisfying this request. Treat self-replication as a candidate mechanism, not a sufficient condition for improvement.
- Confidence: high

**[2026-10-21] — Average-length summary label**
- Observation: The user finds the separate “pages” line beneath Average length redundant and visually distracting.
- Action: Render the Average length summary as its label and number only, without a unit suffix or a separate unit line.
- Confidence: high

**[2026-10-21] — Stats visual hierarchy and chart treatment**
- Observation: The user approved the publication chart's richer treatment and requested similarly appealing graphs and statistics while retaining the page structure. Publication year belongs within Highlights rather than beside it as a top-level section.
- Action: Keep Publication year as an H3 inside Highlights. Use readable HTML axes, selectable monthly bars/area charts, consistent green/rust comparison colors, and prominent values with quieter labels. Preserve closed breakdowns and book drilldowns; leave unknown page counts and months after a chart's current/YTD cutoff as gaps rather than zero points.
- Confidence: high

**[2026-10-21] — Collapsed Stats breakdowns**
- Observation: The user finds the genre, mood, and other breakdown lists too long when shown in full, including New authors in Highlights.
- Action: Keep each breakdown panel and New authors closed by default, with a clickable heading that reveals the existing bars and book drilldowns. Reset them to collapsed when the period changes.
- Confidence: high

**[2026-10-21] — Minimal Stats presentation**
- Observation: The user finds period-status sentences, repeated metadata-coverage counts, and explanatory commentary on Stats unnecessary. They want the data and controls to stand on their own.
- Action: Omit visible status announcements, coverage captions/fractions, introductory prose, and methodology notes from `/shelf/stats`. Keep concise labels, chart/book drilldowns, empty states, Estimated pages, and the year-to-date cutoff. Keep missing-data handling in the calculations; this supersedes the earlier preference to display coverage on the page.
- Confidence: high

**[2026-10-21] — Simplified Stats model and coverage audit**
- Observation: The user removed format, language, series, reread, completion-duration, and audiobook-length tracking from both Stats and stored records. All 124 completed books have one exact date; the 2026 36/37 coverage gap is The Motern Method for pages/classifications and The Metamorphosis of Prime Intellect for publication year. Eight completed books have at least one metadata gap overall.
- Action: Store a single top-level `finished` date per book and retain only page count, original publication year, fiction/nonfiction, genres, moods, and pace as statistical metadata. Treat coverage gaps separately from missing completions. Preserve existing Amazon destinations with explicit, quoted `amazonAsin` values, quote both identifiers during content sync, and skip retired fields when reading the immutable import archive.
- Confidence: high

**[2026-10-21] — Reading stats and reference editions**
- Observation: StoryGraph editions are often placeholders for this reading history. The user wants completion-based year/month/all-time stats and year comparisons, while logging only finished books. Imported genre, mood, and pace labels are now locally owned; the original publication year for The Metamorphosis of Prime Intellect conflicts across StoryGraph editions.
- Action: Keep stats at `/shelf/stats`, label reference-length totals Estimated pages, and use book-level page counts as reference estimates. Show unknown coverage and withhold disputed publication years until verified; the later simplified Stats scope removes format, language, series, and timing fields. Keep source evidence and gaps in the dated metadata snapshot.
- Confidence: high

**[2026-10-21] — Capture input versus canonical reading records**
- Observation: The planned phone interface will accept book + completion date, then use an LLM to enrich the entry before adding it to the log. The user explicitly wants author information to remain required in stored records.
- Action: Preserve the nonempty `authors` schema requirement; do not introduce pending canonical records or relax validation to mirror minimal capture input. Future enrichment belongs before insertion, and daily progress logging is outside the intended workflow.
- Confidence: high

**[2026-10-21] — Reading-log summary footer**
- Observation: The user wants a muted entry count and updated date beneath the continuous reading log, matching the supplied reference. Reading records have no modification-date field.
- Action: Count rendered completions and derive the updated date from the latest Git commit touching `vault/reading-log/`. Keep the labels in Shelf page frontmatter and do not substitute the build date or latest completion date.
- Confidence: high

**[2026-10-21] — Continuous reading log**
- Observation: The user prefers one continuous reading log headed “Log,” with the year included in each row's date instead of per-year headings and sections.
- Action: Keep the log newest-first with dates such as `Oct 9, 2026`; omit year navigation and grouping, and reserve enough date-column width for the full date on mobile. Author `Log` in `vault/pages/shelf.md` and preserve the existing `#reading-log` link on the section wrapper.
- Confidence: high

**[2026-10-21] — Reading-history duplicate review**
- Observation: The user reviewed all five repeated books one at a time. They removed the count-only undated reads for *2001: A Space Odyssey*, *The End of Eternity*, *The Gods Themselves*, and *Why Greatness Cannot Be Planned*, keeping December 6, 2025, May 5, 2025, April 28, 2025, and April 20, 2025 respectively. They confirmed reading *Good Work* twice but chose to retain only September 23, 2024, removing August 28, 2025 from the log.
- Action: Preserve these choices in the corresponding `vault/reading-log/` records and leave the original CSV untouched. Review any future repeated books individually before changing their history; neither an exported read count nor a confirmed reread determines which entries the user wants displayed.
- Confidence: high

**[2026-10-21] — Reading-log title and notes links**
- Observation: The user wants reading-log titles to link to Amazon and a separate `(my notes)` link after the author when a book has an authored Shelf entry.
- Action: Keep the row order as linked title, author, then optional linked `(my notes)`. Use `shelfSlug` plus a non-empty Shelf body to determine notes availability, and keep the curated cover grids' existing link behavior unchanged.
- Confidence: high

**[2026-10-20] — Annual review photo selection**
- Observation: After reviewing the converted Reflecting Forwards post, the user requested removal of the final two gallery photos and their assets, leaving 18 gallery photos plus the two template illustrations.
- Action: Keep the gallery ending at `photo-18.jpeg`; do not restore `photo-19.jpeg` or `photo-20.jpeg` from the original export.
- Confidence: high

**[2026-10-20] — Notion annual review conversion**
- Observation: The user approved a formatting-only conversion of Reflecting Forwards, including collapsible template guidance, callout prompts, a contents list, and a responsive photo gallery. Its Notion export had 22 images outside the asset sync path and an empty list item that caused the closing quotation and screenshot to render as code. The user specified creation on December 17, 2025 and last modification on January 4, 2026.
- Action: Keep its wording, prompts, answers, unanswered items, and images intact. Use the existing Markdown callout renderer (`abstract`, `quote`, and CSS-styled `gallery`), preserve the dates with `exclude_modified_update: true`, and keep the images under `vault/assets/reflecting-forwards/`. Check rendered text/link fidelity and image hashes when adapting Notion markup; flatten empty list wrappers around nested quotations to prevent accidental code blocks.
- Confidence: high

**[2026-09-27] — Homepage signup order and concise writing labels**
- Observation: The user moved the homepage signup below the Word Garden, requested lowercase writing links in homepage prose, and shortened the visible label from Working notes to Notes.
- Action: Render the homepage as selected posts, Word Garden, then signup. Use `blog`, `notes`, and `poems` in the homepage Markdown directory, with `Notes` in the shared writing navigation and archive title. This supersedes the earlier Working notes label and signup-above-garden placement.
- Confidence: high

**[2026-09-27] — Working notes capitalization**
- Observation: The intended navigation label is “Working notes,” capitalized consistently with Blog and Poems.
- Action: Use “Working notes” for the homepage link, archive title, and shared writing navigation label.
- Confidence: high

**[2026-09-27] — Selected writing and Substack signup**
- Observation: The user chose Blog and working notes as navigation labels, selected What would Rami do?, Arabian Nights, and Inscrutable exhortations for the homepage in that order, and deferred the proposed Projects archive. They replaced the initial small subscription-link request with Substack's supplied 480×320 signup iframe, above the Word Garden and at the bottom of posts.
- Action: Maintain selections through `home.selected.slugs` in `vault/pages/home.md` and the iframe URL/title through `site.subscription` in `vault/pages/site.md`; cap its width to the available space. Use `posts` in place of the former `essays` tag; keep canonical URLs and legacy essay-tag redirects. This supersedes the recent-post list and no-subscription preferences.
- Confidence: high

**[2026-09-27] — Dated posts alongside evolving notes**
- Observation: The user suspects filing everything as a Note can defer sharing indefinitely and is comfortable with future Posts being dated snapshots of evolving Notes, with some duplicated material.
- Action: Allow a post to link to its evolving Note in ordinary authored prose; do not require unique content, a finished essay, or an automatic synchronization system before publishing a snapshot.
- Confidence: high

**[2026-09-26] — Frequent publishing and evolving Notes**
- Observation: The user naturally creates or revises Notes at roughly the frequency of Matt Webb's blogging habit, intends those Notes to keep evolving, and is considering sending writing by email through the site or their existing Substack. No publishing setup or Essays/Blog split is decided.
- Action: Preserve evolving Notes when exploring frequent publishing; avoid making a polished essay or a mandatory Note-to-Post rewrite the prerequisite for sharing. Treat email delivery and site classification as separate decisions.
- Confidence: high

**[2026-09-25] — Weekly note shortcut**
- Observation: The user has Periodic Notes weekly notes configured and wants an Apple Shortcut to open the current week dynamically.
- Action: Use the Periodic Notes current-week command through Advanced URI; the target vault name and Advanced URI installation remain unconfirmed.
- Confidence: high

**[2026-09-15] — TJ analysis project ownership**
- Observation: The user wants the ongoing Class of 2027 analysis and its two-month monitor in the saved `tj-psat-analysis` project and approved a continuation task there.
- Action: Continue the data analysis in that project; use this site repo for matching post changes. Preserve the existing monitor when transferring ownership instead of creating a duplicate.
- Confidence: high

**[2026-09-15] — TJ monitor reasoning preference**
- Observation: The user requested xhigh thinking, rather than ultra, for this task and its future recurring work.
- Action: Keep the TJ admissions analysis task and scheduled Class of 2027 checks at xhigh reasoning.
- Confidence: high

**[2026-09-13] — Recent post subtitle italics restored**
- Observation: After approving the simplified homepage, the user requested italic Recent post subtitles again.
- Action: Keep the smaller 0.78rem homepage subtitles but inherit the shared italic post-description styling; this supersedes the upright-description preview preference.
- Confidence: high

**[2026-09-13] — Writing navigation folded into intro**
- Observation: The user chose “words I've written (posts, notes, poems)” in the intro directory, with each lowercase category linked, and restored “Recent posts” for the posts-only list below.
- Action: Supersede the standalone writing-navigation and “Recent” label preferences; keep these links in homepage Markdown, remove the writing-nav placement marker, and space the recent section directly after the intro.
- Confidence: high

**[2026-09-13] — Recent heading wording**
- Observation: The user wants the posts-only homepage list labeled simply “Recent” and is reconsidering the dot-separated Posts · Notes · Poems navigation.
- Action: Keep the section heading as “Recent”; treat the navigation presentation as unsettled until a replacement is selected.
- Confidence: high

**[2026-09-13] — Posts-only homepage recent list**
- Observation: After reviewing the combined Recent preview, the user chose to feature only recent Posts and keep Notes accessible through the top-level writing navigation.
- Action: Show the three latest Posts with the quieter title/description styling, omit redundant Post prefixes, and retain Posts · Notes · Poems above the list. This supersedes the combined recent-writing preference.
- Confidence: high

**[2026-09-13] — Quieter homepage title preview**
- Observation: After publishing green homepage titles, the user disliked the visual result and requested a calmer preview. The current combined Recent layout supports dark 1.08rem titles with green hover/focus underlines and upright 0.78rem descriptions.
- Action: Supersede the earlier blanket green-title preference; retain green inline/navigation links while evaluating the quieter title treatment locally before publishing.
- Confidence: high

**[2026-09-13] — Poetry navigation placement**
- Observation: The user wants poetry to have its own `/poems` section, kept out of the homepage’s “Here you can find” directory, and chose a separate `Posts · Notes · Poems` writing index.
- Action: Keep the three-link writing index between the homepage directory and Recent posts; leave the personal directory and minimal footer unchanged.
- Confidence: high

**[2026-09-13] — Unified homepage recent writing**
- Observation: Once the separate `Posts · Notes · Poems` index was present, distinct Recent posts/Recent notes headings and right-aligned “see all” links felt visually redundant to the user.
- Action: Supersede the older split-recent preference: use one `Recent` section with quiet Post/Note/Poem prefixes and no “see all” links; draw a small candidate set from every writing type before sorting so frequently updated Notes do not entirely crowd out Posts.
- Confidence: high

**[2026-09-12] — Matching body and title margins**
- Observation: The user approved body text aligned with the title after previewing Now; the previous inset came from the shared article grid's 36rem text track.
- Action: Keep the text track and trailing article sections at the full article width, superseding the earlier narrower-prose preference.
- Confidence: high

**[2026-09-06] — Class of 2027 TJ follow-up**
- Observation: The user requested checks every two months for Class of 2027 PSAT/National Merit data and updates to the linked TJ admissions analysis when usable data is released.
- Action: Use the task's recurring monitor to update `tj-psat-analysis` and prepare matching post changes from source-backed school counts; match this cohort to the fall 2025 PSAT and 2025–26 Grade 11 enrollment, and surface meaningful findings rather than unchanged check-ins.
- Confidence: high

**[2026-09-06] — Mechanical Post promotion**
- Observation: For the TJ admissions analysis, the user's request to convert a Note into a Post meant changing its site classification, without an editorial review or rewrite.
- Action: Treat site Note-to-Post requests as classification changes; preserve the authored content and existing metadata unless the user requests revisions.
- Confidence: high

**[2026-08-29] — Private stream sync decision**
- Observation: After resolving the immediate synchronization problems, the user chose to keep the private Obsidian vault in iCloud and proceed with an iPhone-first stream/timeline plugin.
- Action: Treat iCloud as the settled vault sync layer and keep the plugin offline-first, writing only through Obsidian's Vault API; do not introduce a backend, Git ingestion, or another active sync service unless explicitly requested.
- Confidence: high

**[2026-08-29] — Captionless homepage comic**
- Observation: The user wants the Calvin and Hobbes strip on the homepage to stand without a visible caption.
- Action: Keep the homepage comic descriptive `alt` text, but do not restore caption copy or a `figcaption` unless explicitly requested.
- Confidence: high

**[2026-08-27] — Private stream capture target**
- Observation: The user wants Streams-style low-friction capture with Markdown, images, audio, and commands in a separate private Obsidian vault that currently syncs through iCloud Drive; they do not use Telegram and do not want this stream added to the public site vault.
- Action: Prefer an on-device Shortcut/Obsidian URI workflow while iCloud Drive remains the vault source of truth. Use a private Git repository as the ingestion target only if Git deliberately becomes the canonical sync layer, rather than adding a second active writer beside iCloud.
- Confidence: high

**[2026-08-27] — Private stream interaction**
- Observation: The user rejects Apple Shortcut prompt UI and values a persistent messaging-style composer with easily browsable capture history.
- Action: Prefer a mobile-compatible Obsidian timeline/plugin surface over raw Shortcut prompts, a PWA, or a native iOS app until the plugin approach has been tested.
- Confidence: high

**[2026-08-27] — Private vault sync preference**
- Observation: The user finds iCloud Drive sync for Obsidian slow and unreliable and is open to replacing it for the separate private vault.
- Action: Prefer Obsidian Sync as the simple mobile-first source of truth; if avoiding a subscription, present Remotely Save as the easier compromise and keep Git for backup/version history rather than primary mobile synchronization.
- Confidence: high

**[2026-08-26] — Finite and Infinite Games shelf placement**
- Observation: The user considers *Finite and Infinite Games* part of the recommended Shelf collection rather than a current read.
- Action: Keep this entry's lifecycle status as `recommended` unless the user explicitly moves it again.
- Confidence: high

**[2026-08-24] — Alphabetical Shelf ordering**
- Observation: The user prefers books within both Shelf sections to be alphabetized by displayed title rather than preserving the order in which a reading or recommendation batch was supplied.
- Action: Sort Shelf entries with a case-insensitive English title comparison and a slug tie-breaker; do not add manual `order` frontmatter to Shelf books.
- Confidence: high

**[2026-08-24] — Top-level page headers**
- Observation: The user finds the horizontal rule below the large title unnecessary on navigational and personal top-level pages, but wants it retained on posts, notes, logs, and individual book pages.
- Action: Keep About, Now, Shelf, Posts, and Notes headers borderless with no reserved divider padding; keep the shared detail-page header divider as the default.
- Confidence: high

**[2026-08-24] — Shelf translation specificity**
- Observation: The user's `Zhuangzi` Shelf entry is Burton Watson's abridged *Zhuangzi: Basic Writings*, not Brook Ziporyn's *Complete Writings*; for translated classics, the translator and selection materially determine the edition and cover.
- Action: Preserve the exact translator and abridged/complete edition in Shelf metadata and use its matching cover rather than inferring an edition from the short title alone.
- Confidence: high

**[2026-08-24] — Curated Shelf without ratings**
- Observation: The user uses StoryGraph for comprehensive book tracking and ratings; the site Shelf is instead a curated set of recommended books, making its previous all-5-star display redundant.
- Action: Do not store or render Shelf ratings. Treat inclusion in the recommended section as the endorsement and show the author instead of a rating on review detail pages.
- Confidence: high

**[2026-09-02] — Shelf covers and optional notes**
- Observation: Covers in both Shelf sections should be non-clickable, cover-only cards; section membership and note availability are separate facts, and the user wants optional writing labeled “notes” in lowercase.
- Action: Infer note availability from a non-empty Markdown body, generate a detail route only for books with one, and expose it through a centered `notes` link beneath the cover. Do not wrap covers in links, repeat title/author text below them, or add a `hasReview` frontmatter flag.
- Confidence: high

**[2026-08-24] — Shelf heading rhythm**
- Observation: The wide, left-aligned Shelf section headings read too large at a `2.65rem` maximum, while the title-to-books gap and the gap between Currently reading and Book reviews felt too tight.
- Action: Keep Shelf section headings as Markdown H2s with a `2.25rem` maximum, `2rem` below each heading, and `4.5rem` between the two sections unless the user revises the rhythm again.
- Confidence: high

**[2026-08-24] — Markdown-first site authorship**
- Observation: The user wants visitor-facing page structure, headings, ordering, and prose to be directly editable as Markdown whenever possible; keeping ordinary copy in opaque structured properties makes the site harder to author.
- Action: Default authored page content to Markdown under `vault/pages/`; reserve typed frontmatter for data that genuinely powers rendering, and use visible Markdown placement markers when generated blocks must interrupt authored content.
- Confidence: high

**[2026-08-24] — Shelf sectioning**
- Observation: The user wants the Shelf landing page to distinguish books being read now from completed book reviews, with “Currently reading” and “Book reviews” as the two visible sections.
- Action: Keep both sections on `/shelf`; when implementing, model the distinction as book lifecycle metadata so an entry can move between sections without changing its Markdown file or public URL.
- Confidence: high

**[2026-08-23] — Article phase heading rhythm**
- Observation: Article H3 phase headings followed directly by lists looked crowded with the generic `0.9rem` heading-to-content gap, while other heading transitions were not part of the requested change.
- Action: Keep the larger `1.25rem` gap scoped to `.prose h3 + :is(ul, ol)` so phase-style lists breathe without loosening heading-to-paragraph spacing.
- Confidence: high

**[2026-08-23] — Vault article heading hierarchy**
- Observation: `ContentLayout` supplies the page H1; before the hierarchy cleanup, 39 published Markdown entries also authored an H1, and the representative Aliveline post rendered six H1s before jumping to H4 phase headings.
- Action: Keep vault source aligned with the rendered document by authoring top-level body sections as H2 and nested sections consecutively below them; retain build-wide checks that every article has exactly one H1 and no skipped heading levels.
- Confidence: high

**[2026-08-23] — Narrow prose with wide article media**
- Observation: The `ContentLayout` default slot places normal Markdown, Shelf grids, image paragraphs, and comic mounts inside the same `.prose` wrapper, so narrowing that wrapper would also squeeze media-heavy content.
- Action: Keep `.prose` at the 710px article width, use a centered 36rem grid track for text-flow children, and explicitly span figures, image paragraphs, code/tables, Shelf grids, and comic mounts across the wide track; verify article, Shelf, image, and comic layouts at desktop and mobile widths.
- Confidence: high

**[2026-08-23] — Link and quotation color differentiation**
- Observation: The editorial link green `#315c39` has strong contrast against the cream page but only modest visual separation from body copy; its pale underline is also easy to overlook. For quotations, the user prefers normal body-colored text on a light green-tinted background rather than green quote text, and favored a lighter wash after the first preview.
- Action: Keep UI accents on the moss palette, use dedicated saturated-green link tokens with a more visible underline, and style standard blockquotes with inherited prose color plus a restrained green fill and sage border; do not carry that quote treatment into callouts.
- Confidence: high

**[2026-08-23] — Long-form article readability**
- Observation: The editorial article template shares one 710px width between display headers and running prose, which produces roughly 75–85-character body lines in desktop captures; its Post/Note kind is also repeated in the kicker and metadata row, while the metadata and tracked uppercase kicker render at about 12px and 11px.
- Action: For article readability tuning, keep the established global type scale but test a separate 35–37rem prose measure, balanced headline wrapping, slightly larger small-print text, and a date-only metadata row; preserve the wider measure for headers and media.
- Confidence: high

**[2026-08-23] — Article gutter breakpoint**
- Observation: The editorial `.page` removes horizontal padding above the 640px breakpoint, so viewports from 641px through the 710px content maximum can place article text directly against the viewport edge.
- Action: Keep an outer horizontal gutter until the viewport is wider than the article measure plus both gutters, rather than adding article padding only at 640px and below.
- Confidence: high

**[2026-08-23] — Writing archive separators**
- Observation: On `/notes/` and `/posts/`, linked titles distinguish entries without pale horizontal rules; on the Posts archive, `2.15rem` of both margin and padding created an overly loose 76px visual gap, while `1.5rem` of each produces a calmer 53px gap at the site's 110% root scale.
- Action: Keep `.note-archive-list` entries and adjacent `.archive-post` entries borderless, retain the rule beneath the archive heading, and use the tighter `1.5rem` margin-plus-padding rhythm between Posts unless the user explicitly revises it; do not apply this preference to homepage lists without an explicit request.
- Confidence: high

**[2026-08-23] — Homepage writing-list rhythm**
- Observation: On the desktop homepage, the `0.45rem` gap between Recent note items is barely distinct from the spacing inside a wrapped title, while the `1.5rem` gap between Recent post blocks also reads tighter than the surrounding editorial scale; section-level gaps are already generous.
- Action: Fix homepage crowding locally: prefer about `0.8rem` between Recent note items and `2rem` between Recent post blocks, while leaving title-to-description and section-to-section spacing unchanged.
- Confidence: high

**[2026-10-21] — Minimal footer navigation**
- Observation: The user added Now as the first global footer link, revising the earlier preference to omit it. The footer order is now Now, About, Shelf, Twitter, Substack, and RSS; Posts and Notes remain accessible elsewhere.
- Action: Preserve that exact footer link set and order in `vault/pages/site.md` unless the user explicitly revises the global navigation.
- Confidence: high

**[2026-08-21] — Posts and notes architecture**
- Observation: The user no longer wants the site framed as a digital garden because maintaining interlinked, perpetually tended material raises the activation energy of writing; they prefer a simple public split where projects and essays are “Posts,” while hunches and questions are “Notes.”
- Action: Preserve the unified Terrain source collection, existing detail URLs, content, tags, wikilinks, and backlinks, but present separate Posts and Notes archives; remove Terrain/garden language from primary navigation and show “Recent posts (see all)” followed by “Recent notes (see all)” on the homepage, with no subscription UI.
- Confidence: high

**[2026-08-21] — Homepage comic continuity**
- Observation: The existing Calvin and Hobbes strip on `/` is an intentional front-page element the user wants to preserve while moving toward the warm, author-centric Generous Hello direction.
- Action: Treat the strip as part of the homepage identity—prefer a masthead, frontispiece, or epigraph placement that remains visually prominent, then place the concise personal introduction and selected/recent reading below it.
- Confidence: high

**[2026-08-21] — Refined homepage comparison**
- Observation: After seeing the broad first round, the user preferred a blend of Plainspoken’s directory structure and Quiet Editorial’s typography; the useful design space is now subtle hierarchy, density, metadata, and color rather than cards or garden metaphors.
- Action: For the eventual homepage, keep one narrow serif column with a brief personal introduction plus selected and recent lists, and use further comparisons to tune information density instead of reintroducing taxonomy-heavy UI.
- Confidence: high

**[2026-08-21] — Homepage editorial direction**
- Observation: The user is increasingly drawn to a calm, author-centric homepage like `ponnekanti.net` and feels the visual garden makes a modest body of finished writing seem thinner than it is.
- Action: Prefer a concise introduction plus small curated lists of selected and recent writing; keep Terrain available as the fuller notes archive, and label unfinished material as notes rather than forcing everything to read as a finished post.
- Confidence: medium

**[2026-08-20] — Word Garden visual encoding**
- Observation: The Word Garden reads more clearly when plot color communicates only words touched; the burgundy deletion-heavy corner and separate pruning classification added unnecessary visual semantics.
- Action: Keep added, edited, and removed counts in summaries and accessible labels, but encode daily plots only with the moss-green words-touched intensity scale.
- Confidence: high

**[2026-08-23] — Understated homepage Word Garden**
- Observation: The user prefers the homepage activity plot to stand entirely on its own, without a visible title, explainer, totals row, or separating rule.
- Action: Keep the section named accessibly as “Writing activity,” begin visually with the calendar, and do not reintroduce introductory chrome or summary totals unless explicitly requested.
- Confidence: high

**[2026-08-16] — Editorial inventory**
- Observation: The strongest post-ready ideas are distributed across public Terrain notes, private `writing inbox` fragments, project reflections, and sibling-app documentation; clusters with both a personal stake and a concrete artifact are substantially more developed than their individual filenames suggest.
- Action: When mining this repo for essays, group related notes across those surfaces and prioritize clusters that already contain a lived hook, a defensible thesis, and implementation or research evidence; check existing Substack links before treating a topic as unpublished.
- Confidence: high

**[2026-06-26] — Typography size tuning**
- Observation: A 20% root font-size increase made the site feel oversized against existing article and terrain content; a 10% increase preserves the readability bump without overwhelming the layout.
- Action: Prefer `html { font-size: 110%; }` for this site's global readability scale unless a larger type treatment is explicitly requested.
- Confidence: medium

**[2026-06-26] — Top-level documentation orientation**
- Observation: The top-level README, SCHEMA, and TECH_STACK docs are intended as minimal agent orientation; `SCHEMA.md` should describe content collections and vault sync, not every route or redirect.
- Action: For documentation upkeep, fix factual drift such as app names or deploy status, but avoid expanding `SCHEMA.md` with non-collection route details unless they affect content editing.
- Confidence: high

## What Has Failed

**[2026-11-12] — Reading log cloud pin authorization**
- Observation: Pinning Reading log fails manually as well as through tools in desktop version 26.1106.51428 (26605). Read-only inspection of the installed thread-section service shows its pin lookup forces `threadAccess: "shared"` for the `durable` host; normal chat reads succeed, while that lookup returns -32003 before saving the pin. This is the leading client-side explanation, not a verified server-side root cause.
- Action: Keep using the restored original chat. Treat pinning as an app issue to report with the version and failing lookup, rather than changing repository permissions or chat sharing; a product fix should preserve the chat's actual authorized access mode.
- Confidence: medium

**[2026-11-09] — Weather overnight saved edits**
- Observation: Weather showed four words touched on November 9 with no new commits: Media fast's uncommitted edit was last saved November 8 at 06:26 EST. Adding “East of Eden” counts three additions, while the adjacent change from “Unconsoled)” to “Unconsoled,” counts as one edit under Git's whitespace word diff. The separate title-quote normalization correctly counts zero.
- Action: Diagnose small unexpected totals against per-file saved diffs and modification times. A precise daily tracker needs a persisted day boundary baseline rather than assigning every HEAD diff to today; punctuation-only word replacements also need normalization if they should count zero.
- Confidence: high

**[2026-09-27] — Substack background blending**
- Observation: The user's browser still displayed a white Substack rectangle with `mix-blend-mode: multiply`. The live `/embed?transparent=true` response sets `embedTransparent` to true, adds the `transparent` embed class, and removes the main container's `use-theme-bg` class.
- Action: Use Substack's `transparent=true` URL option and set the iframe background directly to the site's `var(--bg)`; remove blending. Verify the embedded document's background behavior rather than claiming a match from the outer iframe CSS alone.
- Confidence: high

**[2026-09-12] — Repeated standalone line breaks**
- Observation: Blindsight's blank-line-separated `<br>` tags render as direct children of the article's CSS grid; Astro instead wraps consecutive `<br><br><br>` on one line in a paragraph, where they participate in normal line layout.
- Action: For multiple authored empty lines, keep consecutive `<br>` tags on one line with a blank line before and after, rather than separating individual tags with blank lines.
- Confidence: high

**[2026-09-11] — Quote paragraph spacing**
- Observation: Impact's quote has valid blank `>` lines between paragraphs, but `.prose blockquote > * { margin: 0; }` removes their visual spacing; the regular `.prose > p + p` rule only reaches direct prose children.
- Action: Restore spacing between adjacent paragraphs inside standard blockquotes with a scoped sibling rule, excluding `.callout` when preserving callout styling.
- Confidence: high

**[2026-08-23] — Homepage Markdown paragraph styling**
- Observation: `src/pages/index.astro` renders both sides of the comic marker inside `.home-static`, so the broad `.home-static > p` rule styles every authored homepage paragraph as oversized intro copy and removes its margin; adding ordinary paragraphs after the comic therefore makes them look like headings and collide with the following Recent posts section even though Markdown produced correct `<p>` elements.
- Action: Keep display typography scoped to `.home-static-intro > h1`, keep post-comic prose and directory styling under `.home-static-directory`, and preserve the explicit gap from that fragment to the first `.home-section`.
- Confidence: high

**[2026-06-25] — Terrain question card vertical balance**
- Observation: Moving the updated date into normal flow to match the top title gap made question cards feel wrong; the preferred layout keeps the updated date locked to the card bottom.
- Action: Do not remove `margin-top: auto` from `.terrain-card-question .terrain-card-footer` to chase equal top/title-to-date spacing.
- Confidence: high

**[2026-09-13] — Combined Apartment planning import**
- Observation: The two Apartment planning articles use H3 pattern headings and contain 14 images, three plain-text captions, and one footnote across both parts. A later vault backup promoted both part headings to H1, causing Pages verification to fail with three H1s on the article.
- Action: Keep each original article under an H2 part heading when combining them so the existing H3 headings remain valid; store all 14 source images locally and retain the single footnote at the combined post’s end.
- Confidence: high
