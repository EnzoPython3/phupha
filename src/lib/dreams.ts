export interface Dream {
  id: string
  date: string
  title: string
  text: string
  interpretation?: string
  createdAt: number
}

export const IMPORT_PREFIX = 'amaphupho-'
const DEMO_PREFIX = 'demo-'

// Dreams the person typed stay in localStorage. Imported and sample dreams live in
// sessionStorage, so they disappear when the tab closes.
const STORAGE_KEY = 'year-in-dreams'

export function isImported(dream: Dream): boolean {
  return dream.id.startsWith(IMPORT_PREFIX)
}

export function isSample(dream: Dream): boolean {
  return dream.id.startsWith(DEMO_PREFIX)
}

function isTemporary(dream: Dream): boolean {
  return isImported(dream) || isSample(dream)
}

function read(storage: Storage): Dream[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? (parsed as Dream[]) : []
  } catch {
    return []
  }
}

// Newest first.
export function getDreams(): Dream[] {
  return [...read(sessionStorage), ...read(localStorage)].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt
  )
}

export function saveDreams(dreams: Dream[]) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(dreams.filter(isTemporary)))
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dreams.filter(d => !isTemporary(d))))
}

// Earlier versions kept samples and imported dreams in localStorage. Remove them.
export function clearOldStorage() {
  const kept = read(localStorage)
  if (kept.some(isTemporary)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(kept.filter(d => !isTemporary(d))))
  }
  localStorage.removeItem('year-in-dreams-seeded')
}

export function getDream(id: string): Dream | undefined {
  return getDreams().find(d => d.id === id)
}

export function addDream(title: string, text: string, date: string): Dream {
  const dream: Dream = {
    id: crypto.randomUUID(),
    date,
    title,
    text,
    createdAt: Date.now(),
  }
  const dreams = getDreams()
  dreams.unshift(dream)
  saveDreams(dreams)
  return dream
}

export function updateDream(id: string, updates: Partial<Dream>) {
  const dreams = getDreams()
  const idx = dreams.findIndex(d => d.id === id)
  if (idx === -1) return
  dreams[idx] = { ...dreams[idx], ...updates }
  saveDreams(dreams)
}

export function deleteDream(id: string) {
  const dreams = getDreams().filter(d => d.id !== id)
  saveDreams(dreams)
}

export function loadSamples() {
  saveDreams([...DEMO_DREAMS, ...getDreams().filter(d => !isTemporary(d))])
}

// Removes imported and sample dreams. Dreams the person typed are kept.
export function clearTemporaryDreams() {
  saveDreams(getDreams().filter(d => !isTemporary(d)))
}

const DEMO_DREAMS: Dream[] = [
  {
    id: 'demo-01',
    date: '2026-01-15',
    title: 'The rising river',
    text: 'I was standing at the edge of a wide brown river that kept rising. The water was warm and muddy. My grandmother was on the other side, calling me to cross, but each time I stepped in the current pushed me back. I could hear singing from somewhere upstream.',
    createdAt: new Date('2026-01-15T08:00:00').getTime(),
  },
  {
    id: 'demo-02',
    date: '2026-02-08',
    title: 'Flying over the township',
    text: 'I was flying above the houses, low enough to see the corrugated roofs and washing lines. At first I was afraid of falling, but then I stretched my arms out and felt completely free. Children below pointed up at me and laughed. I flew towards the mountains in the distance.',
    createdAt: new Date('2026-02-08T08:00:00').getTime(),
  },
  {
    id: 'demo-03',
    date: '2026-03-22',
    title: 'The great snake',
    text: 'A huge green snake was coiled around the old tree in my yard. It wasn\'t threatening - it looked at me calmly with golden eyes. I felt that it was protecting something. When I reached out to touch it, it uncoiled slowly and slid into the earth, leaving a trail of light behind.',
    createdAt: new Date('2026-03-22T08:00:00').getTime(),
  },
  {
    id: 'demo-04',
    date: '2026-04-10',
    title: 'Back at school',
    text: 'I was sitting in my old primary school classroom, but I was my current age. The teacher was writing something on the board I couldn\'t read. Everyone else seemed to understand. I kept trying to copy the notes but my pen wouldn\'t write. The bell rang and everyone left, but I stayed behind.',
    createdAt: new Date('2026-04-10T08:00:00').getTime(),
  },
  {
    id: 'demo-05',
    date: '2026-05-03',
    title: 'Chased through the market',
    text: 'I was running through a busy market, knocking over stalls of fruit and fabric. Something was chasing me but I couldn\'t see what. The market lanes kept twisting and I ended up running in circles. Finally I ducked into a small dark shop and the owner hid me under a table. The thing passed by outside.',
    createdAt: new Date('2026-05-03T08:00:00').getTime(),
  },
  {
    id: 'demo-06',
    date: '2026-06-18',
    title: 'My grandfather\'s visit',
    text: 'My late grandfather was sitting at the kitchen table eating pap and vleis like he used to. He looked healthy and young. He told me not to worry so much and to look after the family. When I tried to hug him he smiled and said he had to go. I woke up with tears on my face.',
    createdAt: new Date('2026-06-18T08:00:00').getTime(),
  },
  {
    id: 'demo-07',
    date: '2026-07-25',
    title: 'The ocean at night',
    text: 'I was standing on a dark beach watching enormous waves crash under a full moon. The water was black and silver. I walked into the ocean up to my waist and felt completely calm, even though the waves were towering above me. Under the water I could see lights, like a city far below.',
    createdAt: new Date('2026-07-25T08:00:00').getTime(),
  },
  {
    id: 'demo-08',
    date: '2026-08-12',
    title: 'The white bird',
    text: 'A large white bird landed on my windowsill and stared at me. It had a message tied to its leg but I couldn\'t untie the knot. The bird was patient, waiting for me. When I finally got the message loose, the paper was blank. The bird flew away towards the sunrise.',
    createdAt: new Date('2026-08-12T08:00:00').getTime(),
  },
  {
    id: 'demo-09',
    date: '2026-09-05',
    title: 'The wedding celebration',
    text: 'I was at a huge wedding but I didn\'t recognise the bride or groom. The music was loud and everyone was dancing. I was wearing clothes I\'d never seen before - beautiful beaded garments. An elder took my hand and led me to dance in the centre of the circle. I felt like I belonged.',
    createdAt: new Date('2026-09-05T08:00:00').getTime(),
  },
  {
    id: 'demo-10',
    date: '2026-10-20',
    title: 'Lost in the building',
    text: 'I was in a massive office building with endless corridors. I had an important meeting but couldn\'t find the room. Every door I opened led to another corridor. The lights kept flickering. I could hear people working behind the walls but every room I entered was empty.',
    createdAt: new Date('2026-10-20T08:00:00').getTime(),
  },
  {
    id: 'demo-11',
    date: '2026-11-08',
    title: 'The cattle on the hill',
    text: 'I was herding cattle across a green hillside at sunrise. The grass was wet with dew. One cow kept wandering off towards a cliff edge and I had to keep bringing it back. An old man appeared and told me the wandering cow was the most valuable one in the herd.',
    createdAt: new Date('2026-11-08T08:00:00').getTime(),
  },
  {
    id: 'demo-12',
    date: '2026-11-28',
    title: 'Rain through the roof',
    text: 'It was raining inside my house. Water poured through the ceiling but instead of damaging things, it made flowers grow from the floor. The whole house filled with bright wildflowers. My mother walked in and started picking them, filling her arms with colour. She said the house needed this.',
    createdAt: new Date('2026-11-28T08:00:00').getTime(),
  },
]
