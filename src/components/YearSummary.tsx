import type { YearRecapData } from '../lib/api'

export default function YearSummary({ data }: { data: YearRecapData }) {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Narrative */}
      <section className="text-center px-2">
        <p className="text-lg text-ink leading-relaxed italic">
          "{data.narrative}"
        </p>
      </section>

      {/* Themes */}
      <section>
        <h3 className="text-accent font-semibold text-sm uppercase tracking-wide mb-3">
          Your recurring themes
        </h3>
        <div className="flex flex-wrap gap-2">
          {data.themes.map((theme, i) => (
            <span
              key={i}
              className="px-3 py-1.5 rounded-full bg-accent/10 text-accent-glow text-sm font-medium border border-accent/20"
            >
              {theme}
            </span>
          ))}
        </div>
      </section>

      {/* Symbol of the year */}
      <section className="p-5 rounded-xl bg-surface border border-border glow-accent">
        <h3 className="text-accent font-semibold text-sm uppercase tracking-wide mb-2">
          Symbol of the year
        </h3>
        <p className="text-xl font-semibold text-accent-glow">
          {data.symbolOfTheYear.symbol}
        </p>
        <p className="text-ink-muted text-sm mt-1 leading-relaxed">
          {data.symbolOfTheYear.meaning}
        </p>
      </section>

      {/* Emotional arc */}
      <section>
        <h3 className="text-accent font-semibold text-sm uppercase tracking-wide mb-3">
          Your emotional arc
        </h3>
        <p className="text-ink/90 leading-relaxed">
          {data.emotionalArc}
        </p>
      </section>

      {/* Dream of the year */}
      <section className="p-5 rounded-xl bg-canvas-raised border border-border">
        <h3 className="text-accent font-semibold text-sm uppercase tracking-wide mb-2">
          Dream of the year
        </h3>
        <p className="text-lg font-medium text-ink">
          {data.dreamOfTheYear.title}
        </p>
        <p className="text-ink-muted text-sm mt-1 leading-relaxed">
          {data.dreamOfTheYear.why}
        </p>
      </section>
    </div>
  )
}
