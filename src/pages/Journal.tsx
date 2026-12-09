import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  getDreams,
  addDream,
  loadSamples,
  clearTemporaryDreams,
  isImported,
  isSample,
  type Dream,
} from '../lib/dreams'
import DreamCard from '../components/DreamCard'
import StartSteps from '../components/StartSteps'

export default function Journal() {
  const [dreams, setDreams] = useState<Dream[]>(getDreams)
  const navigate = useNavigate()
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !text.trim()) return
    addDream(title.trim(), text.trim(), date)
    setDreams(getDreams())
    setTitle('')
    setText('')
    setDate(new Date().toISOString().split('T')[0])
    setShowForm(false)
  }

  function handleSamples() {
    loadSamples()
    navigate('/year', { state: { start: true } })
  }

  function handleClear() {
    clearTemporaryDreams()
    setDreams(getDreams())
  }

  const hasImported = dreams.some(isImported)
  const hasSamples = dreams.some(isSample)

  const grouped = dreams.reduce<Record<string, Dream[]>>((acc, dream) => {
    const month = new Date(dream.date + 'T00:00:00').toLocaleDateString('en-GB', {
      month: 'long',
      year: 'numeric',
    })
    if (!acc[month]) acc[month] = []
    acc[month].push(dream)
    return acc
  }, {})

  const form = showForm && (
    <form onSubmit={handleAdd} className="p-4 rounded-xl bg-surface border border-border space-y-3 animate-fade-in">
      <input
        type="date"
        value={date}
        onChange={e => setDate(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-canvas border border-border text-ink text-sm focus:outline-none focus:border-accent"
      />
      <input
        type="text"
        placeholder="Give your dream a title..."
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-canvas border border-border text-ink placeholder:text-ink-muted text-sm focus:outline-none focus:border-accent"
      />
      <textarea
        placeholder="Describe your dream..."
        value={text}
        onChange={e => setText(e.target.value)}
        rows={4}
        className="w-full px-3 py-2 rounded-lg bg-canvas border border-border text-ink placeholder:text-ink-muted text-sm resize-none focus:outline-none focus:border-accent"
      />
      <button
        type="submit"
        disabled={!title.trim() || !text.trim()}
        className="px-4 py-2 rounded-lg bg-accent text-canvas font-medium text-sm hover:bg-accent-glow transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Save dream
      </button>
    </form>
  )

  if (dreams.length === 0) {
    return (
      <div className="space-y-8 py-2">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-ink">See your year in dreams</h1>
          <p className="text-ink-muted">
            Bring in your Amaphupho dreams and get one recap of your year.
          </p>
        </div>

        <div className="p-5 sm:p-6 rounded-2xl dream-gradient border border-border">
          <StartSteps />
        </div>

        <div className="space-y-3">
          <p className="text-sm text-ink-muted">No Amaphupho account?</p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSamples}
              className="min-h-11 px-4 py-2 rounded-lg border border-border text-ink text-sm font-medium hover:bg-surface-hover transition-colors"
            >
              Try it with sample dreams
            </button>
            <button
              onClick={() => setShowForm(!showForm)}
              className="min-h-11 px-4 py-2 rounded-lg border border-border text-ink text-sm font-medium hover:bg-surface-hover transition-colors"
            >
              {showForm ? 'Cancel' : 'Write a dream'}
            </button>
          </div>
          {form}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">Dream Journal</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="min-h-11 px-4 py-2 rounded-lg bg-accent text-canvas font-medium text-sm hover:bg-accent-glow transition-colors"
        >
          {showForm ? 'Cancel' : '+ New dream'}
        </button>
      </div>

      {form}

      {hasImported || hasSamples ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm text-ink-muted">
          <p>
            {hasImported
              ? 'Your Amaphupho dreams are here until you close this tab.'
              : 'These are sample dreams.'}
          </p>
          <button onClick={handleClear} className="min-h-11 underline hover:text-accent transition-colors">
            {hasImported ? 'Remove them now' : 'Start with my own dreams'}
          </button>
        </div>
      ) : (
        <details className="p-4 rounded-xl border border-border">
          <summary className="cursor-pointer text-sm text-ink-muted hover:text-accent transition-colors">
            Bring in my Amaphupho dreams
          </summary>
          <div className="mt-5">
            <StartSteps />
          </div>
        </details>
      )}

      <Link
        to="/year"
        className="flex items-center justify-center min-h-11 rounded-xl dream-gradient border border-border text-sm font-medium text-accent-glow hover:bg-surface-hover transition-colors"
      >
        See my year recap
      </Link>

      <div className="space-y-6">
        {Object.entries(grouped).map(([month, monthDreams]) => (
          <section key={month}>
            <h2 className="text-xs font-semibold text-ink-muted uppercase tracking-wider mb-3">
              {month}
            </h2>
            <div className="space-y-2">
              {monthDreams.map(dream => (
                <DreamCard key={dream.id} dream={dream} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
