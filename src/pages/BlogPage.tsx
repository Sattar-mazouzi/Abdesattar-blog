import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { POSTS } from '../data/posts';
import { PostCategory } from '../types/content';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PostCard } from '../components/PostCard';

type CategoryFilter = 'All' | PostCategory;

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Engineering',
  'Tutorials',
  'Deep Dives',
  'Opinion'
];

export function BlogPage() {
  useDocumentTitle(
    'Blog & Articles — Abdesattar Mazouzi',
    'Technical essays and deep dives on Energy Management Systems, hybrid electric vehicles, dSPACE HIL simulation, and embedded RTOS engineering.'
  );

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    POSTS.forEach((post) => post.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, []);

  const filteredPosts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return [...POSTS]
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .filter((post) => {
        if (selectedCategory !== 'All' && post.category !== selectedCategory) {
          return false;
        }
        if (selectedTag && !post.tags.includes(selectedTag)) {
          return false;
        }
        if (!normalized) return true;
        return (
          post.title.toLowerCase().includes(normalized) ||
          post.summary.toLowerCase().includes(normalized) ||
          post.tags.some((t) => t.toLowerCase().includes(normalized))
        );
      });
  }, [query, selectedCategory, selectedTag]);

  const hasActiveFilters =
    query.trim() !== '' || selectedCategory !== 'All' || selectedTag !== null;

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedTag(null);
  };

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

      {/* Search & Category Controls */}
      <section aria-label="Filter articles" className="mt-10 space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Category Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Filter by category"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/70"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F172A] shadow-xs dark:bg-[#1E293B] dark:text-slate-50'
                      : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Real-Time Search Input */}
          <div className="relative w-full md:w-80">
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
        </div>

        {/* Interactive Tag Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Topics:
          </span>
          {allTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(active ? null : tag)}
                className={`rounded-md px-2.5 py-1 font-mono-code text-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0F172A] text-white dark:bg-blue-600 dark:text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-[#0F172A] dark:bg-slate-800/70 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                {tag}
              </button>
            );
          })}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto text-xs font-medium text-blue-700 underline underline-offset-4 hover:text-blue-800 dark:text-blue-400 cursor-pointer"
            >
              Reset all
            </button>
          )}
        </div>
      </section>

      {/* Results Count */}
      <div className="mt-8 border-t border-slate-200 pt-5 text-xs text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
        Showing {filteredPosts.length} of {POSTS.length} publications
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
            Try clearing the active topic filter or searching for another keyword.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
