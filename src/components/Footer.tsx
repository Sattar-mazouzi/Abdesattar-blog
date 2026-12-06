import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { isExternalHttpUrl, sanitizeHref } from '../utils/security';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-200 bg-white/60 dark:border-slate-800/90 dark:bg-[#0B0F19]">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              to="/"
              className="text-base font-bold tracking-tight text-[#0F172A] dark:text-slate-50"
            >
              {PROFILE.publicationName}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {PROFILE.tagline} {PROFILE.role}.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Publication
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-slate-600 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  className="text-slate-600 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Blog &amp; Articles
                </Link>
              </li>
              <li>
                <Link
                  to="/tutorials"
                  className="text-slate-600 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  Tutorials
                </Link>
              </li>
              <li>
                <Link
                  to="/news"
                  className="text-slate-600 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  News &amp; Trends
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-slate-600 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
                >
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Connect
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {PROFILE.socials.map((item) => {
                const safeHref = sanitizeHref(item.href);
                const isExternal = isExternalHttpUrl(safeHref);
                return (
                  <li key={item.label}>
                    <a
                      href={safeHref}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-100"
                    >
                      <span>{item.label}</span>
                      <span className="text-slate-400 dark:text-slate-600">·</span>
                      <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                        {item.handle}
                      </span>
                      {isExternal && (
                        <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {PROFILE.name}. All essays and code examples published for reference.</p>
          <p>Static build · GitHub Pages compatible</p>
        </div>
      </div>
    </footer>
  );
}
