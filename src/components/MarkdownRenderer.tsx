import { Fragment, ReactNode } from 'react';
import { AlertTriangle, Info, Lightbulb } from 'lucide-react';
import { MarkdownBlock } from '../utils/markdown';
import { isExternalHttpUrl, sanitizeHref } from '../utils/security';
import { resolveContentImage } from '../data/contentImages';
import { CodeBlock } from './CodeBlock';
import { EditorialImage } from './EditorialImage';

function renderInline(text: string): ReactNode[] {
  // Tokenize inline `code`, **bold**, *italic*, and [label](url) safely
  const nodes: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={key++}>{text.slice(lastIndex, match.index)}</Fragment>
      );
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key++}
          className="font-mono-code rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[0.84em] text-[#0F172A] dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-semibold text-[#0F172A] dark:text-slate-50">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const safeHref = sanitizeHref(linkMatch[2]);
        const isExternal = isExternalHttpUrl(safeHref);
        nodes.push(
          <a
            key={key++}
            href={safeHref}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="font-medium text-blue-700 underline decoration-blue-600/40 underline-offset-4 transition-colors hover:decoration-blue-600 dark:text-blue-400 dark:decoration-blue-400/40"
          >
            {linkMatch[1]}
          </a>
        );
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(<Fragment key={key++}>{text.slice(lastIndex)}</Fragment>);
  }

  return nodes;
}

interface MarkdownRendererProps {
  blocks: MarkdownBlock[];
}

export function MarkdownRenderer({ blocks }: MarkdownRendererProps) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading': {
            if (block.level === 1) {
              return (
                <h2
                  key={index}
                  id={block.id}
                  className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50 sm:text-3xl"
                >
                  {block.text}
                </h2>
              );
            }
            if (block.level === 2) {
              return (
                <h2
                  key={index}
                  id={block.id}
                  className="mt-12 mb-4 scroll-mt-24 border-b border-slate-200 pb-2.5 text-2xl font-bold tracking-tight text-[#0F172A] dark:border-slate-800 dark:text-slate-50"
                >
                  <a
                    href={`#${block.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document
                        .getElementById(block.id)
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="group inline-flex items-baseline gap-2"
                  >
                    <span>{block.text}</span>
                    <span className="font-mono-code text-base font-normal text-slate-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-slate-600">
                      #
                    </span>
                  </a>
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3
                  key={index}
                  id={block.id}
                  className="mt-8 mb-3 scroll-mt-24 text-xl font-semibold tracking-tight text-[#0F172A] dark:text-slate-100"
                >
                  {block.text}
                </h3>
              );
            }
            return (
              <h4
                key={index}
                id={block.id}
                className="mt-6 mb-2 scroll-mt-24 text-base font-semibold text-[#0F172A] dark:text-slate-100"
              >
                {block.text}
              </h4>
            );
          }

          case 'paragraph':
            return (
              <p
                key={index}
                className="font-editorial text-[17.5px] leading-[1.78] text-slate-700 dark:text-slate-300"
              >
                {renderInline(block.text)}
              </p>
            );

          case 'image': {
            const resolvedSrc = resolveContentImage(block.src);
            return (
              <figure key={index} className="my-8">
                <EditorialImage
                  src={resolvedSrc}
                  alt={block.alt || 'Article figure'}
                  title={block.alt || undefined}
                  fit="contain"
                  className={`w-full rounded-xl border border-slate-200 dark:border-slate-800 ${
                    resolvedSrc ? '' : 'aspect-video'
                  }`}
                />
                {block.alt && (
                  <figcaption className="mt-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
                    {block.alt}
                  </figcaption>
                )}
              </figure>
            );
          }

          case 'hr':
            return (
              <hr
                key={index}
                className="my-10 border-t border-slate-200 dark:border-slate-800"
              />
            );

          case 'code':
            return (
              <CodeBlock
                key={index}
                language={block.language}
                code={block.code}
              />
            );

          case 'blockquote':
            return (
              <blockquote
                key={index}
                className="my-8 border-y border-slate-200 py-6 font-editorial text-xl leading-relaxed italic text-[#0F172A] dark:border-slate-800 dark:text-slate-100"
              >
                {renderInline(block.text)}
              </blockquote>
            );

          case 'callout': {
            const config = {
              note: {
                label: 'Technical Note',
                icon: Info,
                wrapper:
                  'border-slate-200 bg-slate-50/90 dark:border-slate-800 dark:bg-slate-900/60',
                badge: 'text-blue-700 dark:text-blue-400'
              },
              tip: {
                label: 'Engineering Tip',
                icon: Lightbulb,
                wrapper:
                  'border-emerald-200/90 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20',
                badge: 'text-emerald-800 dark:text-emerald-400'
              },
              warning: {
                label: 'Production Warning',
                icon: AlertTriangle,
                wrapper:
                  'border-amber-200/90 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20',
                badge: 'text-amber-800 dark:text-amber-400'
              }
            }[block.variant];
            const Icon = config.icon;

            return (
              <aside
                key={index}
                className={`my-7 rounded-xl border p-5 ${config.wrapper}`}
              >
                <div className={`flex items-center gap-2 text-xs font-semibold tracking-wide uppercase ${config.badge}`}>
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{config.label}</span>
                </div>
                <p className="mt-2 font-editorial text-[16px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {renderInline(block.text)}
                </p>
              </aside>
            );
          }

          case 'list': {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
              <ListTag
                key={index}
                className={`my-5 space-y-2.5 pl-6 font-editorial text-[17px] leading-[1.7] text-slate-700 dark:text-slate-300 ${
                  block.ordered ? 'list-decimal' : 'list-disc'
                }`}
              >
                {block.items.map((item, idx) => (
                  <li key={idx} className="pl-1">
                    {renderInline(item)}
                  </li>
                ))}
              </ListTag>
            );
          }

          case 'table':
            return (
              <div
                key={index}
                className="my-8 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]"
              >
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/60">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className="px-4 py-3 font-semibold text-[#0F172A] dark:text-slate-100"
                        >
                          {renderInline(header)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-900/30"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="px-4 py-3 text-slate-600 tabular-nums dark:text-slate-300"
                          >
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
