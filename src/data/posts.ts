import { Post, PostKind } from '../types/content';
import { buildPostFromMarkdown } from '../utils/frontmatter';
import { resolveContentImage } from './contentImages';

// Automatically load every Markdown file from its dedicated content folder.
// Add a new .md file in content/articles/, content/tutorials/, or content/news/
// and it will be picked up and sorted by date automatically on build.
const articleFiles = import.meta.glob<string>('../../content/articles/*.md', {
  eager: true,
  query: '?raw',
  import: 'default'
});

const tutorialFiles = import.meta.glob<string>('../../content/tutorials/*.md', {
  eager: true,
  query: '?raw',
  import: 'default'
});

const newsFiles = import.meta.glob<string>('../../content/news/*.md', {
  eager: true,
  query: '?raw',
  import: 'default'
});

function loadCollection(files: Record<string, string>, kind: PostKind): Post[] {
  const items: Post[] = [];
  for (const [filePath, rawMarkdown] of Object.entries(files)) {
    const post = buildPostFromMarkdown(filePath, rawMarkdown, kind, resolveContentImage);
    if (post) {
      items.push(post);
    }
  }
  return items;
}

export function sortPostsByDateDesc(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => {
    const dateDiff = b.publishedAt.localeCompare(a.publishedAt);
    if (dateDiff !== 0) return dateDiff;
    return a.title.localeCompare(b.title);
  });
}

export const POSTS: Post[] = sortPostsByDateDesc([
  ...loadCollection(articleFiles, 'article'),
  ...loadCollection(tutorialFiles, 'tutorial'),
  ...loadCollection(newsFiles, 'news')
]);

export function getPostBySlug(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export function getAdjacentPosts(slug: string): {
  prev: Post | null;
  next: Post | null;
} {
  const idx = POSTS.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx < POSTS.length - 1 ? POSTS[idx + 1] : null,
    next: idx > 0 ? POSTS[idx - 1] : null
  };
}

export function formatPublishDate(isoDate: string): string {
  const date = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function getPostUrl(post: Post): string {
  if (post.kind === 'tutorial') {
    return `/tutorials/${post.slug}`;
  }
  if (post.kind === 'article') {
    return `/blog/${post.slug}`;
  }
  return `/post/${post.slug}`;
}
