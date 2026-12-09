import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getDreams } from '../lib/dreams'
import { getYearRecap, type YearRecapData } from '../lib/api'
import YearSummary from '../components/YearSummary'

export default function YearRecap() {
  const [data, setData] = useState<YearRecapData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Recap the latest year that has dreams; an imported journal can span several.
  const allDreams = getDreams()
  const year = allDreams.map(d => d.date.slice(0, 4)).sort().at(-1)
  const dreams = allDreams.filter(d => d.date.startsWith(`${year}-`))
  const dreamCount = dreams.length

  async function handleGenerate() {
    setLoading(true)
    setError('')
    try {
      const payload = dreams.map(d => ({
        date: d.date,
        title: d.title,
        text: d.text,
      }))
      const result = await getYearRecap(payload)
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  // Arriving from the start screen begins the recap at once. The flag is cleared so a
  // page refresh does not ask the AI again.
  const location = useLocation()
  const navigate = useNavigate()
  const shouldStart = Boolean((location.state as { start?: boolean } | null)?.start)
  const started = useRef(false)
  useEffect(() => {
    if (!shouldStart || started.current) return
    started.current = true
    navigate('/year', { replace: true, state: null })
    if (dreamCount > 0) void handleGenerate()
  })

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-ink">Your Year in Dreams</h1>
        <p className="text-ink-muted">
          {dreamCount === 0
            ? 'There are no dreams here yet.'
            : `${dreamCount} dream${dreamCount === 1 ? '' : 's'} recorded in ${year}`}
        </p>
      </div>

      {dreamCount === 0 && (
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center min-h-11 px-6 rounded-xl bg-accent text-canvas font-semibold hover:bg-accent-glow transition-colors"
          >
            Add my dreams
          </Link>
        </div>
      )}

      {!data && dreamCount > 0 && (
        <div className="text-center py-8">
          <div className="inline-block p-8 rounded-2xl dream-gradient border border-border">
            <p className="text-ink/70 text-sm mb-4">
              See the patterns, symbols and emotions woven through your dreams this year
            </p>
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-accent text-canvas font-semibold hover:bg-accent-glow transition-colors disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-canvas/30 border-t-canvas rounded-full animate-spin" />
                  Reading your dreams...
                </span>
              ) : (
                'Generate my year recap'
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-warning/10 border border-warning/20 text-warning text-sm text-center">
          {error}
        </div>
      )}

      {data && (
        <>
          <YearSummary data={data} />
          <div className="text-center pt-4">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="text-sm text-ink-muted hover:text-accent transition-colors"
            >
              {loading ? 'Regenerating...' : 'Generate a fresh recap'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
