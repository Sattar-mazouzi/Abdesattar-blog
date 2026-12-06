import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Newspaper } from 'lucide-react';
import { POSTS, formatPublishDate, getPostUrl } from '../data/posts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { sanitizeHref } from '../utils/security';

export function NewsPage() {
  useDocumentTitle(
    'News & Trends — Abdesattar Mazouzi',
    'Research announcements, journal publications, and field notes on Zephyr RTOS, Edge AI, and sustainable powertrain control.'
  );

  const newsItems = [...POSTS]
    .filter((p) => p.kind === 'news')
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const recentEngineeringReads = [...POSTS]
    .filter((p) => p.kind !== 'news')
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <header className="max-w-2xl border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
          <Newspaper className="h-4 w-4" aria-hidden="true" />
          <span>Dispatches &amp; Research Updates</span>
        </div>
        <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50 sm:text-4xl text-balance">
          News &amp; Industry Trends
        </h1>
        <p className="mt-3 font-editorial text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          Publication highlights, embedded RTOS releases, and practical notes across energy optimization, IoT, and Edge AI.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Timeline Feed */}
        <div className="lg:col-span-8">
          <ol className="space-y-8">
            {newsItems.map((item, idx) => {
              const url = getPostUrl(item);
              return (
                <li
                  key={item.slug}
                  className="rounded-2xl border border-slate-200 bg-white p-7 transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code font-semibold text-blue-700 dark:text-blue-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={item.publishedAt}>
                        {formatPublishDate(item.publishedAt)}
                      </time>
                      {item.sourceName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.sourceName}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{item.readingTime}</span>
                    </div>

                    <span className="font-mono-code text-xs text-slate-400 dark:text-slate-500">
                      {item.category}
                    </span>
                  </div>

                  <h2 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-[#0F172A] dark:text-slate-50 text-balance">
                    <Link
                      to={url}
                      className="transition-colors hover:text-blue-700 dark:hover:text-blue-400"
                    >
                      {item.title}
                    </Link>
                  </h2>

                  <p className="mt-3 font-editorial text-base leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.summary}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                    <div className="flex flex-wrap items-center gap-4">
                      <Link
                        to={url}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] transition-colors hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        <span>Read full note</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      {item.externalUrl && (
                        <a
                          href={sanitizeHref(item.externalUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
                        >
                          <span>Primary specification</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                      {item.tags.join(' · ')}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Companion Long-Form Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Long-Form Reading
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Recent architectural essays and step-by-step guides from the archive.
            </p>
            <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
              {recentEngineeringReads.map((post) => (
                <li key={post.slug} className="py-4 first:pt-0 last:pb-0">
                  <div className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                    {post.category} · {post.readingTime}
                  </div>
                  <Link
                    to={getPostUrl(post)}
                    className="mt-1 block text-sm font-semibold leading-snug text-[#0F172A] transition-colors hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                  >
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
