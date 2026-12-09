import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getDream, updateDream, deleteDream, type Dream } from '../lib/dreams'
import { interpretDream } from '../lib/api'
import InterpretResult from '../components/InterpretResult'

export default function Interpret() {
  const { id } = useParams<{ id: string }>()
  const [dream, setDream] = useState<Dream | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    const d = getDream(id)
    if (d) setDream(d)
  }, [id])

  async function handleInterpret() {
    if (!dream) return
    setLoading(true)
    setError('')
    try {
      const interpretation = await interpretDream(dream.text)
      updateDream(dream.id, { interpretation })
      setDream({ ...dream, interpretation })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  function handleDelete() {
    if (!dream) return
    deleteDream(dream.id)
    window.location.href = '/'
  }

  if (!dream) {
    return (
      <div className="text-center py-16 text-ink-muted">
        <p>Dream not found</p>
        <Link to="/" className="text-accent text-sm mt-2 inline-block hover:underline">
          Back to journal
        </Link>
      </div>
    )
  }

  const dateStr = new Date(dream.date + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="space-y-6">
      <Link to="/" className="text-sm text-ink-muted hover:text-accent transition-colors inline-flex items-center gap-1">
        &larr; Back to journal
      </Link>

      <div>
        <span className="text-xs text-ink-muted">{dateStr}</span>
        <h1 className="text-2xl font-bold text-ink mt-1">{dream.title}</h1>
      </div>

      <div className="p-4 rounded-xl bg-surface border border-border">
        <p className="text-ink/90 leading-relaxed whitespace-pre-wrap">{dream.text}</p>
      </div>

      {dream.interpretation ? (
        <div className="p-5 rounded-xl bg-canvas-raised border border-border">
          <h2 className="text-sm font-semibold text-accent uppercase tracking-wide mb-4">
            Interpretation
          </h2>
          <InterpretResult text={dream.interpretation} />
          <button
            onClick={handleInterpret}
            disabled={loading}
            className="mt-4 text-xs text-ink-muted hover:text-accent transition-colors"
          >
            {loading ? 'Reinterpreting...' : 'Get a fresh interpretation'}
          </button>
        </div>
      ) : (
        <button
          onClick={handleInterpret}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-accent text-canvas font-medium hover:bg-accent-glow transition-colors disabled:opacity-60"
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-canvas/30 border-t-canvas rounded-full animate-spin" />
              Interpreting your dream...
            </span>
          ) : (
            'Interpret this dream'
          )}
        </button>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-warning/10 border border-warning/20 text-warning text-sm">
          {error}
        </div>
      )}

      <div className="pt-4 border-t border-border">
        <button
          onClick={handleDelete}
          className="text-xs text-ink-muted hover:text-warning transition-colors"
        >
          Delete this dream
        </button>
      </div>
    </div>
  )
}
