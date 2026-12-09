import { useState, useEffect } from 'react'
import { getDreams, addDream, resetDemoData, isImported, type Dream } from '../lib/dreams'
import DreamCard from '../components/DreamCard'
import ImportDreams from '../components/ImportDreams'

export default function Journal() {
  const [dreams, setDreams] = useState<Dream[]>([])
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])

  useEffect(() => {
    setDreams(getDreams())
  }, [])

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

  function handleReset() {
    resetDemoData()
    setDreams(getDreams())
  }

  const hasImported = dreams.some(isImported)

  const grouped = dreams.reduce<Record<string, Dream[]>>((acc, dream) => {
    const month = new Date(dream.date + 'T00:00:00').toLocaleDateString('en-GB', {
      month: 'long',
      year: 'numeric',
    })
    if (!acc[month]) acc[month] = []
    acc[month].push(dream)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink">Dream Journal</h1>
        <div className="flex gap-2">
          {/* Resetting replaces every dream, so it is hidden once real ones are here. */}
          {!hasImported && (
            <button
              onClick={handleReset}
              className="text-xs text-ink-muted hover:text-warning transition-colors px-2 py-1"
            >
              Reset demo
            </button>
          )}
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 rounded-lg bg-accent text-canvas font-medium text-sm hover:bg-accent-glow transition-colors"
          >
            {showForm ? 'Cancel' : '+ New dream'}
          </button>
        </div>
      </div>

      {showForm && (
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
      )}

      <ImportDreams hasImported={hasImported} onChange={() => setDreams(getDreams())} />

      {dreams.length === 0 ? (
        <div className="text-center py-16 text-ink-muted">
          <p className="text-lg">No dreams recorded yet</p>
          <p className="text-sm mt-1">Tap "+ New dream" to start your journal</p>
        </div>
      ) : (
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
      )}
    </div>
  )
}
