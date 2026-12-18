import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Search, X } from 'lucide-react';
import { POSTS } from '../data/posts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PostCard } from '../components/PostCard';

type SortOrder = 'desc' | 'asc';

export function BlogPage() {
  useDocumentTitle(
    'Blog & Articles — Abdesattar Mazouzi',
    'Technical essays and deep dives on Energy Management Systems, hybrid electric vehicles, dSPACE HIL simulation, and embedded RTOS engineering.'
  );

  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const filteredPosts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return [...POSTS]
      .filter((post) => {
        if (!normalized) return true;
        return (
          post.title.toLowerCase().includes(normalized) ||
          post.summary.toLowerCase().includes(normalized) ||
          post.tags.some((t) => t.toLowerCase().includes(normalized))
        );
      })
      .sort((a, b) =>
        sortOrder === 'desc'
          ? b.publishedAt.localeCompare(a.publishedAt)
          : a.publishedAt.localeCompare(b.publishedAt)
      );
  }, [query, sortOrder]);

  const hasSearch = query.trim() !== '';

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
          Archive &amp; Research Notes
        </p>
        <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50 sm:text-4xl text-balance">
          Blog &amp; Technical Articles
        </h1>
        <p className="mt-3 font-editorial text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          In-depth writing on hybrid vehicle Energy Management Systems, metaheuristic optimization, RTOS firmware, and Edge AI.
        </p>
      </header>

      {/* Search & Publishing Date Sort Controls */}
      <section aria-label="Search and sort articles" className="mt-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Real-Time Search Input */}
          <div className="relative w-full sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, summaries, tags..."
              aria-label="Search articles"
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white pr-9 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-[#111827] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Date Sort Segmented Control */}
          <div
            role="group"
            aria-label="Sort by publishing date"
            className="inline-flex w-fit items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/70"
          >
            <button
              type="button"
              aria-pressed={sortOrder === 'desc'}
              onClick={() => setSortOrder('desc')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                sortOrder === 'desc'
                  ? 'bg-white text-[#0F172A] shadow-xs dark:bg-[#1E293B] dark:text-slate-50'
                  : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Newest first</span>
            </button>
            <button
              type="button"
              aria-pressed={sortOrder === 'asc'}
              onClick={() => setSortOrder('asc')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                sortOrder === 'asc'
                  ? 'bg-white text-[#0F172A] shadow-xs dark:bg-[#1E293B] dark:text-slate-50'
                  : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Oldest first</span>
            </button>
          </div>
        </div>
      </section>

      {/* Results Count */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
        <span>
          Showing {filteredPosts.length} of {POSTS.length} publications · Sorted by date (
          {sortOrder === 'desc' ? 'newest first' : 'oldest first'})
        </span>
        {hasSearch && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="font-medium text-blue-700 underline underline-offset-4 hover:text-blue-800 dark:text-blue-400 cursor-pointer"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Articles Grid */}
      {filteredPosts.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-base font-semibold text-[#0F172A] dark:text-slate-100">
            No matching articles found
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Try clearing your search or trying a different keyword.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 cursor-pointer"
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
}
