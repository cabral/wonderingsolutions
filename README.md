# wonderingsolutions.com

Felipe Cabral's site. Astro, static output, no client-side JavaScript. All motion is CSS (the trail climbing the contour map on the home page, the flag landing on /serenata, the clock filling a segment on /agent-day, sections easing in as they scroll into view where the browser supports scroll-driven animations), and all of it is skipped under `prefers-reduced-motion`.

## Run it

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # type-checks, then writes the site to dist/
npm run preview   # serves dist/
```

Node 22 or newer.

## Where things are

| Path | What |
| --- | --- |
| `src/config.ts` | Email, LinkedIn, the Serenata repo link, the "Notify me" form endpoint, nav |
| `src/styles/tokens.css` | Design tokens from the Wondering Solutions design system, Day and Night themes |
| `src/styles/global.css` | Fonts (self-hosted via Fontsource), base type, eyebrows, chips, links, focus, buttons, the `.reveal` scroll animation |
| `src/layouts/Base.astro` | Head, sticky header, the terrain backdrop (`terrain={false}` turns it off), footer |
| `src/components/Mark.astro` | The switchback W with the cloudberry dot |
| `src/components/TrailMap.astro` | The contour map with the switchback trail on the home page |
| `src/lib/terrain.ts` | Builds the contour rings for the map and for `/terrain.svg` |
| `src/pages/terrain.svg.ts` | The contour field behind page heads and in the footer, used as a CSS mask so it follows the theme |
| `src/components/SampleRecord.astro` | The flagged procurement record on /serenata |
| `src/components/CirclePlan.astro` | The circle plan drawing and the three principles on /estaleiro |
| `src/components/Notify.astro` | Email capture |
| `src/components/Clock.astro` | The segmented incident clock on /agent-day |
| `src/pages/agent-day.astro` | Agent Day offer page. Unlisted: linked from nowhere, not in the nav |
| `src/content/notes/` | Notes as Markdown files |
| `src/pages/notes/[...id].astro` | The note page: contents list, and the styles for tables, code, checklists and sequence figures |
| `astro.config.mjs` | Site URL, the sitemap, and the Markdown settings for notes |
| `src/schema.ts` | schema.org structured data (Person, WebSite) that pages pass to `Base` as `schema` |
| `public/robots.txt` | Search engine crawler rules, published at `/robots.txt`. Points at the sitemap |

## Writing a note

Add `src/content/notes/some-slug.md`:

```md
---
title: First week of ingestion
date: 2026-10-01
summary: One sentence for the list page and under the title.
draft: false
toc: false
---

Text here.
```

It shows up at `/notes/some-slug/`, on the Notes index and in `/sitemap-index.xml`, with `og:type` article and BlogPosting structured data. Set `toc: true` on long notes to list their sections under the summary. To give a note its own share card, put a 1200x630 PNG in `public/og/` and add `image: /og/some-slug.png` with an `imageAlt`; `public/og/agentic-development-dojo.png` shows the layout, which keeps the frame of the default `og.png`.

Tables can be as wide as the content needs. On phones each row becomes a record with the column names as labels; a small plugin in `astro.config.mjs` copies the headers onto the cells. Code blocks render plain in the site's colours, and quotes stay straight, as on the other pages. For a timed sequence of steps, use a `<figure class="sequence">` the way the dojo note does.

## Search

`@astrojs/sitemap` writes `/sitemap-index.xml` on every build. Pages rendered with `noindex` (only /agent-day today) are listed in `noindexPaths` in `astro.config.mjs` so they stay out of it; keep that list in step if you add another.

## Before launch

- `src/config.ts`: confirm the LinkedIn URL.
- `notifyAction` in `src/config.ts` points to the Formspree form "Wondering Solutions notify". Submissions arrive at captain@wonderingsolutions.com with a `tag` field (`serenata` or `estaleiro`). Add the live domain to the form's allowed domains in Formspree if you restrict them.
- `src/config.ts`: set `bookingUrl` (Cal.com or similar). Until then the /agent-day booking buttons open an email.
- `src/pages/agent-day.astro`: invoicing entity and public dates for open seats are still TODO.
- `src/components/SampleRecord.astro`: replace the illustrative values with a real TED notice and drop the "Illustrative" caption.
- `src/pages/serenata.astro`: keep the milestone table in step with the Serenata README.

## Deploying

`.github/workflows/deploy.yml` builds the site and publishes `dist/` to GitHub Pages on every push to `main` (or by hand from the Actions tab). In the repo's Settings > Pages, "Source" has to be "GitHub Actions". If it's left on "Deploy from a branch", GitHub runs Jekyll over the Astro sources and the build fails.

The custom domain lives in `public/CNAME`, which Astro copies into `dist/`.
