import { getDreams, saveDreams, isImported, isSample, IMPORT_PREFIX, type Dream } from './dreams'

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

// Swaps any sample or earlier imported dreams for the ones in this file.
export async function importAmaphuphoFile(file: File): Promise<void> {
  if (file.size > MAX_FILE_BYTES) throw new Error('That file is too big to open here.')
  const imported = parseAmaphuphoFile(await file.text())
  if (imported.length === 0) throw new Error('There are no written dreams in that file yet.')

  const own = getDreams().filter(d => !isImported(d) && !isSample(d))
  try {
    saveDreams([...imported, ...own])
  } catch {
    throw new Error('There was not enough space in this browser to open your dreams.')
  }
}
