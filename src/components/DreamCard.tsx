import { Link } from 'react-router-dom'
import type { Dream } from '../lib/dreams'

function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export default function DreamCard({ dream }: { dream: Dream }) {
  return (
    <Link
      to={`/interpret/${dream.id}`}
      className="block p-4 rounded-xl bg-surface hover:bg-surface-hover border border-border transition-all hover:glow-accent group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-medium text-ink group-hover:text-accent-glow transition-colors truncate">
            {dream.title}
          </h3>
          <p className="text-sm text-ink-muted mt-1 line-clamp-2">
            {dream.text}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <span className="text-xs text-ink-muted">{formatDate(dream.date)}</span>
          {dream.interpretation && (
            <div className="mt-1">
              <span className="inline-block w-2 h-2 rounded-full bg-accent" title="Interpreted" />
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
