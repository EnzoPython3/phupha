import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { importAmaphuphoFile } from '../lib/importAmaphupho'

const button =
  'inline-flex items-center justify-center min-h-11 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent'

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span
        aria-hidden="true"
        className="shrink-0 w-8 h-8 rounded-full bg-accent/15 text-accent-glow font-semibold text-sm flex items-center justify-center"
      >
        {n}
      </span>
      <div className="flex-1 space-y-3 pt-1">
        <div>
          <h2 className="font-semibold text-ink">{title}</h2>
          {children}
        </div>
      </div>
    </li>
  )
}

export default function StartSteps() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    setError('')
    try {
      await importAmaphuphoFile(file)
      navigate('/year', { state: { start: true } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      // So the same file can be chosen again.
      input.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <ol className="space-y-6">
        <Step n={1} title="Get your dreams">
          <p className="text-sm text-ink-muted mt-1 mb-3">
            Sign in to amaphupho, open your settings and tap "Download my data".
          </p>
          <a
            href="https://www.amaphupho.co.za/profile/settings"
            target="_blank"
            rel="noopener noreferrer"
            className={`${button} border border-border text-ink hover:bg-surface-hover`}
          >
            Open amaphupho
          </a>
        </Step>
        <Step n={2} title="Choose the file">
          <p className="text-sm text-ink-muted mt-1 mb-3">
            Come back here and pick the file you just downloaded.
          </p>
          <label className={`${button} bg-accent text-canvas hover:bg-accent-glow`}>
            Choose my file
            <input type="file" accept=".json,application/json" onChange={handleFile} className="sr-only" />
          </label>
          {error && (
            <p role="alert" className="mt-3 text-sm text-warning">
              {error}
            </p>
          )}
        </Step>
        <Step n={3} title="See your recap">
          <p className="text-sm text-ink-muted mt-1">
            The AI reads your dreams and your year recap starts by itself.
          </p>
        </Step>
      </ol>
      <p className="text-xs text-ink-muted leading-relaxed">
        Dreams you bring in stay in this browser and disappear when you close the tab. Dreams you type
        in stay until you delete them. They go to the AI only to make your recap or a reading.
      </p>
    </div>
  )
}
