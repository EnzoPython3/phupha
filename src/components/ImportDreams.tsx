import { useState } from 'react'
import { Link } from 'react-router-dom'
import { importAmaphuphoFile, removeImportedDreams } from '../lib/importAmaphupho'

export default function ImportDreams({
  hasImported,
  onChange,
}: {
  hasImported: boolean
  onChange: () => void
}) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    setMessage('')
    setError('')
    try {
      const count = await importAmaphuphoFile(file)
      setMessage(`${count} dream${count === 1 ? '' : 's'} brought in.`)
      onChange()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      // So the same file can be chosen again.
      input.value = ''
    }
  }

  function handleRemove() {
    removeImportedDreams()
    setMessage('Your Amaphupho dreams were removed from this browser.')
    setError('')
    onChange()
  }

  return (
    <section className="p-4 rounded-xl dream-gradient border border-border">
      <details className="group">
        <summary className="cursor-pointer font-medium text-ink hover:text-accent-glow transition-colors py-1">
          {hasImported ? 'Your Amaphupho dreams are here' : 'Bring in my Amaphupho dreams'}
        </summary>
        <div className="mt-3 space-y-4 text-sm text-ink-muted">
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Open{' '}
              <a
                href="https://www.amaphupho.co.za/profile/settings"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline"
              >
                your Amaphupho settings
              </a>{' '}
              and tap "Download my data".
            </li>
            <li>Come back here and choose that file.</li>
          </ol>
          <label className="block w-full sm:w-fit text-center px-4 py-3 rounded-lg bg-accent text-canvas font-medium cursor-pointer hover:bg-accent-glow transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
            Choose my file
            <input type="file" accept=".json,application/json" onChange={handleFile} className="sr-only" />
          </label>
          <p>
            Your file is opened on this device and is not uploaded. Only your dreams are kept, in this
            browser. A dream goes to the AI only when you ask for a reading or a recap.
          </p>
          {hasImported && (
            <button
              onClick={handleRemove}
              className="block text-left py-2 underline hover:text-warning transition-colors"
            >
              Remove my Amaphupho dreams from this browser
            </button>
          )}
        </div>
      </details>
      <div role="status">
        {message && (
          <p className="mt-3 text-sm text-accent-glow">
            {message}{' '}
            {hasImported && (
              <Link to="/year" className="underline">
                See your year recap
              </Link>
            )}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-warning">
          {error}
        </p>
      )}
    </section>
  )
}
