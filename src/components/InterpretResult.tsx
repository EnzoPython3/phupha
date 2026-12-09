// Renders the small amount of Markdown the AI uses: headings, bold and italics.
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('*') && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>
    }
    return part
  })
}

export default function InterpretResult({ text }: { text: string }) {
  // Put each heading in its own section, even if only one line break follows it.
  const sections = text
    .replace(/^(#{1,6} .*)$/gm, '\n\n$1\n\n')
    .split(/\n{2,}/)
    .map(s => s.trim())
    .filter(Boolean)

  return (
    <div className="space-y-4 animate-fade-in">
      {sections.map((section, i) => {
        if (/^#{1,6} /.test(section)) {
          return (
            <h3 key={i} className="text-accent font-semibold text-sm uppercase tracking-wide mt-6 first:mt-0">
              {section.replace(/^#+\s*/, '').replace(/\*\*/g, '')}
            </h3>
          )
        }
        return (
          <p key={i} className="text-ink/90 leading-relaxed text-[15px] whitespace-pre-line">
            {inline(section.replace(/^[-*] /gm, '• '))}
          </p>
        )
      })}
    </div>
  )
}
