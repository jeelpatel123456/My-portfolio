import { projects } from '../content/site'

export default function Projects() {
  return (
    <section id="projects" className="section-shell border-t border-paper/10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label-lime">Work</p>
          <h2 className="h-section mt-4 max-w-[16ch]">Four things, built.</h2>
        </div>
        <p className="max-w-[34ch] text-[13px] leading-relaxed text-paper/45">
          Each one becomes an object in the particle field, with the problem behind it, my role
          and the stack.
        </p>
      </div>

      <div className="mt-14 border-t border-paper/10">
        {projects.map((project) => (
          <article
            key={project.id}
            className="group grid gap-5 border-b border-paper/10 py-8 transition-colors duration-500 hover:bg-paper/[0.02] md:grid-cols-12 md:gap-8"
          >
            <div className="flex items-start gap-4 md:col-span-1">
              <span className="font-mono text-[10px] tracking-[0.18em] text-paper/30">
                {project.index}
              </span>
            </div>

            <div className="md:col-span-6">
              <h3 className="font-display text-[clamp(1.5rem,3.4vw,2.4rem)] font-medium leading-none tracking-tight text-paper">
                {project.title}
              </h3>
              <p className="mt-3 max-w-[42ch] text-[14px] leading-relaxed text-paper/55">
                {project.subtitle}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {project.stack.map((tech) => (
                  <span key={tech} className="chip">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 md:col-span-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/35">
                {project.role ?? project.status}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/35">
                {project.period ?? project.status}
              </p>
              {project.highlight ? (
                <p className="mt-1 inline-flex w-fit items-center rounded-full border border-lime/30 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-lime">
                  {project.highlight}
                </p>
              ) : null}
            </div>

            <p className="max-w-[36ch] text-[13px] leading-relaxed text-paper/40 md:col-span-2">
              {project.summary}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
