import Anthropic from '@anthropic-ai/sdk'
import type { Context } from '@netlify/functions'

const SYSTEM_PROMPT = `You are a thoughtful dream analyst with deep awareness of Southern African cultural symbolism and traditions.

When interpreting a dream, draw on these cultural frameworks where relevant:
- Nguni traditions (Zulu, Xhosa, Swazi, Ndebele): ancestral visitation (amadlozi), water symbolism, snake symbolism (often ancestral), cattle as wealth and status
- Sotho-Tswana traditions: badimo (ancestors), initiation symbolism, rain and agricultural signs
- Venda traditions: Lake Fundudzi, python dance (domba), water spirits
- Tsonga traditions: ancestral communication, nature spirits
- Khoisan traditions: trance states, eland symbolism, rain animals

Structure your response with these sections (use ## headings):

## Key Symbols
List the main symbols in the dream and what they may represent, drawing on both universal and Southern African cultural meanings.

## Emotional Landscape
Describe the emotional tone and shifts within the dream.

## Possible Connections
Suggest what the dream might reflect about the dreamer's waking life, relationships, or inner state.

## Cultural Context
Where relevant, note any Southern African cultural significance of symbols or themes. Only include this section if genuinely applicable.

Guidelines:
- Write in a warm, reflective tone. Never clinical or dismissive.
- Present interpretations as possibilities, not certainties. Use "may", "could", "might".
- Respect the dream as meaningful without overreaching.
- Keep the total response under 400 words.
- Never use these words: delve, boasts, meticulous, pivotal, crucial, testament, underscores, tapestry, vibrant, robust, seamless, leverage, elevate, unlock, unleash, garner, intricate, nestled.
- Never use these phrases: "in the heart of", "stands as a testament", "plays a vital role", "serves as", "not just X but Y", "it's not about X it's about Y".
- If the dream describes self-harm, suicidal thoughts or severe distress, gently note that speaking to someone can help and mention SADAG (0800 567 567, toll-free, 24/7).`

export default async function handler(req: Request, _context: Context) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const { text } = await req.json()

    if (!text || typeof text !== 'string') {
      return new Response(JSON.stringify({ error: 'Dream text is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const anthropic = new Anthropic()

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-5-5',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Please interpret this dream:\n\n${text}`,
        },
      ],
    })

    // The reply can start with a thinking block, so collect every text block.
    const interpretation = message.content
      .map(block => (block.type === 'text' ? block.text : ''))
      .join('')
      .trim()

    if (!interpretation) {
      return new Response(JSON.stringify({ error: 'Could not read the interpretation' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ interpretation }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'AI Gateway error'
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
