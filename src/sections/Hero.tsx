import { hero, person } from '../content/site'
import { scrollToSection } from '../lib/scroll'

/**
 * Desktop: text left, 3D name and core staged on the right.
 * Mobile: stage on top, text underneath — the model never sits on the words.
 */
export default function Hero() {
  return (
    <section
      id="hero"
      data-station="hero"
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-5 pb-12 pt-24 sm:px-8 md:px-12 md:pb-14 md:pt-28"
    >
      <div className="relative mx-auto grid w-full max-w-[1440px] gap-8 md:grid-cols-12 md:items-end">
        <div className="pointer-events-auto order-2 md:order-1 md:col-span-6">
          <h1 className="sr-only">
            {person.name} — {person.role}
          </h1>

          <p className="label-lime">{hero.eyebrow}</p>

          <p className="mt-6 font-display text-[clamp(1.7rem,3.2vw,2.9rem)] font-medium uppercase leading-[0.94] tracking-tightest text-paper">
            {hero.headline.map((line, index) => (
              <span key={line} className={index === 1 ? 'block text-lime' : 'block'}>
                {line}
              </span>
            ))}
          </p>

          <p className="mt-6 max-w-[36ch] text-[14px] leading-relaxed text-paper/55">
            {hero.lede}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToSection('projects')}
              className="magnetic border-lime bg-lime text-ink hover:bg-lime/90 hover:text-ink"
            >
              See the work
              <span aria-hidden>↓</span>
            </button>
            <button type="button" onClick={() => scrollToSection('contact')} className="magnetic">
              Get in touch
            </button>
          </div>

          <dl className="mt-9 grid grid-cols-3 gap-4 border-t border-paper/10 pt-5">
            {hero.stats.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block font-display text-xl font-medium tracking-tight text-paper md:text-2xl">
                    {stat.value}
                  </span>
                  <span className="mt-1.5 block max-w-[18ch] font-mono text-[8px] uppercase leading-relaxed tracking-[0.12em] text-paper/35 md:text-[9px]">
                    {stat.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Empty stage: the canvas renders the extruded name here. */}
        <div
          aria-hidden
          className="pointer-events-none order-1 h-[40svh] md:order-2 md:col-span-6 md:h-[62vh]"
        />
      </div>
    </section>
  )
}
