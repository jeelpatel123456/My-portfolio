import { skillClusters, softSkills } from '../content/site'

export default function Skills() {
  return (
    <section id="skills" className="section-shell border-t border-paper/10">
      <div className="grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-3">
          <p className="label-lime">Skills</p>
          <p className="mt-4 max-w-[22ch] font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-paper/30">
            Six clusters. Related tools sit close together.
          </p>
        </div>

        <div className="md:col-span-9">
          <h2 className="h-section max-w-[18ch]">What I actually use.</h2>

          <dl className="mt-12 border-t border-paper/10">
            {skillClusters.map((cluster) => (
              <div
                key={cluster.id}
                className="grid gap-2 border-b border-paper/10 py-5 sm:grid-cols-[160px_1fr] sm:gap-6"
              >
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/35 sm:pt-1">
                  {cluster.label}
                </dt>
                <dd className="flex flex-wrap gap-x-2.5 gap-y-2">
                  {cluster.items.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-baseline font-display text-[15px] tracking-tight text-paper/80 sm:text-[17px]"
                    >
                      {item}
                      <span aria-hidden className="ml-2.5 text-paper/15">
                        /
                      </span>
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/35">
            <span className="text-paper/25">Also</span>
            {softSkills.map((skill) => (
              <span key={skill} className="chip">
                {skill}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}
