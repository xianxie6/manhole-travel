/** A letter travels independently of the five local stops and their repair scores. */
const chapters = ['waiting', 'sealed', 'landed', 'reading', 'reply', 'echo', 'signed'] as const
export type Chapter = (typeof chapters)[number]
export type Letter = { trip: number; chapter: Chapter; bells: number; lastBell?: number }
export const blankLetter = (): Letter => ({ trip: 0, chapter: 'waiting', bells: 0 })
export const inBag = (m: Letter) => m.chapter === 'sealed' || m.chapter === 'landed'
export const atLake = (m: Letter) => ['landed', 'reading', 'reply'].includes(m.chapter)
export const postmarked = (m: Letter) => m.chapter === 'signed' || m.trip > 0
export const bellCount = (m: Letter) => (m.bells & 1) + ((m.bells >> 1) & 1) + ((m.bells >> 2) & 1)
export const bells = ['breeze', 'ripple', 'dusk'] as const
export const nextBell = (m: Letter) => bells.find((_, i) => !(m.bells & (1 << i)))
export function step(m: Letter, to: Chapter) {
  if (chapters.indexOf(to) !== chapters.indexOf(m.chapter) + 1) return false
  if (to === 'echo' && m.bells !== 7) return false
  m.chapter = to
  if (to === 'signed') delete m.lastBell
  return true
}
export function ring(m: Letter, i: number) {
  if (m.chapter !== 'reply' || !Number.isInteger(i) || i < 0 || i > 2 || m.bells & (1 << i)) return false
  m.bells |= 1 << i
  if (m.bells === 7) {
    m.lastBell = i
    step(m, 'echo')
  }
  return true
}
export function retell(m: Letter) {
  if (m.chapter !== 'signed') return false
  m.trip++
  m.bells = 0
  delete m.lastBell
  m.chapter = 'waiting'
  return true
}
export function readLetter(data: Partial<Letter> | null | undefined, visited: boolean, open: boolean): Letter {
  const m = blankLetter()
  if (!data?.chapter || !chapters.includes(data.chapter)) return m
  if (Number.isSafeInteger(data.trip) && data.trip! > 0 && data.trip! < 1000000) m.trip = data.trip!
  m.chapter = data.chapter
  if (!visited && atLake(m)) m.chapter = 'sealed'
  if (!open && chapters.indexOf(m.chapter) >= 3) m.chapter = visited ? 'landed' : 'sealed'
  if (m.chapter === 'reply' && Number.isInteger(data.bells) && data.bells! >= 0 && data.bells! <= 7) {
    m.bells = data.bells!
    if (m.bells === 7) m.chapter = 'echo'
  }
  if (m.chapter === 'echo' || m.chapter === 'signed') m.bells = 7
  if (m.chapter === 'echo') m.lastBell = data.lastBell === 0 || data.lastBell === 1 ? data.lastBell : 2
  return m
}
// A replay starts a new generation so merging against the last disk save
// cannot finish the new delivery prematurely. Keep earned stamps and scores.
export function mergeLetter(m: Letter, incoming: Letter) {
  if (incoming.trip < m.trip) return
  if (incoming.trip > m.trip) {
    delete m.lastBell
    Object.assign(m, incoming)
    return
  }
  if (chapters.indexOf(m.chapter) < chapters.indexOf(incoming.chapter)) m.chapter = incoming.chapter
  m.bells |= incoming.bells
  if (m.chapter === 'reply' && m.bells === 7) m.chapter = 'echo'
  if (m.chapter === 'echo') m.lastBell ??= incoming.lastBell ?? 2
  else delete m.lastBell
}

export type Shot = 'accept' | 'handoff' | 'send' | 'answer'
export const shotLength: Record<Shot, number> = { accept: 2.08, handoff: 3.57, send: 3.8, answer: 6.8 }
export function letterLabel(m: Letter) {
  switch (m.chapter) {
    case 'waiting':
      return '苏州 → 杭州'
    case 'sealed':
      return '带信去杭州'
    case 'landed':
      return '去找小白'
    case 'reading':
      return '拆信'
    case 'reply':
      return '湖边铜铃 ' + bellCount(m) + '/3'
    case 'echo':
      return '听回音'
    case 'signed':
      return '查看纪念邮戳'
  }
}
