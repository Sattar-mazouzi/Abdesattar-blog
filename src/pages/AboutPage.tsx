import { useMemo } from 'react';
import { ArrowUpRight, BookOpen, Download, Mail, Phone } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { EditorialImage } from '../components/EditorialImage';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { parseMarkdown } from '../utils/markdown';
import { isExternalHttpUrl, sanitizeHref } from '../utils/security';

export function AboutPage() {
  useDocumentTitle(
    `About — ${PROFILE.name}`,
    `${PROFILE.name} — ${PROFILE.role}. PhD in Embedded Electronics specializing in HEV energy optimization, RTOS firmware, and Edge AI.`
  );

  const aboutBlocks = useMemo(
    () => parseMarkdown(PROFILE.aboutMarkdown).blocks,
    []
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      {/* Bio Split Header */}
      <section className="grid grid-cols-1 items-start gap-10 border-b border-slate-200 pb-14 dark:border-slate-800 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            <EditorialImage
              src={PROFILE.portraitImage}
              alt={`${PROFILE.name} portrait`}
              title={PROFILE.name}
              className="h-full w-full"
            />
          </div>

          {/* Direct Contact, Socials & CV Download */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Contact & Links
            </h2>
            <ul className="mt-3.5 space-y-2.5 text-sm">
              {PROFILE.socials.map((item) => {
                const safeHref = sanitizeHref(item.href);
                const isExternal = isExternalHttpUrl(safeHref);
                return (
                  <li key={item.label}>
                    <a
                      href={safeHref}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="flex items-center justify-between gap-2 rounded-lg py-1 text-slate-700 transition-colors hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
                    >
                      <span className="font-medium shrink-0">{item.label}</span>
                      <span className="inline-flex min-w-0 items-center gap-1 font-mono-code text-xs text-slate-500 dark:text-slate-400">
                        <span className="truncate">{item.handle}</span>
                        {!isExternal ? (
                          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
              <li>
                <a
                  href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                  className="flex items-center justify-between gap-2 rounded-lg py-1 text-slate-700 transition-colors hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
                >
                  <span className="font-medium shrink-0">Phone</span>
                  <span className="inline-flex items-center gap-1 font-mono-code text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    <span>{PROFILE.phone}</span>
                    <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </span>
                </a>
              </li>
            </ul>

            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <a
                href={sanitizeHref(PROFILE.cvPath)}
                download="Abdesattar_Mazouzi_CV.pdf"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Curriculum Vitae (PDF)</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
            {PROFILE.role} · {PROFILE.location}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50 sm:text-4xl text-balance">
            {PROFILE.aboutHeadline}
          </h1>

          <div className="mt-6">
            <MarkdownRenderer blocks={aboutBlocks} />
          </div>

          {/* Research Interests & Languages */}
          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 dark:border-slate-800 sm:grid-cols-2">
            <div>
              <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Research &amp; Engineering Interests
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {PROFILE.interests.join(' · ')}
              </p>
            </div>
            <div>
              <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Languages
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {PROFILE.languages.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Areas of Expertise */}
      <section aria-labelledby="expertise-heading" className="mt-14 border-b border-slate-200 pb-14 dark:border-slate-800">
        <h2
          id="expertise-heading"
          className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50"
        >
          Core Focus Areas
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROFILE.expertise.map((area, idx) => (
            <div
              key={area.title}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]"
            >
              <div>
                <p className="font-mono-code text-xs text-slate-400 dark:text-slate-500">
                  0{idx + 1}.
                </p>
                <h3 className="mt-2 text-lg font-bold tracking-tight text-[#0F172A] dark:text-slate-50">
                  {area.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {area.description}
                </p>
              </div>
              <p className="mt-5 border-t border-slate-100 pt-3.5 font-mono-code text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                {area.topics.join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Experience & Education Split */}
      <section aria-labelledby="experience-heading" className="mt-14 border-b border-slate-200 pb-14 dark:border-slate-800">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2
              id="experience-heading"
              className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50"
            >
              Experience
            </h2>
            <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827]">
              {PROFILE.experience.map((item) => (
                <div key={`${item.period}-${item.organization}`} className="p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-50">
                      {item.role}
                    </h3>
                    <span className="font-mono-code text-xs font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                      {item.period}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {item.organization} · {item.location}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h2 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50">
              Education
            </h2>
            <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827]">
              {PROFILE.education.map((edu) => (
                <div key={`${edu.period}-${edu.degree}`} className="p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-50">
                      {edu.degree}
                    </h3>
                    <span className="font-mono-code text-xs font-semibold text-blue-700 tabular-nums dark:text-blue-400">
                      {edu.period}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {edu.institution} · {edu.location}
                  </p>
                  {edu.notes && (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {edu.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Peer-Reviewed Publications */}
      <section aria-labelledby="publications-heading" className="mt-14 border-b border-slate-200 pb-14 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <h2
            id="publications-heading"
            className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50"
          >
            Peer-Reviewed Publications
          </h2>
        </div>

        <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827]">
          {PROFILE.publications.map((pub) => (
            <div
              key={pub.doi}
              className="flex flex-col justify-between gap-4 p-6 md:flex-row md:items-center"
            >
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    {pub.kind}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{pub.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className="italic">{pub.venue}</span>
                </div>
                <h3 className="mt-2 text-base font-bold leading-snug text-[#0F172A] dark:text-slate-50">
                  {pub.title}
                </h3>
                <p className="mt-1.5 font-mono-code text-xs text-slate-500 dark:text-slate-400">
                  {pub.authors ? `${pub.authors} · ` : ''}DOI: {pub.doi}
                </p>
              </div>

              <a
                href={sanitizeHref(pub.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:bg-slate-800 md:self-center whitespace-nowrap"
              >
                <span>View DOI</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Skills & Certifications */}
      <section aria-labelledby="skills-heading" className="mt-14 border-b border-slate-200 pb-14 dark:border-slate-800">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2
              id="skills-heading"
              className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50"
            >
              Technical Stack &amp; Skills
            </h2>
            <div className="mt-6 space-y-4">
              {PROFILE.skillGroups.map((group) => (
                <div
                  key={group.category}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
                >
                  <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                    {group.category}
                  </h3>
                  <p className="mt-2 font-mono-code text-xs leading-relaxed text-[#0F172A] dark:text-slate-200">
                    {group.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50">
              Certifications
            </h2>
            <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#111827]">
              {PROFILE.certifications.map((cert) => (
                <div key={cert.title} className="p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0F172A] dark:text-slate-50">
                      {cert.title}
                    </h3>
                    <span className="font-mono-code text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {cert.issuer} · {cert.year}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {cert.details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Selected Engineering Projects */}
      <section aria-labelledby="projects-heading" className="mt-14">
        <h2
          id="projects-heading"
          className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50"
        >
          Selected Engineering Projects
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {PROFILE.projects.map((project) => (
            <a
              key={project.name}
              href={sanitizeHref(project.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-mono-code text-base font-semibold text-[#0F172A] transition-colors group-hover:text-blue-700 dark:text-slate-50 dark:group-hover:text-blue-400">
                    {project.name}
                  </h3>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 font-mono-code text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {project.year} · {project.stack.join(' / ')}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {project.description}
                </p>
              </div>
              <p className="mt-5 border-t border-slate-100 pt-3.5 font-mono-code text-xs font-medium text-blue-700 tabular-nums dark:border-slate-800 dark:text-blue-400">
                {project.metrics}
              </p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
