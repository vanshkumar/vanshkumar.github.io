import { defineCollection, z } from 'astro:content';
import { readingRecordSchema } from './lib/reading-record.mjs';

const optionalText = z.string().optional().nullable();

const link = z.object({
  label: z.string(),
  href: z.string(),
  external: z.boolean().optional(),
  rel: z.string().optional()
});

const siteCopy = z.object({
  name: z.string(),
  brandSubtitle: z.string(),
  skipLinkLabel: z.string(),
  footerLabel: z.string(),
  footerLinks: z.array(link),
  subscription: z.object({
    src: z.string().url(),
    title: z.string()
  }),
  pdfReader: z.object({
    openLabel: z.string(),
    downloadLabel: z.string()
  }),
  content: z.object({
    backlinksTitle: z.string(),
    contentsLabel: z.string(),
    lastUpdatedTemplate: z.string(),
    replyEmail: z.string().email(),
    replyLabel: z.string(),
    sectionLinks: z.object({
      copyLabel: z.string(),
      copied: z.string(),
      fallback: z.string()
    })
  }),
  writing: z.object({
    postLabel: z.string(),
    noteLabel: z.string(),
    poemLabel: z.string(),
    logsTitle: z.string(),
    previousLabel: z.string(),
    nextLabel: z.string(),
    backToTemplate: z.string(),
    logNavigationLabel: z.string()
  }),
  comicReader: z.object({
    readerLabelTemplate: z.string(),
    coverAltTemplate: z.string(),
    pageAltTemplate: z.string(),
    openLabelTemplate: z.string(),
    previousLabel: z.string(),
    nextLabel: z.string(),
    coverLabel: z.string(),
    pageLabelTemplate: z.string(),
    pagesLabelTemplate: z.string(),
    statusTemplate: z.string()
  }),
  redirects: z.object({
    destinationConnector: z.string(),
    titles: z.object({
      guesses: z.string(),
      hunches: z.string(),
      projects: z.string(),
      questions: z.string()
    }),
    messages: z.object({
      pageMoved: z.string(),
      postMoved: z.string(),
      projectLogMoved: z.string(),
      writingMoved: z.string(),
      taggedPathMoved: z.string(),
      writingNowPost: z.string(),
      writingNowNote: z.string(),
      guessesNowNotes: z.string(),
      hunchesNowNotes: z.string(),
      projectsNowPosts: z.string(),
      questionsNowNotes: z.string()
    })
  }),
  rss: z.object({
    title: z.string(),
    description: z.string()
  })
});

const homeCopy = z.object({
  comic: z.object({
    src: z.string(),
    alt: z.string(),
    width: z.number().int().positive(),
    height: z.number().int().positive()
  }),
  selected: z.object({
    title: z.string(),
    slugs: z.array(z.string()).refine(
      (slugs) => new Set(slugs).size === slugs.length,
      'Selected post slugs must be unique'
    )
  })
});

const shelfCopy = z.object({
  bylineTemplate: z.string(),
  reviewLinkLabel: z.string(),
  coverAltTemplate: z.string(),
  readingLog: z.object({
    unknownDateLabel: z.string(),
    notesLinkLabel: z.string(),
    entryCountSingularTemplate: z.string(),
    entryCountPluralTemplate: z.string(),
    updatedLabel: z.string()
  })
});

const terrainCopy = z.object({
  postsTitle: z.string(),
  noPostsMessage: z.string(),
  notesTitle: z.string(),
  noNotesMessage: z.string(),
  updatedTemplate: z.string()
});

const wordGardenCopy = z.object({
  sectionLabel: z.string(),
  rangeDescriptionTemplate: z.string(),
  calendarLabel: z.string(),
  legendLabel: z.string(),
  quietLabel: z.string(),
  flourishingLabel: z.string(),
  touchedSingularTemplate: z.string(),
  touchedPluralTemplate: z.string(),
  cellLabelTemplate: z.string(),
  weekdayLabels: z.array(z.string()).length(7)
});

const terrain = defineCollection({
  type: 'content',
  schema: z.object({
    title: optionalText,
    description: optionalText,
    date: z.coerce.date().optional(),
    lastmod: z.coerce.date().optional(),
    type: z.enum(['post', 'note']),
    tags: z.array(z.string()).optional(),
    draft: z.boolean().optional(),
    coverImage: z.string().optional(),
    aliases: z.array(z.string()).optional(),
    comic: z
      .object({
        assetDir: z.string(),
        pageCount: z.number().int().positive(),
        width: z.number().int().positive(),
        height: z.number().int().positive()
      })
      .optional()
  })
});

const logs = defineCollection({
  type: 'content',
  schema: z.object({
    date: z.coerce.date(),
    lastmod: z.coerce.date().optional(),
    parent: z.string(),
    day: z.string().optional(),
    title: z.string().optional(),
    aliases: z.array(z.string()).optional()
  })
});

const shelfBook = z.object({
  title: optionalText,
  author: z.string(),
  description: optionalText,
  date: z.coerce.date().optional(),
  lastmod: z.coerce.date().optional(),
  coverImage: z.string().startsWith('/assets/').optional(),
  aliases: z.array(z.string()).optional(),
  rating: z.never().optional()
});

const shelf = defineCollection({
  type: 'content',
  schema: shelfBook.extend({
    status: z.enum(['reading', 'recommended'])
  })
});

const readingLog = defineCollection({
  type: 'content',
  schema: readingRecordSchema
});

const poems = defineCollection({
  type: 'content',
  schema: z.object({
    title: optionalText,
    description: optionalText,
    date: z.coerce.date().optional(),
    lastmod: z.coerce.date().optional(),
    aliases: z.array(z.string()).optional()
  })
});

const pages = defineCollection({
  type: 'content',
  schema: z.object({
    title: optionalText,
    description: optionalText,
    date: z.coerce.date().optional(),
    lastmod: z.coerce.date().optional(),
    aliases: z.array(z.string()).optional(),
    heroTitle: z.string().optional(),
    heroAccent: z.string().optional(),
    site: siteCopy.optional(),
    home: homeCopy.optional(),
    shelf: shelfCopy.optional(),
    terrain: terrainCopy.optional(),
    wordGarden: wordGardenCopy.optional(),
    wrapped: z.object({
      awards: z.record(z.string()),
      remixes: z.array(z.object({ pair: z.tuple([z.string(), z.string()]), title: z.string(), pitch: z.string() })).min(1)
    }).catchall(z.string()).optional(),
    readingStats: z.record(z.string()).optional()
  })
});

export const collections = {
  terrain,
  logs,
  shelf,
  'reading-log': readingLog,
  poems,
  pages
};
