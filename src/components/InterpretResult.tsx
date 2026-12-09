export default function InterpretResult({ text }: { text: string }) {
  const sections = text.split('\n\n').filter(Boolean)

  return (
    <div className="space-y-4 animate-fade-in">
      {sections.map((section, i) => {
        const isHeading = section.startsWith('##') || section.startsWith('**')
        if (isHeading) {
          const clean = section.replace(/^#+\s*/, '').replace(/\*\*/g, '')
          return (
            <h3 key={i} className="text-accent font-semibold text-sm uppercase tracking-wide mt-6 first:mt-0">
              {clean}
            </h3>
          )
        }
        return (
          <p key={i} className="text-ink/90 leading-relaxed text-[15px]">
            {section}
          </p>
        )
      })}
    </div>
  )
}
