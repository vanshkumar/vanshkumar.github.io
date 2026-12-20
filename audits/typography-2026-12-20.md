# Typography and readability review

20 December 2026 · [vanshkumar.net](https://vanshkumar.net) · main at `84169f9`

**Keep Libre Caslon Text for the writing and Inter for navigation and labels.** The serif gives the essays and letters a consistent voice. The dark brown prose has 13.1∶1 contrast against the warm paper, and the green links have 5.0∶1 plus an underline. Keep the real bold and italic faces, individual letter shapes, and the 110% root size. The biggest gains came from giving phone readers more room and desktop readers slightly larger type.

## 1. Give the writing more room on phones

The [Metacognition note](https://vanshkumar.net/notes/metacognition-may-be-the-most-important-skill/) breaks its first word after “Metacognitio” on a 320px screen. The masthead on [Impact](https://vanshkumar.net/posts/impact/) sits 53px lower than on [Now](https://vanshkumar.net/now/).

All 24 Posts and 66 Notes pick up the redirect template’s `body` padding. Its 22px on each side stacks with the page’s 15px. At 680px, the opposite problem appears on Now and poems, where the text reaches the window edges.

| At 320px wide | Current | Margins fixed | Margins and header revised |
| --- | ---: | ---: | ---: |
| Width available to Posts and Notes | 246px | 285px | 285px |
| Median distance to start of prose | 495px | 427px | 342px |
| Posts and Notes with prose starting below 568px | 29 | 11 | 0 |
| Titles that split a word, including poems | 8 | 2 | 0 |

1. Scope the [redirect styles](../src/layouts/RedirectLayout.astro#L26) to a class on that page’s body. Give the [shared page](../src/styles/global.css#L1408) a single 1rem gutter on each side until the 710px column fits. Align the masthead, title, prose and footer. Replace the existing phone padding so the gutters cannot stack.
2. For [article titles](../src/styles/global.css#L1607), try `clamp(1.65rem, 0.875rem + 4.5vw, 2.8rem)`, balanced wrapping and the existing 1.2 line height. Keep emergency wrapping for unbroken words. This gives 30px at 320px, 33px at 390px and 49px on desktop. The [TJ admissions title](https://vanshkumar.net/posts/what-were-the-results-of-tjs-switch-to-a-lottery-system/) went from six lines to four at 320px.
3. Keep the linked section name above the title. In [the metadata row](../src/layouts/ContentLayout.astro#L24), omit the repeated category when that link exists. Show one date when both ends match. This applies to 28 of 90 entries, including [Arabian Nights](https://vanshkumar.net/posts/arabian-nights/). Preserve distinct date ranges and Shelf author bylines. Try 13px for the section label with 0.08em letter spacing and 14px for the date.
4. The phone preview left 0.55rem below the section label, 1.25rem above the divider and 1.75rem below it. Keep the inline Contents disclosure flush with its divider. Preserve the borderless headers on personal and archive pages.

## 2. Make long desktop lines easier to follow

Keep the shared 710px width. At 48em and above, try **1.1rem type with 1.65 line height** for running prose, lists and ordinary quotations on articles, letters, logs and book notes. Leave phone prose at 1rem with 1.75 line height. Keep the separate sizing of poems, Shelf grids, charts, captions and margin notes.

| Desktop test on Posts and Notes | Median characters per full line | Lines over 80 characters |
| --- | ---: | ---: |
| Current 17.6px type, 710px column | 83 | 77% |
| 17.6px type, 650px column | 76 | 7% |
| 19.4px type, 710px column | 76 | 5% |

The larger type keeps the title and body aligned, adds only about 1px between baselines and preserves space for images. It does add scrolling. The body of [Impact](https://vanshkumar.net/posts/impact/) grew about 10% taller on desktop. At 1440px all 46 footnotes that occupied the margin still did so in the preview.

- **Section headings.** Keep the newly pushed bold Caslon H4 and semibold Inter H5. They distinguish “My answers” from the questions in the [Annual Review](https://vanshkumar.net/posts/2026-annual-review/#my-answers). Preserve the nested bullets and folded outline. If the desktop body grows, retain the weight difference and give the H5 at least its current size. Try 14px for the desktop outline, checking the deepest links at 1280px.
- **Quotations.** On Impact, the gap before a regular quote is 28px and the gap after it is 48px. The grid adds the following paragraph’s margin. Use one 1.6rem gap on each side of ordinary quotes. Keep the green tint, paragraph breaks and separate callout styling. Reduce horizontal padding inside phone quotes to 0.85rem.
- **Poems.** Keep authored line breaks and the more compact 1.65 line height. For [DUPONT Tyvek CommercialWrap](https://vanshkumar.net/poems/dupont-tyvek-commercialwrap/), try indenting only the continuation of a long line so a phone wrap is distinguishable from a new verse line.

## 3. Make small text and numbers legible

| Area | Finding and recommendation |
| --- | --- |
| [Home](https://vanshkumar.net/) and writing archives | Keep the quiet dark titles and italic descriptions. Bring 13.7px home and 14.8px Posts descriptions to about 15.5px. Try a thin, subdued underline on selected titles so touch users can see they are links. The simpler Notes and Poems lists already scan well. |
| Footer and project logs | The footer is 11.4px bold capitals. Previous and Next are 10.6px, and Last updated is 10.2px. Use 13–14px Inter, medium weight and normal capitalization. For extra definition, try `#625b51` on paper, about 6.3∶1. On the legacy Terrain archive, replace the pale date colors, currently around 2.4∶1. |
| Homepage writing calendar | Weekday and month labels are 8.4–8.8px. Try 12px and a 13px tooltip. Allow the tooltip to wrap within 40% of the calendar width. Enlarging the text alone caused 10px of sideways scrolling in a 320px browser window. The wrapped version fit. |
| [Shelf log](https://vanshkumar.net/shelf/#reading-log) | At 320px the date column leaves 173px for a title. Through 375px, put the full date above the title. In the preview, the number of titles taking at least four lines fell from 33 to 1 across 129 entries. This costs a line for short titles. Keep the continuous log, cover-only grids and separate notes links. Raise dates and notes links to 14px. |
| [Stats](https://vanshkumar.net/shelf/stats/#stats-overview) | At 320px, the final zero in 12,250 wraps onto its own line. Use three label–value rows below about 376px and keep numbers whole. This held for both 2026 and All time. In Pace, the gold count has 2.7∶1 contrast and the light green count 2.9∶1. Keep those colors for bars and use `#486448` for counts and `#965e40` for comparison text. Raise 11px axes to 13px and hide a neighboring tick when the selected month crowds it. Use the shared serif and sans variables for figures and labels. |
| [Shelf Wrapped](https://vanshkumar.net/shelf/2026/) | Keep the playful Caprasimo and DM Sans pairing. At 320×568 the Dune illustration dates are 6.6px, book titles 9.1px and chart months 9px. Give dates and months a 12px minimum. Let the illustration grow vertically or put the dates in a readable list underneath. |

## 4. Keep the fonts stable while loading

[The main stylesheet](../src/styles/global.css#L1) imports the fonts from Google. In a forced fallback test, the TJ title took five lines in Georgia and six once Caslon was applied at 320px. Consider serving the existing Caslon 400, italic 400, bold 700 and Inter weights locally. Preload the regular face on reading pages and compare cold loads. How often visitors see that shift remains unmeasured.

## Companion pages

These use separate styles. Preserve their own type choices and fix the labels readers rely on.

- [Terminal Desires Ranker](../terminal-desires-ranker/src/pages/DesiresListPage.css#L57) has white Start text on green at 2.3∶1. Use dark text such as `#111` on Start, Copy Results and End. Put the percentage on a steady background above the progress bar.
- [Coffee Rush](../coffee-rush/src/App.css#L2379) reduces mobile order names to about 11.5px with very tight lines. Try 14px at 1.25 line height and a 12px Ready label. Widen cards in the scrolling strip to keep names readable.
- [Montessori](../montessori-books/src/home.css#L54) drops activity instructions from 18px to 16px at 1500px and wider. Keep 18px and raise the observation prompt from 14px to 16px.
- [Backhand guide](../public/tennis-trainer/backhand-cues/index.html#L255) has 12px stage numbers and cue IDs at roughly 3.5∶1. Use its existing muted ink for about 5.2∶1 in the source generator.

## Scope and method

Chrome rendered 171 non-redirect entry pages at 320, 390 and 1440 CSS pixels using local build files. This includes 146 main-site pages, four companion entry points and 21 unlisted homepage studies. Recommendations focus on reader-facing pages. Additional checks covered tablet gutters, 1280px margins, expanded Stats and Wrapped chapters. The live Metacognition note, Impact and Now matched the local HTML byte for byte.

The reading tests used the repository’s local Caslon and Inter fixtures. Desktop line lengths count all non-final lines of plain paragraphs at least 120 characters long across 59 Posts and Notes. The initial sample contained 953 full lines. Phone opening positions refer to the top of the prose container with Contents closed. All alternatives were temporary browser previews. Companion findings include source inspection beyond their entry screens. External embeds, artwork lettering, physical devices and other browser engines were outside the measurements.
