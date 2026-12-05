import { journey } from '../content/site'

const kindLabel: Record<(typeof journey.events)[number]['kind'], string> = {
  education: 'Education',
  project: 'Project',
  work: 'Work',
  award: 'Award',
}

export default function Journey() {
  return (
    <section id="journey" className="section-shell border-t border-paper/10">
      <div className="grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-3">
          <p className="label-lime">{journey.eyebrow}</p>
          <p className="mt-4 max-w-[22ch] font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-paper/30">
            Timeline — dates from my resume, not live data.
          </p>
        </div>

        <div className="md:col-span-9">
          <h2 className="h-section max-w-[20ch]">{journey.heading}</h2>
          <p className="mt-6 max-w-prose text-[14px] leading-relaxed text-paper/50">
            {journey.lede}
          </p>

          <ol className="mt-12 border-t border-paper/10">
            {journey.events.map((event) => (
              <li
                key={event.id}
                className="grid gap-2 border-b border-paper/10 py-6 sm:grid-cols-[110px_1fr] sm:gap-8"
              >
                <div className="flex items-baseline gap-3 sm:flex-col sm:gap-1.5">
                  <span className="font-mono text-[11px] tracking-[0.12em] text-lime/80">
                    {event.date}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/30">
                    {kindLabel[event.kind]}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-medium tracking-tight text-paper">
                    {event.title}
                    <span className="ml-2 font-body text-[12px] font-normal text-paper/40">
                      {event.org}
                    </span>
                  </h3>
                  <p className="mt-1.5 max-w-[52ch] text-[13px] leading-relaxed text-paper/45">
                    {event.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
