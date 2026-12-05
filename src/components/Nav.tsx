import { navigation, person } from '../content/site'
import { scrollToSection } from '../lib/scroll'
import { useUI } from '../store/useUI'

export default function Nav() {
  const recruiter = useUI((s) => s.recruiter)
  const setRecruiter = useUI((s) => s.setRecruiter)

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="h-px w-full bg-paper/10" />
      <div className="flex h-16 items-center justify-between gap-4 bg-ink/70 px-5 backdrop-blur-md sm:px-8 md:px-12">
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="group flex items-baseline gap-2 text-left"
          aria-label="Back to top"
        >
          <span className="font-display text-[13px] font-medium uppercase tracking-[0.14em] text-paper">
            {person.name}
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-paper/40 sm:inline">
            / Signal
          </span>
        </button>

        <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
          {navigation.slice(1).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className="group flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/55 transition-colors duration-300 hover:text-paper"
            >
              <span className="text-paper/25 transition-colors duration-300 group-hover:text-lime">
                {item.index}
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setRecruiter(!recruiter)}
          aria-pressed={recruiter}
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-paper/20 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/80 transition-colors duration-300 ease-signal hover:border-lime hover:text-lime"
        >
          <span
            aria-hidden
            className={
              recruiter
                ? 'size-1.5 rounded-full bg-lime'
                : 'size-1.5 rounded-full bg-paper/40'
            }
          />
          Recruiter view
        </button>
      </div>
    </header>
  )
}
