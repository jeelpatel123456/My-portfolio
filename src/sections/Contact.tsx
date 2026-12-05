import { contact, person } from '../content/site'
import { scrollToSection } from '../lib/scroll'
import { useUI } from '../store/useUI'

export default function Contact() {
  const setRecruiter = useUI((s) => s.setRecruiter)

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-paper/10 px-5 py-28 sm:px-8 md:px-12 md:py-36"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/[0.05] blur-[100px]" />
      </div>

      <div className="pointer-events-auto relative mx-auto flex w-full max-w-[1440px] flex-col items-start">
        <p className="label-lime">{contact.eyebrow}</p>
        <h2 className="h-display mt-6 text-[clamp(2.6rem,9vw,8rem)] leading-[0.86]">
          {contact.heading}
        </h2>
        <p className="mt-7 max-w-[38ch] text-[15px] leading-relaxed text-paper/55">
          {contact.lede}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a href={`mailto:${person.email}`} className="magnetic border-lime bg-lime text-ink hover:bg-lime/90 hover:text-ink">
            {contact.emailLabel}
            <span aria-hidden>↗</span>
          </a>
          <a
            href={person.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            className="magnetic"
          >
            LinkedIn
          </a>
          <button type="button" onClick={() => setRecruiter(true)} className="magnetic">
            Recruiter view
          </button>
        </div>

        <dl className="mt-16 grid w-full gap-px border-t border-paper/10 pt-8 sm:grid-cols-3">
          {contact.links.map((link) => (
            <div key={link.label}>
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper/30">
                {link.label}
              </dt>
              <dd className="mt-2 text-[13px] text-paper/60">
                {link.href ? (
                  <a
                    href={link.href}
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel={link.href.startsWith('http') ? 'noreferrer noopener' : undefined}
                    className="transition-colors hover:text-lime"
                  >
                    {link.value}
                  </a>
                ) : (
                  <span className="chip-todo">TODO — add link</span>
                )}
              </dd>
            </div>
          ))}
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper/30">
              Résumé
            </dt>
            <dd className="mt-2 text-[13px] text-paper/60">
              {person.resumeAvailable ? (
                <a href={person.resumeFile} download className="transition-colors hover:text-lime">
                  Download PDF
                </a>
              ) : (
                <span className="chip-todo">TODO — add public/resume.pdf</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-paper/10 px-5 py-8 sm:px-8 md:px-12">
      <div className="pointer-events-auto mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/30">
          {contact.footer}
        </p>
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/40 transition-colors hover:text-lime"
        >
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
