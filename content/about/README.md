# About Section Guide

This folder manages the **About** page content and images:

```text
content/about/
  about.md          # Edit your headline, bio, role, contact details, interests, languages, and images
  images/           # Store your portrait and hero/workspace images here
    author-portrait.jpg
    hero-studio.jpg
```

## Updating Your Bio & Profile Details

1. Open `content/about/about.md`.
2. Edit any frontmatter field between the `---` lines (such as `name`, `role`, `location`, `aboutHeadline`, `tagline`, `heroSummary`, `interests`, `languages`, `email`, `phone`, `portraitImage`, or `heroImage`).
3. Edit the Markdown body below the second `---` to update your biography. You can use normal paragraphs, **bold**, *italic*, headings, lists, links, callout boxes, and inline images (`![Caption](./images/example.jpg)`).

## Replacing Your Photos

1. Drop your image file into `content/about/images/` (e.g., `my-photo.jpg`).
2. Update `portraitImage: "my-photo.jpg"` (for the About portrait and author avatar) or `heroImage: "my-banner.jpg"` (for the Home hero image) inside `content/about/about.md`.

## Structured Sections

Experience entries, education, peer-reviewed publications, certifications, technical skill groups, projects, and social links remain cleanly typed inside `src/data/profile.ts`.
