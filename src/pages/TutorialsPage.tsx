import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, Terminal } from 'lucide-react';
import { POSTS, formatPublishDate, getPostUrl } from '../data/posts';
import { TutorialDifficulty } from '../types/content';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { EditorialImage } from '../components/EditorialImage';

type DifficultyFilter = 'All' | TutorialDifficulty;
const DIFFICULTIES: DifficultyFilter[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced'
];

export function TutorialsPage() {
  useDocumentTitle(
    'Technical Tutorials — Abdesattar Mazouzi',
    'Step-by-step embedded engineering tutorials covering Zephyr RTOS, FreeRTOS, STM32, ESP32, CAN Bus telemetry, and Edge AI.'
  );

  const [difficulty, setDifficulty] = useState<DifficultyFilter>('All');

  const tutorials = useMemo(() => {
    return POSTS.filter((p) => p.kind === 'tutorial')
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .filter((t) => difficulty === 'All' || t.difficulty === difficulty);
  }, [difficulty]);

  const difficultyIndicatorColor = (level?: TutorialDifficulty) => {
    switch (level) {
      case 'Beginner':
        return 'text-emerald-700 dark:text-emerald-400';
      case 'Intermediate':
        return 'text-blue-700 dark:text-blue-400';
      case 'Advanced':
        return 'text-amber-700 dark:text-amber-400';
      default:
        return 'text-slate-600 dark:text-slate-400';
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <header className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 dark:border-slate-800 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
            <Terminal className="h-4 w-4" aria-hidden="true" />
            <span>Structured Learning Hub</span>
          </div>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50 sm:text-4xl text-balance">
            Hands-On Embedded Tutorials
          </h1>
          <p className="mt-3 font-editorial text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Guided build walkthroughs with real C/C++ firmware for Zephyr RTOS, FreeRTOS, STM32, ESP32, CAN Bus, and Edge AI estimators.
          </p>
        </div>

        {/* Difficulty Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter tutorials by difficulty"
          className="flex flex-wrap items-center gap-1 self-start rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/70 md:self-auto"
        >
          {DIFFICULTIES.map((level) => {
            const active = difficulty === level;
            return (
              <button
                key={level}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDifficulty(level)}
                className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#0F172A] shadow-xs dark:bg-[#1E293B] dark:text-slate-50'
                    : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </header>

      {/* Tutorials Grid */}
      {tutorials.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {tutorials.map((tutorial) => {
            const url = getPostUrl(tutorial);
            return (
              <article
                key={tutorial.slug}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
              >
                <Link
                  to={url}
                  className="block aspect-video w-full overflow-hidden border-b border-slate-100 dark:border-slate-800"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <EditorialImage
                    src={tutorial.coverImage}
                    alt={tutorial.title}
                    title={tutorial.title}
                    gradientClass={tutorial.coverGradient}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </Link>

                <div className="flex flex-1 flex-col p-7">
                  {/* Series Indicator & Difficulty (Zero-Pill Metadata) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium tabular-nums">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <span className={`font-semibold ${difficultyIndicatorColor(tutorial.difficulty)}`}>
                        {tutorial.difficulty} Level
                      </span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={tutorial.publishedAt}>
                        {formatPublishDate(tutorial.publishedAt)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span>{tutorial.readingTime}</span>
                    </div>

                    {tutorial.series && (
                      <div className="inline-flex items-center gap-1.5 font-mono-code text-xs text-slate-600 dark:text-slate-300">
                        <Layers className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        <span>
                          {tutorial.series.name} ({tutorial.series.part}/{tutorial.series.total})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Subtle Step Progress Track */}
                  {tutorial.series && (
                    <div className="mt-3 flex gap-1.5" aria-hidden="true">
                      {Array.from({ length: tutorial.series.total }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`h-1 flex-1 rounded-full ${
                            idx < tutorial.series!.part
                              ? 'bg-blue-600 dark:bg-blue-400'
                              : 'bg-slate-200 dark:bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <h2 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-[#0F172A] dark:text-slate-50 text-balance">
                    <Link
                      to={url}
                      className="transition-colors group-hover:text-blue-700 dark:group-hover:text-blue-400"
                    >
                      {tutorial.title}
                    </Link>
                  </h2>

                  <p className="mt-3 flex-1 font-editorial text-base leading-relaxed text-slate-600 dark:text-slate-300">
                    {tutorial.summary}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800/80">
                    <div className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                      Stack: {(tutorial.stack ?? tutorial.tags).join(' / ')}
                    </div>
                    <Link
                      to={url}
                      className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0F172A] transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400 whitespace-nowrap"
                    >
                      <span>Start Tutorial</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#111827]">
          <p className="text-base font-semibold text-[#0F172A] dark:text-slate-100">
            No tutorials published at the {difficulty} level yet
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Switch back to All to browse the complete step-by-step series.
          </p>
          <button
            type="button"
            onClick={() => setDifficulty('All')}
            className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 cursor-pointer"
          >
            Show all tutorials
          </button>
        </div>
      )}
    </div>
  );
}
