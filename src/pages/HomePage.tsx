import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Code2, Newspaper } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { POSTS, formatPublishDate, getPostUrl } from '../data/posts';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { EditorialImage } from '../components/EditorialImage';
import { PostCard } from '../components/PostCard';
import { NewsletterBox } from '../components/NewsletterBox';
import { sanitizeHref } from '../utils/security';

export function HomePage() {
  useDocumentTitle(
    `${PROFILE.name} — Embedded Systems & Energy Optimization`,
    PROFILE.heroSummary
  );

  const featuredPost = POSTS.find((p) => p.featured) ?? POSTS[0];
  const recentArticlesAndTutorials = POSTS.filter(
    (p) => p.slug !== featuredPost.slug && p.kind !== 'news'
  ).slice(0, 3);
  const recentNews = POSTS.filter((p) => p.kind === 'news').slice(0, 2);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      {/* 1. Split Hero Section */}
      <section className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between py-2 lg:col-span-7">
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
              {PROFILE.role} · {PROFILE.location}
            </p>
            <h1 className="mt-4 text-[clamp(2.25rem,4vw,3.4rem)] font-bold leading-[1.1] tracking-tight text-[#0F172A] dark:text-slate-50 text-balance">
              {PROFILE.tagline}
            </h1>
            <p className="mt-5 max-w-xl font-editorial text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {PROFILE.heroSummary}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/blog"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap"
            >
              <span>Read Articles</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/about"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <span>About Me</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="h-72 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 lg:h-full lg:min-h-[340px]">
            <EditorialImage
              src={PROFILE.heroImage}
              alt={`${PROFILE.name} embedded engineering workstation`}
              title={PROFILE.name}
              className="h-full w-full"
            />
          </div>
        </div>
      </section>

      {/* 2. Featured / Pinned Post */}
      {featuredPost && (
        <section aria-labelledby="featured-heading" className="mt-16 md:mt-20">
          <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <h2
              id="featured-heading"
              className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400"
            >
              Featured Essay
            </h2>
            <Link
              to={getPostUrl(featuredPost)}
              className="text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap"
            >
              Open monograph →
            </Link>
          </div>

          <article className="group grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700 lg:grid-cols-12">
            <Link
              to={getPostUrl(featuredPost)}
              className="block aspect-video overflow-hidden border-b border-slate-100 dark:border-slate-800 lg:col-span-6 lg:aspect-auto lg:border-r lg:border-b-0"
              tabIndex={-1}
              aria-hidden="true"
            >
              <EditorialImage
                src={featuredPost.coverImage}
                alt={featuredPost.title}
                title={featuredPost.title}
                gradientClass={featuredPost.coverGradient}
                className="h-full w-full"
                imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
            </Link>

            <div className="flex flex-col justify-between p-7 lg:col-span-6 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="text-blue-700 dark:text-blue-400">
                    {featuredPost.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={featuredPost.publishedAt}>
                    {formatPublishDate(featuredPost.publishedAt)}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span>{featuredPost.readingTime}</span>
                </div>

                <h3 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-[#0F172A] dark:text-slate-50 lg:text-3xl text-balance">
                  <Link
                    to={getPostUrl(featuredPost)}
                    className="transition-colors group-hover:text-blue-700 dark:group-hover:text-blue-400"
                  >
                    {featuredPost.title}
                  </Link>
                </h3>

                <p className="mt-4 font-editorial text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {featuredPost.summary}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800/80">
                <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                  {featuredPost.tags.slice(0, 3).join(' · ')}
                </span>
                <Link
                  to={getPostUrl(featuredPost)}
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400 whitespace-nowrap"
                >
                  <span>Read Article</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* 3. Latest Across Categories */}
      <section aria-labelledby="latest-heading" className="mt-16 md:mt-20">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2
            id="latest-heading"
            className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50"
          >
            Latest Essays & Tutorials
          </h2>
          <div className="flex items-center gap-5 text-xs font-semibold">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Articles</span>
            </Link>
            <Link
              to="/tutorials"
              className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Tutorials</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {recentArticlesAndTutorials.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      {/* 4. News & Trends Strip */}
      <section aria-labelledby="dispatches-heading" className="mt-16 md:mt-20">
        <div className="mb-5 flex items-baseline justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <h2
              id="dispatches-heading"
              className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-slate-50"
            >
              Recent News & Industry Dispatches
            </h2>
          </div>
          <Link
            to="/news"
            className="text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap"
          >
            View timeline →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {recentNews.map((item) => (
            <article
              key={item.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
            >
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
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

                <h3 className="mt-2.5 text-lg font-bold leading-snug tracking-tight text-[#0F172A] dark:text-slate-50">
                  <Link
                    to={getPostUrl(item)}
                    className="transition-colors hover:text-blue-700 dark:hover:text-blue-400"
                  >
                    {item.title}
                  </Link>
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800/80">
                <Link
                  to={getPostUrl(item)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:text-blue-700 dark:text-slate-200 dark:hover:text-blue-400"
                >
                  <span>Read commentary</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                {item.externalUrl && (
                  <a
                    href={sanitizeHref(item.externalUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    <span>Source</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Newsletter Box */}
      <div className="mt-16 md:mt-20">
        <NewsletterBox />
      </div>
    </div>
  );
}
