import { EDITORIAL_ASSETS } from './assets';
import { sanitizeHref } from '../utils/security';

// Auto-discover images from dedicated content folders (preferred) and legacy src/assets/images/
const contentImageModules = import.meta.glob<string>(
  '../../content/images/*.{jpg,jpeg,png,webp,avif,svg}',
  { eager: true, import: 'default' }
);

const aboutImageModules = import.meta.glob<string>(
  '../../content/about/images/*.{jpg,jpeg,png,webp,avif,svg}',
  { eager: true, import: 'default' }
);

const legacyImageModules = import.meta.glob<string>(
  '../assets/images/*.{jpg,jpeg,png,webp,avif,svg}',
  { eager: true, import: 'default' }
);

function buildFilenameMap(modules: Record<string, string>): Map<string, string> {
  const map = new Map<string, string>();
  for (const [assetPath, resolvedUrl] of Object.entries(modules)) {
    const filename = assetPath.split('/').pop();
    if (filename) {
      map.set(filename, resolvedUrl);
    }
  }
  return map;
}

const contentImagesByName = buildFilenameMap(contentImageModules);
const aboutImagesByName = buildFilenameMap(aboutImageModules);
const legacyImagesByName = buildFilenameMap(legacyImageModules);

/**
 * Resolves a cover or inline image reference from Markdown content.
 * Lookup order:
 * 1. Built-in EDITORIAL_ASSETS keys (e.g. "distributedSystems")
 * 2. Files inside content/images/ (preferred for blogs, tutorials, news)
 * 3. Files inside src/assets/images/ (legacy fallback)
 * 4. Files inside content/about/images/
 * 5. Safe relative (./ or /) or HTTP(S) URLs via sanitizeHref
 */
export function resolveContentImage(keyOrPath: string | undefined): string | undefined {
  if (!keyOrPath || !keyOrPath.trim()) return undefined;
  const trimmed = keyOrPath.trim();

  if (Object.prototype.hasOwnProperty.call(EDITORIAL_ASSETS, trimmed)) {
    return EDITORIAL_ASSETS[trimmed as keyof typeof EDITORIAL_ASSETS];
  }

  const filename = trimmed.split('/').pop();
  if (filename) {
    if (trimmed.includes('about/images/') && aboutImagesByName.has(filename)) {
      return aboutImagesByName.get(filename);
    }
    if (contentImagesByName.has(filename)) {
      return contentImagesByName.get(filename);
    }
    if (legacyImagesByName.has(filename)) {
      return legacyImagesByName.get(filename);
    }
    if (aboutImagesByName.has(filename)) {
      return aboutImagesByName.get(filename);
    }
  }

  const safe = sanitizeHref(trimmed);
  if (safe === '#') return undefined;
  if (safe.startsWith('./') || safe.startsWith('/') || /^https?:\/\//i.test(safe)) {
    return safe;
  }
  return undefined;
}

/**
 * Resolves an About/Profile image reference prioritizing content/about/images/.
 */
export function resolveAboutImage(
  keyOrPath: string | undefined,
  fallback: string
): string {
  if (!keyOrPath || !keyOrPath.trim()) return fallback;
  const trimmed = keyOrPath.trim();

  if (Object.prototype.hasOwnProperty.call(EDITORIAL_ASSETS, trimmed)) {
    return EDITORIAL_ASSETS[trimmed as keyof typeof EDITORIAL_ASSETS];
  }

  const filename = trimmed.split('/').pop();
  if (filename) {
    if (aboutImagesByName.has(filename)) {
      return aboutImagesByName.get(filename)!;
    }
    if (contentImagesByName.has(filename)) {
      return contentImagesByName.get(filename)!;
    }
    if (legacyImagesByName.has(filename)) {
      return legacyImagesByName.get(filename)!;
    }
  }

  const safe = sanitizeHref(trimmed);
  if (safe !== '#' && (safe.startsWith('./') || safe.startsWith('/') || /^https?:\/\//i.test(safe))) {
    return safe;
  }

  return fallback;
}
