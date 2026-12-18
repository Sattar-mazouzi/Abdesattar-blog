export type CalloutVariant = 'note' | 'tip' | 'warning';

export type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3 | 4; text: string; id: string }
  | { type: 'paragraph'; text: string }
  | { type: 'image'; alt: string; src: string }
  | { type: 'hr' }
  | { type: 'code'; language: string; code: string }
  | { type: 'blockquote'; text: string }
  | { type: 'callout'; variant: CalloutVariant; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | {
      type: 'table';
      headers: string[];
      alignments: Array<'left' | 'center' | 'right'>;
      rows: string[][];
    };

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export function slugifyHeading(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[`*_~]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function parseMarkdown(markdown: string): {
  blocks: MarkdownBlock[];
  toc: TocItem[];
} {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  const toc: TocItem[] = [];
  const seenIds = new Map<string, number>();

  const uniqueId = (base: string): string => {
    const count = seenIds.get(base) ?? 0;
    seenIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === '') {
      i++;
      continue;
    }

    // 1. Fenced code block
    const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)$/);
    if (fenceMatch) {
      const language = fenceMatch[1] || 'text';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        i++; // consume closing ```
      }
      blocks.push({
        type: 'code',
        language,
        code: codeLines.join('\n')
      });
      continue;
    }

    // 2. Horizontal rule (--- or ***)
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // 3. Standalone Markdown Image (![alt](src))
    const imageMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/);
    if (imageMatch) {
      blocks.push({
        type: 'image',
        alt: imageMatch[1].trim(),
        src: imageMatch[2].trim()
      });
      i++;
      continue;
    }

    // 4. ATX Heading (# to ####)
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4;
      const text = headingMatch[2].trim();
      const id = uniqueId(slugifyHeading(text));
      blocks.push({ type: 'heading', level, text, id });
      if (level === 2 || level === 3) {
        toc.push({ id, text, level });
      }
      i++;
      continue;
    }

    // 5. Blockquote or Callout (> [!NOTE|TIP|WARNING])
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const firstLine = quoteLines[0] ?? '';
      const calloutMatch = firstLine.match(/^\[!(NOTE|TIP|WARNING)\]\s*(.*)$/i);
      if (calloutMatch) {
        const variant = calloutMatch[1].toLowerCase() as CalloutVariant;
        const remainder = [calloutMatch[2], ...quoteLines.slice(1)]
          .filter(Boolean)
          .join(' ')
          .trim();
        blocks.push({ type: 'callout', variant, text: remainder });
      } else {
        blocks.push({
          type: 'blockquote',
          text: quoteLines.join(' ').trim()
        });
      }
      continue;
    }

    // 6. Markdown Table (header + separator row)
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|\s*[:|-]+/.test(lines[i + 1].trim())
    ) {
      const parseRow = (rowLine: string): string[] =>
        rowLine
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());

      const headers = parseRow(line);
      const separatorCells = parseRow(lines[i + 1]);
      const alignments = separatorCells.map((cell) => {
        if (cell.startsWith(':') && cell.endsWith(':')) return 'center';
        if (cell.endsWith(':')) return 'right';
        return 'left';
      });

      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }

      blocks.push({ type: 'table', headers, alignments, rows });
      continue;
    }

    // 7. Unordered or Ordered List
    const isUnordered = /^[-*]\s+/.test(trimmed);
    const isOrdered = /^\d+\.\s+/.test(trimmed);
    if (isUnordered || isOrdered) {
      const ordered = isOrdered;
      const items: string[] = [];
      const matcher = ordered ? /^\d+\.\s+(.*)$/ : /^[-*]\s+(.*)$/;
      while (i < lines.length) {
        const currentTrimmed = lines[i].trim();
        const match = currentTrimmed.match(matcher);
        if (!match) break;
        items.push(match[1].trim());
        i++;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    // 8. Paragraph accumulation
    const paraLines: string[] = [];
    while (i < lines.length) {
      const current = lines[i];
      const currentTrimmed = current.trim();
      if (
        currentTrimmed === '' ||
        currentTrimmed.startsWith('```') ||
        currentTrimmed.startsWith('>') ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(currentTrimmed) ||
        /^!\[[^\]]*\]\([^)\s]+(?:\s+"[^"]*")?\)$/.test(currentTrimmed) ||
        /^#{1,4}\s+/.test(current) ||
        /^[-*]\s+/.test(currentTrimmed) ||
        /^\d+\.\s+/.test(currentTrimmed) ||
        (currentTrimmed.startsWith('|') &&
          i + 1 < lines.length &&
          /^\|\s*[:|-]+/.test(lines[i + 1].trim()))
      ) {
        break;
      }
      paraLines.push(currentTrimmed);
      i++;
    }

    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return { blocks, toc };
}
