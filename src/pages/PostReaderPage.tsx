import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Link2,
  Linkedin,
  Share2
} from 'lucide-react';
import {
  formatPublishDate,
  getAdjacentPosts,
  getPostBySlug,
  getPostUrl
} from '../data/posts';
import { PROFILE } from '../data/profile';
import { parseMarkdown } from '../utils/markdown';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { EditorialImage } from '../components/EditorialImage';
import { sanitizeHref } from '../utils/security';

export function PostReaderPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPostBySlug(slug) : undefined;

  useDocumentTitle(
    post
      ? `${post.title} — ${PROFILE.name}`
      : `Post Not Found — ${PROFILE.name}`,
    post?.summary
  );

  const [progress, setProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');
  const [linkCopied, setLinkCopied] = useState(false);

  const { blocks, toc } = useMemo(() => {
    if (!post) return { blocks: [], toc: [] };
    return parseMarkdown(post.content);
  }, [post]);

  const adjacent = useMemo(() => {
    if (!post) return { prev: null, next: null };
    return getAdjacentPosts(post.slug);
  }, [post]);

  // Scroll to top when slug changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setActiveHeadingId('');
    setProgress(0);
  }, [slug]);

  // Reading progress bar + active ToC heading tracking
  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const scrollHeight = doc.scrollHeight - window.innerHeight;
      const ratio = scrollHeight > 0 ? Math.min(1, Math.max(0, scrollTop / scrollHeight)) : 0;
      setProgress(ratio);

      if (toc.length > 0) {
        let current = toc[0].id;
        for (const item of toc) {
          const el = document.getElementById(item.id);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= 140) {
              current = item.id;
            }
          }
        }
        setActiveHeadingId(current);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [toc]);

  const handleCopyShareLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setLinkCopied(false);
    }
  };

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="font-mono-code text-xs font-semibold text-blue-700 uppercase dark:text-blue-400">
          404 · Entry Not Found
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50">
          This article could not be located
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          The requested slug may have moved or does not exist in the publication index.
        </p>
        <Link
          to="/blog"
          className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return to Articles</span>
        </Link>
      </div>
    );
  }

  const backRoute =
    post.kind === 'tutorial'
      ? { to: '/tutorials', label: 'Back to Tutorials' }
      : post.kind === 'news'
      ? { to: '/news', label: 'Back to News & Trends' }
      : { to: '/blog', label: 'Back to Blog' };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    post.title
  )}&url=${encodeURIComponent(currentUrl)}`;
  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    currentUrl
  )}`;

  return (
    <>
      {/* Viewport Reading Progress Bar (Compositor scaleX transform) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[3px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-blue-600 transition-transform duration-75 ease-out dark:bg-blue-400"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <article className="mx-auto max-w-6xl px-6 py-10 md:py-14">
        {/* Back Breadcrumb */}
        <div>
          <Link
            to={backRoute.to}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backRoute.label}</span>
          </Link>
        </div>

        {/* Article Header */}
        <header className="mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              {post.category}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.publishedAt}>
              {formatPublishDate(post.publishedAt)}
            </time>
            <span aria-hidden="true">·</span>
            <span>{post.readingTime}</span>
            {post.difficulty && (
              <>
                <span aria-hidden="true">·</span>
                <span>{post.difficulty} Level</span>
              </>
            )}
            {post.series && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {post.series.name} (Part {post.series.part} of {post.series.total})
                </span>
              </>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-[1.14] tracking-tight text-[#0F172A] dark:text-slate-50 sm:text-4xl lg:text-[42px] text-balance">
            {post.title}
          </h1>

          <p className="mt-4 font-editorial text-xl leading-relaxed text-slate-600 dark:text-slate-300">
            {post.summary}
          </p>

          {/* Author Byline + Tags */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4 dark:border-slate-800">
            <Link to="/about" className="group flex items-center gap-3">
              <div className="h-10 w-10 overflow-hidden rounded-full border border-slate-200 dark:border-slate-700">
                <EditorialImage
                  src={PROFILE.portraitImage}
                  alt={PROFILE.name}
                  className="h-full w-full"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
                  {PROFILE.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {PROFILE.role}
                </p>
              </div>
            </Link>

            <div className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
              {post.tags.join(' · ')}
            </div>
          </div>
        </header>

        {/* Optional Cover Figure */}
        {post.coverImage && (
          <figure className="mt-8 max-w-4xl">
            <div className="aspect-video overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
              <EditorialImage
                src={post.coverImage}
                alt={post.title}
                title={post.title}
                gradientClass={post.coverGradient}
                className="h-full w-full"
              />
            </div>
            {post.coverCaption && (
              <figcaption className="mt-2.5 font-editorial text-xs italic text-slate-500 dark:text-slate-400">
                {post.coverCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Asymmetric Reading Canvas + Sticky ToC Sidebar */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="max-w-[68ch]">
              {post.externalUrl && (
                <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#111827]">
                  <span className="text-slate-600 dark:text-slate-400">
                    Reference source: <strong className="font-semibold text-[#0F172A] dark:text-slate-200">{post.sourceName ?? 'External specification'}</strong>
                  </span>
                  <a
                    href={sanitizeHref(post.externalUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline dark:text-blue-400"
                  >
                    <span>Open reference</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              <MarkdownRenderer blocks={blocks} />

              {/* Share Section */}
              <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-8 dark:border-slate-800">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                  <Share2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>Share this {post.kind}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-slate-700 cursor-pointer"
                  >
                    {linkCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>

                  <a
                    href={xShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-slate-700"
                  >
                    <span>Share on X</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  </a>

                  <a
                    href={linkedInShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-slate-700"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                </div>
              </div>

              {/* Next / Previous Navigation */}
              <nav
                aria-label="Adjacent articles"
                className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-200 pt-8 dark:border-slate-800 sm:grid-cols-2"
              >
                {adjacent.prev ? (
                  <Link
                    to={getPostUrl(adjacent.prev)}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Previous</span>
                    </span>
                    <span className="mt-2 text-sm font-semibold leading-snug text-[#0F172A] transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
                      {adjacent.prev.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}

                {adjacent.next ? (
                  <Link
                    to={getPostUrl(adjacent.next)}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-right transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
                  >
                    <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span>Next</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="mt-2 text-sm font-semibold leading-snug text-[#0F172A] transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400">
                      {adjacent.next.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}
              </nav>
            </div>
          </div>

          {/* Desktop Table of Contents Sidebar */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
              <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Table of Contents
              </h2>
              {toc.length > 0 ? (
                <nav aria-label="Table of contents" className="mt-4">
                  <ul className="space-y-2.5 text-sm">
                    {toc.map((heading) => {
                      const isActive = activeHeadingId === heading.id;
                      return (
                        <li
                          key={heading.id}
                          className={heading.level === 3 ? 'pl-3.5' : ''}
                        >
                          <a
                            href={`#${heading.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              document
                                .getElementById(heading.id)
                                ?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className={`block leading-snug transition-colors duration-150 ${
                              isActive
                                ? 'font-semibold text-blue-700 dark:text-blue-400'
                                : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100'
                            }`}
                          >
                            {heading.text}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              ) : (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  Short-form dispatch.
                </p>
              )}

              <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
                Reading progress: {Math.round(progress * 100)}%
              </div>
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
