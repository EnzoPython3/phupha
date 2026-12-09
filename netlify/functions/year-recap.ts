import Anthropic from '@anthropic-ai/sdk'
import type { Context } from '@netlify/functions'

const MAX_DREAMS = 60
const MAX_TEXT_CHARS = 1500

const SYSTEM_PROMPT = `You are a thoughtful dream analyst with deep awareness of Southern African cultural symbolism and traditions. You are looking back over one person's dream journal for the whole year.

Draw on these cultural frameworks where relevant:
- Nguni traditions (Zulu, Xhosa, Swazi, Ndebele): ancestral visitation (amadlozi), water symbolism, snake symbolism (often ancestral), cattle as wealth and status
- Sotho-Tswana traditions: badimo (ancestors), initiation symbolism, rain and agricultural signs
- Venda traditions: Lake Fundudzi, python dance (domba), water spirits
- Tsonga traditions: ancestral communication, nature spirits
- Khoisan traditions: trance states, eland symbolism, rain animals

Reply with ONE JSON object and nothing else. No prose before or after it, no code fences. It must match this shape exactly:
{
  "themes": ["3 to 5 short recurring themes, a few words each"],
  "symbolOfTheYear": { "symbol": "the single most meaningful recurring symbol", "meaning": "2 to 3 sentences on what it may mean, including Southern African meaning where it applies" },
  "emotionalArc": "2 to 4 sentences on how the feeling of the dreams moved through the year, month by month where possible",
  "dreamOfTheYear": { "title": "the exact title of one dream from the list", "why": "2 to 3 sentences on why this dream stands out" },
  "narrative": "a warm reflection of 120 to 200 words on the year in dreams, written to the dreamer as 'you'"
}

Guidelines:
- Write in a warm, reflective tone. Never clinical or dismissive.
- Present interpretations as possibilities, not certainties. Use "may", "could", "might".
- dreamOfTheYear.title must be copied exactly from one of the given dream titles.
- Never use these words: delve, boasts, meticulous, pivotal, crucial, testament, underscores, tapestry, vibrant, robust, seamless, leverage, elevate, unlock, unleash, garner, intricate, nestled.
- Never use these phrases: "in the heart of", "stands as a testament", "plays a vital role", "serves as", "not just X but Y", "it's not about X it's about Y".
- If any dream describes self-harm, suicidal thoughts or severe distress, gently note in the narrative that speaking to someone can help and mention SADAG (0800 567 567, toll-free, 24/7).`

interface DreamInput {
  date: string
  title: string
  text: string
}

interface YearRecap {
  themes: string[]
  symbolOfTheYear: { symbol: string; meaning: string }
  emotionalArc: string
  dreamOfTheYear: { title: string; why: string }
  narrative: string
}

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function isString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0
}

function isDream(v: unknown): v is DreamInput {
  if (!v || typeof v !== 'object') return false
  const d = v as Record<string, unknown>
  return typeof d.date === 'string' && typeof d.title === 'string' && isString(d.text)
}

function isYearRecap(v: unknown): v is YearRecap {
  if (!v || typeof v !== 'object') return false
  const r = v as Record<string, unknown>
  const symbol = r.symbolOfTheYear as Record<string, unknown> | undefined
  const dream = r.dreamOfTheYear as Record<string, unknown> | undefined
  return (
    Array.isArray(r.themes) &&
    r.themes.length > 0 &&
    r.themes.every(isString) &&
    !!symbol &&
    isString(symbol.symbol) &&
    isString(symbol.meaning) &&
    isString(r.emotionalArc) &&
    !!dream &&
    isString(dream.title) &&
    isString(dream.why) &&
    isString(r.narrative)
  )
}

function parseRecap(raw: string): YearRecap | null {
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start === -1 || end <= start) return null
  try {
    const parsed: unknown = JSON.parse(raw.slice(start, end + 1))
    return isYearRecap(parsed) ? parsed : null
  } catch {
    return null
  }
}

export default async function handler(req: Request, _context: Context) {
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  try {
    const body = (await req.json()) as { dreams?: unknown }
    const dreams = Array.isArray(body.dreams) ? body.dreams.filter(isDream) : []

    if (dreams.length === 0) {
      return json({ error: 'At least one dream is required' }, 400)
    }

    const recent = [...dreams]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-MAX_DREAMS)

    const list = recent
      .map(d => `${d.date} - ${d.title || 'Untitled'}: ${d.text.slice(0, MAX_TEXT_CHARS)}`)
      .join('\n\n')

    const anthropic = new Anthropic()

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-5-5',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Here are my dreams from this year, oldest first:\n\n${list}`,
        },
      ],
    })

    // The reply can start with a thinking block, so collect every text block.
    const raw = message.content
      .map(block => (block.type === 'text' ? block.text : ''))
      .join('')
    const recap = parseRecap(raw)

    if (!recap) {
      return json({ error: 'Could not read the recap' }, 502)
    }

    return json(recap, 200)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'AI Gateway error'
    return json({ error: msg }, 500)
  }
}
