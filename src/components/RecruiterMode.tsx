import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import {
  journey,
  person,
  projects,
  skillClusters,
  softSkills,
} from '../content/site'
import { useUI } from '../store/useUI'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-black/45">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

export default function RecruiterMode() {
  const setRecruiter = useUI((s) => s.setRecruiter)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    previous?.blur()
    const priorOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setRecruiter(false)
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = priorOverflow
      previous?.focus()
    }
  }, [setRecruiter])

  const experience = journey.events.filter((event) => event.kind === 'work')
  const education = journey.events.filter((event) => event.kind === 'education')
  const award = journey.events.find((event) => event.kind === 'award')

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Recruiter view: one page summary"
      className="recruiter fixed inset-0 z-50 overflow-y-auto"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 pb-16 pt-6 sm:px-8 md:px-12 md:pt-10">
        <div className="no-print flex items-center justify-between gap-4 border-b border-black/10 pb-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-black/45">
            Recruiter view — one page
          </span>
          <div className="flex items-center gap-2">
            <a
              href={person.resumeFile}
              download
              className={
                person.resumeAvailable
                  ? 'inline-flex items-center gap-2 rounded-full bg-black px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2EFE8] transition-opacity hover:opacity-80'
                  : 'inline-flex items-center gap-2 rounded-full border border-[#C1442A]/40 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C1442A]'
              }
              aria-disabled={!person.resumeAvailable}
              onClick={(event) => {
                if (!person.resumeAvailable) event.preventDefault()
              }}
            >
              Résumé {person.resumeAvailable ? '↓' : '· TODO'}
            </a>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setRecruiter(false)}
              className="inline-flex items-center gap-2 rounded-full border border-black/20 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-black/70 transition-colors hover:border-black hover:text-black"
            >
              Back to 3D
              <kbd className="rounded border border-black/20 px-1 py-0.5 text-[9px] tracking-normal">
                Esc
              </kbd>
            </button>
          </div>
        </div>

        <header className="mt-9 md:mt-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-[clamp(2.6rem,7.2vw,5rem)] font-medium leading-[0.88] tracking-tightest text-black">
                {person.name}
              </h1>
              <p className="mt-4 font-display text-base text-black/70 sm:text-lg">
                {person.role} · {person.location}
              </p>
            </div>
            <ul className="flex flex-col gap-1 font-mono text-[11px] tracking-[0.04em] text-black/60">
              <li>
                <a className="underline decoration-black/20 underline-offset-4 hover:decoration-black" href={`mailto:${person.email}`}>
                  {person.email}
                </a>
              </li>
              <li>
                <a className="underline decoration-black/20 underline-offset-4 hover:decoration-black" href={person.linkedin}>
                  linkedin.com/in/jeel-patel-938646340
                </a>
              </li>
              <li>
                {person.github ? (
                  <a className="underline decoration-black/20 underline-offset-4 hover:decoration-black" href={person.github}>
                    github.com/…
                  </a>
                ) : (
                  <span className="text-[#C1442A]">GitHub — TODO</span>
                )}
              </li>
            </ul>
          </div>
        </header>

        <div className="mt-10 grid gap-10 border-t border-black/10 pt-8 md:grid-cols-12 md:gap-12">
          <div className="space-y-9 md:col-span-8">
            <Block title="Summary">
              <p className="max-w-prose text-[15px] leading-relaxed text-black/80">
                I am a junior AI engineer in Vadodara. I build the front end of AI products —
                React state, real data, and interfaces that stay out of the way. My AI Emotion
                to Diary project took 1st rank at my university.
              </p>
            </Block>

            <Block title="Selected work">
              <div className="border-t border-black/10">
                {projects.map((project) => (
                  <article
                    key={project.id}
                    className="grid gap-1 border-b border-black/10 py-3.5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-6"
                  >
                    <div>
                      <h3 className="font-display text-[15px] font-medium text-black">
                        {project.title}
                        {project.role ? (
                          <span className="ml-2 font-body text-[12px] font-normal text-black/45">
                            {project.role}
                          </span>
                        ) : null}
                      </h3>
                      <p className="mt-0.5 max-w-prose text-[13px] leading-snug text-black/65">
                        {project.summary}
                      </p>
                      <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-black/40">
                        {project.stack.join(' · ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-black/50">
                        {project.period ?? project.status}
                      </span>
                      {project.highlight ? (
                        <span className="rounded-full bg-[#C6FF3D] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-black">
                          {project.highlight}
                        </span>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </Block>

            <Block title="Experience">
              {experience.map((event) => (
                <div key={event.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-[15px] font-medium text-black">
                      {event.org}
                      <span className="ml-2 font-body text-[12px] font-normal text-black/45">
                        {event.title}
                      </span>
                    </h3>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-black/50">
                      1 – 30 June 2025
                    </span>
                  </div>
                  <p className="mt-1 max-w-prose text-[13px] leading-snug text-black/65">
                    {event.detail}
                  </p>
                </div>
              ))}
            </Block>

            <Block title="Education">
              {education.map((event) => (
                <div key={event.id} className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-[15px] font-medium text-black">
                    KPGU
                    <span className="ml-2 font-body text-[12px] font-normal text-black/45">
                      Computer Science · Diploma · GPA 8.84
                    </span>
                  </h3>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-black/50">
                    08/2023 – 04/2026
                  </span>
                </div>
              ))}
              <p className="mt-1 max-w-prose text-[13px] leading-snug text-black/65">
                Data structures, algorithms, operating systems, DBMS and web development.
              </p>
              {award ? (
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-black/50">
                  {award.title} · {award.detail}
                </p>
              ) : null}
            </Block>
          </div>

          <aside className="space-y-8 md:col-span-4">
            <Block title="Skills">
              <dl className="space-y-2.5">
                {skillClusters.map((cluster) => (
                  <div key={cluster.id}>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-black/40">
                      {cluster.label}
                    </dt>
                    <dd className="text-[13px] leading-snug text-black/75">
                      {cluster.items.join(' · ')}
                    </dd>
                  </div>
                ))}
              </dl>
            </Block>

            <Block title="Working style">
              <p className="text-[13px] leading-snug text-black/75">{softSkills.join(' · ')}</p>
            </Block>

            <Block title="Contact">
              <ul className="space-y-1.5 text-[13px] text-black/75">
                <li>
                  <a className="underline decoration-black/20 underline-offset-4 hover:decoration-black" href={`mailto:${person.email}`}>
                    {person.email}
                  </a>
                </li>
                <li>
                  <a className="underline decoration-black/20 underline-offset-4 hover:decoration-black" href={person.linkedin}>
                    LinkedIn
                  </a>
                </li>
                <li>
                  {person.github ? (
                    <a href={person.github}>GitHub</a>
                  ) : (
                    <span className="text-[#C1442A]">GitHub — TODO</span>
                  )}
                </li>
                <li>
                  {person.resumeAvailable ? (
                    <a href={person.resumeFile} download>
                      Download résumé (PDF)
                    </a>
                  ) : (
                    <span className="text-[#C1442A]">Résumé PDF — TODO</span>
                  )}
                </li>
              </ul>
            </Block>

            <p className="border-t border-black/10 pt-4 font-mono text-[10px] leading-relaxed tracking-[0.04em] text-black/35">
              Facts on this page come from my resume. Press Esc or use the toggle in the top bar
              to return to the 3D view.
            </p>
          </aside>
        </div>
      </div>
    </div>
  )
}
