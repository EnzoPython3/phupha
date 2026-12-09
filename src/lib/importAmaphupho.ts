import { getDreams, saveDreams, seedDemoData, isImported, IMPORT_PREFIX, type Dream } from './dreams'

const MAX_FILE_BYTES = 10_000_000

const NOT_OUR_FILE =
  'That does not look like an Amaphupho data file. Choose the file named amaphupho-my-data, ending in .json.'

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

// The dreamer's own calendar day, not the UTC one.
function localDay(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function titleFrom(text: string): string {
  const words = text.split(/\s+/)
  return words.slice(0, 6).join(' ') + (words.length > 6 ? '...' : '')
}

// Takes only the dream's words, title and date. Account details, sign-in records
// and everything else in the file are ignored.
export function parseAmaphuphoFile(raw: string): Dream[] {
  let file: Record<string, unknown> | null
  try {
    file = JSON.parse(raw) as Record<string, unknown> | null
  } catch {
    throw new Error(NOT_OUR_FILE)
  }
  if (!file || file.format !== 'amaphupho-data-export' || !Array.isArray(file.dreams)) {
    throw new Error(NOT_OUR_FILE)
  }

  const dreams: Dream[] = []
  for (const row of file.dreams as (Record<string, unknown> | null)[]) {
    if (!row || (typeof row.id !== 'string' && typeof row.id !== 'number')) continue
    // Voice transcriptions hold a placeholder, not the dreamer's words.
    if (row.action_type === 'transcribe') continue
    const text = str(row.dream_input)
    if (!text || text === '(Audio Transcription)') continue
    const when = new Date(str(row.created_at))
    if (Number.isNaN(when.getTime())) continue
    dreams.push({
      id: `${IMPORT_PREFIX}${row.id}`,
      date: localDay(when),
      title: str(row.dream_title) || titleFrom(text),
      text,
      createdAt: when.getTime(),
    })
  }
  return dreams
}

// Swaps the sample dreams for the person's own. Choosing a newer file again
// updates what is here instead of adding copies.
export async function importAmaphuphoFile(file: File): Promise<number> {
  if (file.size > MAX_FILE_BYTES) throw new Error('That file is too big to open here.')
  const imported = parseAmaphuphoFile(await file.text())
  if (imported.length === 0) throw new Error('There are no written dreams in that file yet.')

  const existing = getDreams()
  const readings = new Map(existing.map(d => [d.id, d]))
  const merged = imported.map(d => {
    const before = readings.get(d.id)
    return before && before.text === d.text ? { ...d, interpretation: before.interpretation } : d
  })
  const own = existing.filter(d => !isImported(d) && !d.id.startsWith('demo-'))
  const all = [...merged, ...own].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt
  )
  try {
    saveDreams(all)
  } catch {
    throw new Error('There was not enough space in this browser to save your dreams.')
  }
  return imported.length
}

export function removeImportedDreams() {
  const rest = getDreams().filter(d => !isImported(d))
  saveDreams(rest)
  if (rest.length === 0) seedDemoData(true)
}
