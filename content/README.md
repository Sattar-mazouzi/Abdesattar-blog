# Content Authoring Guide

Each piece of content lives in its own Markdown file inside a dedicated folder. You do not need to edit any React or TypeScript files to publish, edit, or reorder posts.

## Folder Structure

```text
content/
  articles/      # In-depth technical essays -> shown on Blog & Articles (#/blog)
  tutorials/     # Step-by-step guides       -> shown on Tutorials (#/tutorials) & Blog
  news/          # Papers, news & trends     -> shown on News & Trends (#/news) & Blog
  templates/     # Copy-ready starter files (never published)
```

## How to Add a New Post

1. Copy the matching template from `content/templates/` into:
   - `content/articles/` for an article
   - `content/tutorials/` for a tutorial
   - `content/news/` for a news item or publication announcement
2. Name the file using the date prefix convention (recommended so GitHub sorts files automatically too):
   `YYYY-MM-DD-your-short-slug.md` (e.g., `2026-12-20-stm32-can-fd-notes.md`).
3. Fill in the frontmatter block between the `---` lines at the top of the file.
4. Set `draft: false` (or delete the `draft` line) when ready to publish.
5. Commit and push to `main` — GitHub Actions automatically rebuilds and publishes the site.

## Automatic Ordering by Date

All posts across `articles/`, `tutorials/`, and `news/` are automatically sorted **newest first** using:
1. The `date` (or `publishedAt`) field in frontmatter (`YYYY-MM-DD`), or
2. A leading `YYYY-MM-DD-` prefix in the filename if `date` is omitted.

## Cover Images

You can set `coverImage` in three ways (all compatible with GitHub Pages and the site's Content Security Policy):
- **Built-in cover key:** `distributedSystems`, `edgeRendering`, `typescriptEngine`, or `wasmRuntime`.
- **Local bundled image:** Save your image in `src/assets/images/` (e.g., `my-cover.jpg`) and write `coverImage: my-cover.jpg`.
- **Public folder image:** Save your image in `public/images/` and write `coverImage: ./images/my-cover.jpg`.

Leave `coverImage` empty to display a clean typographic gradient card automatically.

## Drafts & Ignored Files

- Files with `draft: true` in frontmatter are excluded from the live site.
- Files whose name starts with `_` (e.g., `_notes.md`) and everything inside `content/templates/` are ignored.

## Supported Frontmatter Fields

| Field | Required | Notes |
| :--- | :--- | :--- |
| `title` | Yes | Headline shown on cards and reader page |
| `summary` | Yes | 1–2 sentence excerpt for cards and SEO description |
| `date` | Recommended | `YYYY-MM-DD` (also supports `publishedAt`; falls back to filename date) |
| `slug` | Optional | Defaults to filename without date prefix and `.md` |
| `category` | Optional | `Engineering`, `Tutorials`, `Deep Dives`, or `Opinion` |
| `tags` | Optional | YAML list (`- Tag`) or inline list (`[Tag A, Tag B]`) |
| `readingTime` | Optional | Auto-calculated from word count if omitted |
| `featured` | Optional | Set `true` to spotlight on the Home page |
| `coverImage` | Optional | Asset key, filename in `src/assets/images/`, or `./images/...` |
| `coverCaption` | Optional | Caption shown beneath the article cover image |
| `coverGradient` | Optional | Tailwind gradient classes used if no image is set |
| `difficulty` | Tutorials | `Beginner`, `Intermediate`, or `Advanced` |
| `stack` | Tutorials | Tech stack list (e.g., `[C, Zephyr RTOS, STM32]`) |
| `series` | Tutorials | Object with `name`, `part`, and `total` |
| `externalUrl` | News | External link (`https://`, `http://`, or `mailto:`) |
| `sourceName` | News | Journal, project, or source label |
| `draft` | Optional | `true` hides the post from the published site |
