import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Post } from '../types/content';
import { formatPublishDate, getPostUrl } from '../data/posts';
import { EditorialImage } from './EditorialImage';

interface PostCardProps {
  post: Post;
  showCover?: boolean;
}

export function PostCard({ post, showCover = true }: PostCardProps) {
  const url = getPostUrl(post);
  const ctaLabel =
    post.kind === 'tutorial'
      ? 'Start Tutorial'
      : post.kind === 'news'
      ? 'Read Dispatch'
      : 'Read Article';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700">
      {showCover && (
        <Link
          to={url}
          className="block aspect-video w-full overflow-hidden border-b border-slate-100 dark:border-slate-800/80"
          tabIndex={-1}
          aria-hidden="true"
        >
          <EditorialImage
            src={post.coverImage}
            alt={post.title}
            title={post.title}
            gradientClass={post.coverGradient}
            className="h-full w-full"
            imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        </Link>
      )}

      <div className="flex flex-1 flex-col p-6">
        {/* Zero-Pill Metadata Line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="text-blue-700 dark:text-blue-400">{post.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.publishedAt}>{formatPublishDate(post.publishedAt)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTime}</span>
          {post.difficulty && (
            <>
              <span aria-hidden="true">·</span>
              <span>{post.difficulty}</span>
            </>
          )}
        </div>

        <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight text-[#0F172A] dark:text-slate-50 text-balance">
          <Link
            to={url}
            className="transition-colors duration-150 group-hover:text-blue-700 dark:group-hover:text-blue-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {post.summary}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800/80">
          <span className="font-mono-code truncate text-xs text-slate-500 dark:text-slate-400">
            {post.tags.slice(0, 3).join(' · ')}
          </span>
          <Link
            to={url}
            className="ml-3 inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0F172A] transition-colors duration-150 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400 whitespace-nowrap"
          >
            <span>{ctaLabel}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
