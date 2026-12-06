const ALLOWED_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

/**
 * Normalizes and validates URLs used in href attributes.
 * Blocks javascript:, data:, vbscript:, file:, control-character obfuscation,
 * and protocol-relative (//) external redirects.
 */
export function sanitizeHref(rawUrl: string | undefined | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return '#';
  }

  // Strip ASCII control characters and whitespace that browsers ignore when parsing schemes
  const trimmed = rawUrl.trim();
  const withoutControlChars = trimmed.replace(/[\u0000-\u0020\u007F]/g, '');

  if (!withoutControlChars) {
    return '#';
  }

  // Allow safe in-page hash anchors
  if (withoutControlChars.startsWith('#')) {
    return withoutControlChars;
  }

  // Allow safe same-origin relative paths, blocking protocol-relative //host
  if (
    (withoutControlChars.startsWith('/') || withoutControlChars.startsWith('./')) &&
    !withoutControlChars.startsWith('//')
  ) {
    return withoutControlChars;
  }

  try {
    const parsed = new URL(withoutControlChars);
    if (ALLOWED_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
      return parsed.toString();
    }
  } catch {
    return '#';
  }

  return '#';
}

export function isExternalHttpUrl(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
