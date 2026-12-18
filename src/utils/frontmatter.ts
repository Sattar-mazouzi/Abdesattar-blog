import {
  Post,
  PostCategory,
  PostKind,
  TutorialDifficulty,
  TutorialSeries
} from '../types/content';
import { sanitizeHref } from './security';

const VALID_CATEGORIES = new Set<PostCategory>([
  'Engineering',
  'Tutorials',
  'Deep Dives',
  'Opinion'
]);

const VALID_DIFFICULTIES = new Set<TutorialDifficulty>([
  'Beginner',
  'Intermediate',
  'Advanced'
]);

const DEFAULT_GRADIENTS: Record<PostKind, string> = {
  article: 'from-slate-900 via-slate-800 to-blue-950',
  tutorial: 'from-slate-800 via-zinc-900 to-neutral-950',
  news: 'from-blue-950 via-slate-900 to-zinc-900'
};

const DEFAULT_CATEGORIES: Record<PostKind, PostCategory> = {
  article: 'Engineering',
  tutorial: 'Tutorials',
  news: 'Opinion'
};

type RawFrontmatterValue =
  | string
  | boolean
  | number
  | string[]
  | Record<string, string | number | boolean>;

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1).replace(/\\(["'])/g, '$1');
  }
  return trimmed;
}

function stripInlineComment(raw: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const prev = i > 0 ? raw[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
    } else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(prev))) {
      return raw.slice(0, i).trim();
    }
  }
  return raw.trim();
}

function parseScalar(raw: string): string | boolean | number {
  const cleaned = stripInlineComment(raw);
  if (cleaned === '') return '';
  if (cleaned === 'true') return true;
  if (cleaned === 'false') return false;
  if (
    !(cleaned.startsWith('"') && cleaned.endsWith('"')) &&
    !(cleaned.startsWith("'") && cleaned.endsWith("'")) &&
    /^-?\d+(\.\d+)?$/.test(cleaned)
  ) {
    return Number(cleaned);
  }
  return stripQuotes(cleaned);
}

function parseInlineArray(raw: string): string[] {
  const inner = raw.slice(1, -1).trim();
  if (!inner) return [];
  const items: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    const prev = i > 0 ? inner[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
      current += ch;
    } else if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
      current += ch;
    } else if (ch === ',' && !inSingle && !inDouble) {
      const item = stripQuotes(current);
      if (item) items.push(item);
      current = '';
    } else {
      current += ch;
    }
  }

  const last = stripQuotes(current);
  if (last) items.push(last);
  return items;
}

/**
 * Zero-dependency, eval-free parser for YAML frontmatter subsets used in blog Markdown files.
 * Supports quoted/unquoted scalars, booleans, numbers, inline/block arrays, and 1-level objects.
 */
export function parseFrontmatter(rawMarkdown: string): {
  data: Record<string, RawFrontmatterValue>;
  content: string;
} {
  const normalized = rawMarkdown.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    return { data: {}, content: normalized.trim() };
  }

  const frontmatterBlock = match[1];
  const content = match[2].trim();
  const data: Record<string, RawFrontmatterValue> = {};
  const lines = frontmatterBlock.split('\n');

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      i++;
      continue;
    }

    const keyMatch = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!keyMatch) {
      i++;
      continue;
    }

    const key = keyMatch[1];
    const rawValue = stripInlineComment(keyMatch[2]);

    // Inline array: tags: [A, B]
    if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      data[key] = parseInlineArray(rawValue);
      i++;
      continue;
    }

    // Empty value: look ahead for indented block list or nested object
    if (rawValue === '') {
      const listItems: string[] = [];
      const nestedObj: Record<string, string | number | boolean> = {};
      let mode: 'none' | 'list' | 'object' = 'none';
      let j = i + 1;

      while (j < lines.length) {
        const nextLine = lines[j];
        const nextTrimmed = nextLine.trim();
        if (!nextTrimmed || nextTrimmed.startsWith('#')) {
          j++;
          continue;
        }
        // Stop when returning to top-level key (no leading indentation)
        if (!/^\s+/.test(nextLine)) {
          break;
        }

        const listMatch = nextTrimmed.match(/^-\s+(.+)$/);
        if (listMatch && (mode === 'none' || mode === 'list')) {
          mode = 'list';
          listItems.push(String(parseScalar(listMatch[1])));
          j++;
          continue;
        }

        const nestedMatch = nextTrimmed.match(/^([a-zA-Z0-9_-]+):\s*(.+)$/);
        if (nestedMatch && (mode === 'none' || mode === 'object')) {
          mode = 'object';
          nestedObj[nestedMatch[1]] = parseScalar(nestedMatch[2]);
          j++;
          continue;
        }

        j++;
      }

      if (mode === 'list') {
        data[key] = listItems.filter(Boolean);
      } else if (mode === 'object') {
        data[key] = nestedObj;
      } else {
        data[key] = '';
      }

      i = j;
      continue;
    }

    data[key] = parseScalar(rawValue);
    i++;
  }

  return { data, content };
}

function extractFilenameMeta(filePath: string): {
  filename: string;
  dateFromFile?: string;
  slugFromFile: string;
} {
  const parts = filePath.split('/');
  const filename = parts[parts.length - 1] ?? filePath;
  const base = filename.replace(/\.md$/i, '');
  const datePrefixMatch = base.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);

  if (datePrefixMatch) {
    return {
      filename,
      dateFromFile: datePrefixMatch[1],
      slugFromFile: datePrefixMatch[2]
    };
  }

  return {
    filename,
    slugFromFile: base
  };
}

function normalizeIsoDate(value: unknown, fallback?: string): string {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
  }
  if (fallback && /^\d{4}-\d{2}-\d{2}$/.test(fallback)) {
    return fallback;
  }
  return '1970-01-01';
}

function estimateReadingTime(markdown: string): string {
  const stripped = markdown
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\w\s]/g, ' '))
    .replace(/[#>*_`[\]()|-]/g, ' ');
  const words = stripped.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function parseSeries(value: RawFrontmatterValue | undefined): TutorialSeries | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined;
  }
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const part = Number(value.part);
  const total = Number(value.total);
  if (!name || !Number.isFinite(part) || !Number.isFinite(total) || total < 1) {
    return undefined;
  }
  return { name, part: Math.max(1, Math.round(part)), total: Math.round(total) };
}

function toStringArray(value: RawFrontmatterValue | undefined): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function sanitizeImageValue(
  rawCover: string | undefined,
  resolveAsset: (keyOrPath: string) => string | undefined
): string | undefined {
  if (!rawCover || !rawCover.trim()) return undefined;
  const trimmed = rawCover.trim();
  const resolved = resolveAsset(trimmed);
  if (resolved) return resolved;

  const safe = sanitizeHref(trimmed);
  if (safe === '#') return undefined;
  if (safe.startsWith('./') || safe.startsWith('/') || /^https?:\/\//i.test(safe)) {
    return safe;
  }
  return undefined;
}

export function buildPostFromMarkdown(
  filePath: string,
  rawMarkdown: string,
  kind: PostKind,
  resolveAsset: (keyOrPath: string) => string | undefined
): Post | null {
  const { filename, dateFromFile, slugFromFile } = extractFilenameMeta(filePath);

  // Ignore private/draft placeholder filenames starting with "_"
  if (filename.startsWith('_')) {
    return null;
  }

  const { data, content } = parseFrontmatter(rawMarkdown);

  // Skip explicit drafts
  if (data.draft === true) {
    return null;
  }

  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : slugFromFile.replace(/-/g, ' ');

  const slug =
    typeof data.slug === 'string' && data.slug.trim()
      ? data.slug
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '')
      : slugFromFile.toLowerCase().replace(/[^a-z0-9-]/g, '-');

  const summary =
    typeof data.summary === 'string' && data.summary.trim()
      ? data.summary.trim()
      : content.split('\n\n')[0]?.replace(/[#>*_`]/g, '').trim().slice(0, 180) ?? '';

  const rawCategory =
    typeof data.category === 'string' ? (data.category.trim() as PostCategory) : undefined;
  const category: PostCategory =
    rawCategory && VALID_CATEGORIES.has(rawCategory)
      ? rawCategory
      : DEFAULT_CATEGORIES[kind];

  const publishedAt = normalizeIsoDate(data.date ?? data.publishedAt, dateFromFile);

  const readingTime =
    typeof data.readingTime === 'string' && data.readingTime.trim()
      ? data.readingTime.trim()
      : estimateReadingTime(content);

  const coverImage = sanitizeImageValue(
    typeof data.coverImage === 'string' ? data.coverImage : undefined,
    resolveAsset
  );

  const coverCaption =
    typeof data.coverCaption === 'string' && data.coverCaption.trim()
      ? data.coverCaption.trim()
      : undefined;

  const coverGradient =
    typeof data.coverGradient === 'string' && data.coverGradient.trim()
      ? data.coverGradient.trim()
      : DEFAULT_GRADIENTS[kind];

  const rawDifficulty =
    typeof data.difficulty === 'string'
      ? (data.difficulty.trim() as TutorialDifficulty)
      : undefined;
  const difficulty =
    rawDifficulty && VALID_DIFFICULTIES.has(rawDifficulty) ? rawDifficulty : undefined;

  const stack = toStringArray(data.stack);
  const series = parseSeries(data.series);

  let externalUrl: string | undefined;
  if (typeof data.externalUrl === 'string' && data.externalUrl.trim()) {
    const safe = sanitizeHref(data.externalUrl);
    if (safe !== '#') {
      externalUrl = safe;
    }
  }

  const sourceName =
    typeof data.sourceName === 'string' && data.sourceName.trim()
      ? data.sourceName.trim()
      : undefined;

  return {
    slug,
    title,
    summary,
    kind,
    category,
    tags: toStringArray(data.tags),
    publishedAt,
    readingTime,
    featured: data.featured === true,
    coverImage,
    coverCaption,
    coverGradient,
    ...(difficulty ? { difficulty } : {}),
    ...(stack.length > 0 ? { stack } : {}),
    ...(series ? { series } : {}),
    ...(externalUrl ? { externalUrl } : {}),
    ...(sourceName ? { sourceName } : {}),
    content
  };
}
