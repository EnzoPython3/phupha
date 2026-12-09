export async function interpretDream(text: string): Promise<string> {
  const res = await fetch('/api/interpret', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Failed to interpret dream')
  }
  const data = await res.json()
  return data.interpretation
}

export interface YearRecapData {
  themes: string[]
  symbolOfTheYear: { symbol: string; meaning: string }
  emotionalArc: string
  dreamOfTheYear: { title: string; why: string }
  narrative: string
}

export async function getYearRecap(
  dreams: { date: string; title: string; text: string }[]
): Promise<YearRecapData> {
  const res = await fetch('/api/year-recap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dreams }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Failed to generate year recap')
  }
  return res.json()
}
