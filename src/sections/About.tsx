import { about } from '../content/site'

/**
 * Desktop: copy on the left, the desk staged on the right.
 * Mobile: stage on top, copy underneath — the model never covers the text.
 */
export default function About() {
  return (
    <section
      id="about"
      data-station="about"
      className="relative min-h-[100svh] border-t border-paper/10 px-5 py-24 sm:px-8 md:px-12 md:py-28"
    >
      <div className="relative mx-auto grid w-full max-w-[1440px] gap-8 md:grid-cols-12 md:items-center">
        <div className="pointer-events-auto order-2 md:order-1 md:col-span-5">
          <p className="label-lime">{about.eyebrow}</p>

          <h2 className="mt-5 font-display text-[clamp(1.9rem,3.6vw,3.2rem)] font-medium uppercase leading-[0.94] tracking-tightest text-paper">
            {about.heading.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>

          <p className="mt-6 max-w-[40ch] text-[14px] leading-relaxed text-paper/55">
            {about.lede}
          </p>

          <div className="mt-9 border-t border-paper/10">
            {about.layers.map((layer) => (
              <article
                key={layer.id}
                className="grid gap-1.5 border-b border-paper/10 py-4 sm:grid-cols-[92px_1fr] sm:gap-4"
              >
                <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-lime/70 sm:pt-1">
                  {layer.label}
                </p>
                <div>
                  <h3 className="font-display text-[15px] font-medium tracking-tight text-paper">
                    {layer.title}
                  </h3>
                  <p className="mt-1 max-w-[46ch] text-[13px] leading-relaxed text-paper/45">
                    {layer.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Empty stage: the canvas renders the desk here. */}
        <div
          aria-hidden
          className="pointer-events-none order-1 h-[40svh] md:order-2 md:col-span-7 md:h-[64vh]"
        />
      </div>
    </section>
  )
}
