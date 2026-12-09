# Between Fragments

A search-first archive for writing and recommendations, built with Astro, Svelte, and plain files.

## Run locally

```bash
npm install
npm run dev
```

`npm run build` type-checks the project and writes the production site to `dist/`.

The production site is installable from compatible browsers over HTTPS or localhost. After the service worker finishes preparing the archive, published pages, local images, fonts, scripts, and styles are available offline. External links, images hosted elsewhere, and embedded media still require a connection. To try offline browsing locally, run `npm run build` and `npm run preview`.

## Add writing

Create a `.md` or `.mdx` file in `src/content/writings/`:

```yaml
---
title: A title
dek: A one-sentence description.
published: 2026-11-29
readingTime: 5 min read
tags: [Attention, Notes]
featured: false
pinned: false
accentColor: "#b6caff"
---
```

Use MDX when the story needs an interactive Svelte component. Import the component in the MDX file and use `client:visible` or `client:load` to enable interaction. For serial fiction, set the same `series` name on each entry and give each chapter a numeric `chapter` field. Set `cover` to a local image path on a chapter to use it on the series card and page.

A standalone article appears on the Writings feed. A series appears as one card, with its chapters on a separate, ordered index. Set `seriesSynopsis` on the first chapter to introduce the whole series. The first chapter’s `dek` is used if no synopsis is set. Set `seriesStatus: completed` in the first chapter to mark the series complete. Otherwise the series is shown as ongoing. The series page can reopen the last chapter visited in the same browser.

Set `pinned: true` to put a writing first in the archive. Set it on a series chapter to pin the whole series card, or inside the `story` block of an interactive story’s opening scene to pin that story.

## Add an interactive story

Create a folder such as `src/content/interactive/the-locked-study/` with a `start.md` file. The opening scene supplies the title, description, and publication date for the story’s single Writings and RSS entry. Scene IDs are lowercase filenames without the extension. Each scene gets its own URL under `/writings/interactive/the-locked-study/`.

```md
---
title: The Locked Study
story:
  dek: One night in a house full of locked doors.
  published: 2026-12-01
  tags: [Mystery]
  initial:
    hasStudyKey: false
choices:
  - label: Pocket the key
    to: hall
    set:
      hasStudyKey: true
  - label: Leave it on the table
    to: hall
    set:
      hasStudyKey: false
---

An old key lies on the table.
```

Create `hall.mdx` for the shared next scene. Use `when` to display a choice only if all the listed values match. A choice can also set multiple values. Values can be booleans or strings.

```mdx
---
title: At the study door
choices:
  - label: Unlock the study
    to: study
    when:
      hasStudyKey: true
  - label: Go downstairs
    to: downstairs
---

import StoryPassage from '../../../components/StoryPassage.astro';

You try the handle. The door is locked.

<StoryPassage when={{ hasStudyKey: true }}>

The key in your pocket feels suddenly heavier.

</StoryPassage>
```

Add `study.md` and `downstairs.md` with their scene titles and prose. Omit `choices` on an ending. Each choice target must exist in the same story folder. Use Markdown for ordinary scenes and MDX when you want conditional passages. Put a condition on the passage wrapper using the same values as choice conditions.

The browser saves one run per story on this device. Readers can resume from the opening, use browser Back to undo a choice, or select **Start over** to reset the run.

## Add a recommendation

Create a `.md` file in `src/content/recommendations/`. The supported kinds are `Book`, `Web Novel`, `Comic`, `Webcomic`, `Article`, `Substack`, `Reel`, `YouTube`, `Movie`, `Series`, `Music`, `Podcast`, `Game`, `Documentary`, `Website`, and `App`. The kind controls which category lists the entry. Substack posts appear under Articles. Website and App entries appear under Websites & Apps. Use `Movie` for anime films and `Series` for anime shows.

```yaml
---
title: Promises
creator: Floating Points, Pharoah Sanders & LSO
kind: Music
note: Why this is worth someone’s time.
cover: /images/recommendation.webp
coverAlt: Describe what the cover shows.
url: https://music.youtube.com/...
urlLabel: Listen on YouTube Music
added: 2026-11-29
mood: [late night, headphones]
favorite: true
pinned: false
accentColor: "#d6c5fa"
---
```

Write your full recommendation below the closing `---`. Use `note` for the short description on the card and detail page, and `url` for the original source. Set `urlLabel` to the text visitors see. It defaults to “Visit source.” To add more links or omit the primary source, use a `links` list with a `label` and `url` for each item. Links open in a new tab. Add an optional `cover` using a path to a file in `public/` or an HTTPS image URL. The cover appears on the recommendation card and detail page. Use `coverAlt` to describe an informative image. Share cards use the cover when provided, or a YouTube thumbnail from the source links or trailer when there is no cover. Store the cover in `public/` if its host blocks cross-origin access needed for PNG exports.

Set an optional `accentColor` to a quoted hex color, such as `"#f7b9ca"`, to set the accent throughout the reader page and its share card.

Set `pinned: true` to show a recommendation above the category grid and first in its category and in matching search results. When several entries are pinned, they appear newest first.

## GitHub + Netlify

The repository is ready for GitHub and includes a CI workflow. In Netlify, import the GitHub repository; `netlify.toml` supplies the build command and publish directory automatically. Canonical and RSS URLs use the primary site URL supplied by Netlify. Set `SITE_URL` only if you want to override it.

Recommended Netlify settings:

- Build command: `npm run build`
- Publish directory: `dist`
- Node: `22`
- Optional canonical URL override: `SITE_URL=https://your-domain.example`

Every pull request can receive a Netlify Deploy Preview when the repository is linked in Netlify.

## Customize

- Change the title, description, and author language in `src/layouts/BaseLayout.astro` and the page templates.
- Change the visual tokens at the top of `src/styles/global.css`.
- Replace the `site` fallback in `astro.config.mjs` after choosing a permanent domain.
