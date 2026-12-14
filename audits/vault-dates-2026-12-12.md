# Vault date audit · December 12, 2026

[The note about thinking over time](https://vanshkumar.net/notes/how-can-i-allow-my-thinking-to-accrete-over-time/) first appears on **February 4** in [c02feb4](https://github.com/vanshkumar/vanshkumar.github.io/commit/c02feb4). [March 16](https://github.com/vanshkumar/vanshkumar.github.io/commit/ae626d0) added the closing reflection and voice memo example. [May 28](https://github.com/vanshkumar/vanshkumar.github.io/commit/5890732) moved the file from `probes/` to `questions/` and replaced the old site terminology. It retained March 16 as the editorial update. [June 9](https://github.com/vanshkumar/vanshkumar.github.io/commit/be9490509aa4b517455551f3b00d1a91e77371e3) added the slug and title, inserted May 27 as the start and advanced the update to June 9 without changing the body.

[The repair](https://github.com/vanshkumar/vanshkumar.github.io/commit/de9aea344a1e87a9cd3ce580eebc3600b057654f) changes 41 start dates and 16 modification dates across 48 files. All other vault metadata and Markdown bodies match `e886e46` byte for byte.

## Where the dates came from

The audit followed 357 revisions touching vault Markdown and earlier site sources, including `src/content/` and `_posts/`. It compared frontmatter and bodies separately, followed Git renames, and checked matching passages across deletions and additions. The 165 current files checked include Posts, Notes, a draft, pages, poems, Shelf entries and project logs. Book completion dates use a separate field.

The installed Obsidian plugin **Update modified date** 1.5.4 writes the current day to `lastmod` and fills an absent `date` from `file.stat.ctime`. The surviving local file creation times cluster on May 27 and July 21. The second group coincides with the [move to the vault root](https://github.com/vanshkumar/vanshkumar.github.io/commit/112457e). This explains why notes edited months apart acquired identical start dates. Plugin settings are outside Git, so the exact writer in June cannot be proved. The June 9 sync code only wrote generated content. The slug and title hooks arrived on June 11 in `8dfc945`.

## Sixteen start dates that postdated existing writing

The recovered date is the earliest evidence for that piece. For older imports this is often a preserved `lastmod`, which establishes that the writing existed by that day. The three pages use their first Astro revision. Actual drafting may have begun earlier.

| Entry | Previous date | Recovered date | Earlier evidence | Date introduced |
| --- | --- | --- | --- | --- |
| How can I allow my thinking to accrete over time? | 2026-05-27 | 2026-02-04 | `c02feb4` | `be94905` |
| Do I want to do a PhD? | 2026-05-27 | 2026-02-28 | `e9bbcc3` | `be94905` |
| Microschool versus private school | 2026-05-27 | 2026-03-02 | `15b1616` | `be94905` |
| What do I want to see in the world? | 2026-05-27 | 2025-10-23 | `896e196` | `be94905` |
| What does it mean to understand the brain? | 2026-05-27 | 2026-03-09 | `97c80c4` | `be94905` |
| What makes for a high quality education? | 2026-05-27 | 2025-11-17 | `896e196` | `be94905` |
| Now | 2026-05-27 | 2026-02-03 | `bd2977c` | `1de6e58` |
| About | 2026-05-27 | 2026-02-03 | `bd2977c` | `a68faa5` |
| Metacognition may be the most important skill | 2026-05-27 | 2025-11-17 | `5b40e7d` | `2027f71` |
| Almost all personality traits are heritable | 2026-05-27 | 2025-11-08 | `5b40e7d` | `aadcec4` |
| Planning is priceless, plans are worthless | 2026-05-27 | 2025-11-06 | `896e196` | `3b05f06` |
| Alpha School rewards | 2026-05-27 | 2025-12-01 | `5b40e7d` | `b878ac8` |
| Home | 2026-05-27 | 2026-02-03 | `bd2977c` | `d64ec07` |
| If after death, a deity tells you… | 2026-07-21 | 2026-02-28 | `e9bbcc3` | `95b25cb` |
| Ambitious goals | 2026-07-21 | 2025-11-17 | `5b40e7d` | `c27d854` |
| Treat answers as tools | 2026-07-21 | 2025-11-02 | `896e196` | `046ef23` |

Two rewrites needed manual matching. `b796ab9` replaced “What would my ideal personal PhD look like?” with the formal PhD question and carried over much of its text. `58a6b9e` replaced the earlier “Ambitious goals” file while retaining its Dewey passage. For Planning and What do I want, `896e196` contains a two-date history that `c312fd2` collapsed.

## Twenty-one Notes vulnerable to the same problem

These lacked `date` and allowed automatic updates. An explicit first recorded day prevents the plugin from inserting a later file creation time on the next edit. Each value comes from the earliest preserved `lastmod` of the note.

| First recorded day | Entries | Evidence |
| --- | --- | --- |
| 2025-10-23 | Build systems to revisit ideas · Concretely describe your utopia · Develop short feedback loops with reality · Ways to counteract confirmation bias | `896e196` |
| 2025-10-25 | Consider the opposite | `896e196` |
| 2025-10-29 | Children use age as a proxy for status · Take a stand · Techniques to scale an opinionated educational culture | `896e196` |
| 2025-10-29 | Design your environment as scaffolding | `5b40e7d` |
| 2025-10-30 | Confirmation bias is the one to watch for · Default beliefs | `896e196` |
| 2025-11-08 | Focus on what you want to see more of · Humans preferentially learn from those we consider high status · People are extremely ready to generate beliefs | `896e196` |
| 2025-11-10 | Ideas are not knowledge until they are tested or experienced | `896e196` |
| 2025-11-17 | Doing excellent work takes many iterations · Public schools don't enforce a specific educational culture | `896e196` |
| 2025-11-30 | Write about what you read | `896e196` |
| 2026-03-01 | Discovery of something the rest of the world already knows · New ideas require thinking through things yourself | `b796ab9` |
| 2026-03-16 | Unpredictable upsides of cognitive offloading | `ae626d0` |

## Local calendar days

Vault Weather used the UTC day for both fields on creation. An evening entry could therefore start tomorrow. The fix uses the same local day as the writing tracker. Stored calendar dates retain their literal day.

| Entry | Correction | Evidence |
| --- | --- | --- |
| The Invention of Nature | Both fields from Aug 14 to Aug 13 | `57593b3` was already committed on Aug 13, as was the embedded screenshot |
| Do nothing | Start from Oct 16 to Oct 15 | `a7feddd` at 10:49 p.m. Eastern on Oct 15 |
| Running an Anti-Book Club | Start from Oct 16 to Oct 15 | Inferred from local creation 13 minutes after Do nothing, the same Weather fields, and the same UTC rollover. First backed up later in `f6245b3` |
| How bats represent 3D space | Both fields from Dec 10 to Dec 9 | Both `01cd1ef` and `1f00c99` were committed on Dec 9 Pacific |
| Terrain archive | Update from Jul 7 to Jul 6 | The new heading was already committed at 8:45 p.m. Pacific on Jul 6 in `68144d7`. The writer is unconfirmed |

## Other modification dates

The remaining 13 corrections restore an earlier recorded `lastmod` where the later change was confined to metadata, formatting, or site terminology. A separate backup often records the date of a real edit a few minutes later. Those dates were retained, including the October 30 update to Treat answers as tools.

| Entry | Restored update | Evidence | Later changes |
| --- | --- | --- | --- |
| Thinking over time | 2026-03-16 | `ae626d0` | `5890732`, `be94905` |
| Microschool versus private school | 2026-03-02 | `15b1616` | `be94905` |
| Understanding the brain | 2026-04-03 | `664af4b` | `be94905` |
| High quality education | 2026-02-25 | `1911954` | `b14b55a`, `664af4b` and `be94905` changed only frontmatter |
| What do I want to see in the world? | 2026-02-28 | `e9bbcc3` | `be94905`, heading depth in `27f67c6`, title quoting in `90e64cb` |
| Concretely describe your utopia | 2025-10-23 | `896e196` | `c02feb4` |
| Intelligence is often not the bottleneck | 2026-11-21 | `42c6437` | `e72ee87` |
| Long Content | 2026-10-23 | `aa23f03` | Trailing newline in `8cb43cd` |
| New ideas require thinking through things yourself | 2026-03-09 | `97c80c4` | A leading space added and removed in `664af4b` and `31ea639` |
| Aliveline days 1, 15, 18 and 19 | 2026-01-15, 2026-02-01, 2026-01-10 and 2026-01-13 respectively | `afdc0c4`, `9d84d46` | Metadata and blank lines in `9d84d46` and `49bd27d` |

## Cases left alone

- Long Content first appeared in `00cced8` on June 9. Its June 9 start is supported. The Children's Machine first appeared on July 21 in `112457e`.
- The imported Train Person post deliberately changed both fields from 2024 to 2025 in `bcadaf8`. Its opening paragraph describes July 2024 as last year.
- Comic Co-Creation Workflow has a locked May 12 update and no separate creation record. The exclusion flag already prevents an automatic date.
- Other Aliveline logs with a February formatting pass had no earlier recorded modification date to restore. Their dated log entries remain intact.
