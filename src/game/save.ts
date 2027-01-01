import { byId, byName, TRIO, type City, type Fault, type Well } from './network'
import { blankLetter, mergeLetter, readLetter, type Letter } from './letter'
export const SAVE_KEY = 'manhole:travel:1'
export type Score = 0 | 50 | 60
export type RecordBook = { best: [Score, Score, Score]; seen: Well[]; walked: Well[]; story: boolean }
export type Settings = {
  mute: boolean
  gentle: boolean
  slow: boolean
  quality: 'auto' | 'low' | 'high'
  music: boolean
}
export type Save = {
  version: 1
  marks: number[]
  letter: Letter
  last?: { city: string; well: Well; ground: boolean }
  cities: Record<string, RecordBook>
  settings: Settings
  waypoint?: string
  waypointFrom?: string
}
export function newBook(): RecordBook {
  return { best: [0, 0, 0], seen: [], walked: [], story: false }
}
export const total = (book: RecordBook) => book.best.reduce<number>((sum, n) => sum + n, 0)
export const fixed = (book: RecordBook) => book.best.filter(Boolean).length
export const unlocked = (book: RecordBook) => total(book) >= 100
export function award(book: RecordBook, fault: Fault, precise: boolean) {
  const old = book.best[fault],
    points = precise ? 60 : 50,
    wasOpen = unlocked(book)
  if (old < points) book.best[fault] = points
  return { delta: book.best[fault] - old, opened: !wasOpen && unlocked(book), first: old === 0, precise }
}
export function parseSave(value: string | null, reduced = false): Save {
  const result: Save = {
    version: 1,
    marks: [],
    letter: blankLetter(),
    cities: {},
    settings: { mute: false, gentle: reduced, slow: false, quality: 'auto', music: true }
  }
  if (!value) return result
  try {
    const data = JSON.parse(value)
    if (data?.version !== 1) return result
    if (Array.isArray(data.marks)) result.marks = [0, 1, 2].filter((i) => data.marks.includes(i))
    for (const id of Object.keys(data.cities ?? {})) {
      if (!Object.hasOwn(byId, id)) continue
      const rec = data.cities[id]
      if (!Array.isArray(rec?.best)) continue
      const book = newBook()
      for (const i of [0, 1, 2]) {
        const v = rec?.best?.[i]
        book.best[i] = v === 50 || v === 60 ? v : 0
      }
      for (const w of ['A', 'B'] as const) {
        if (Array.isArray(rec?.seen) && rec.seen.includes(w)) book.seen.push(w)
        if (unlocked(book) && Array.isArray(rec?.walked) && rec.walked.includes(w)) book.walked.push(w)
      }
      book.story = unlocked(book) && rec?.story === true
      result.cities[id] = book
    }
    for (const key of ['mute', 'gentle', 'slow', 'music'] as const)
      if (typeof data.settings?.[key] === 'boolean') result.settings[key] = data.settings[key]
    if (['high', 'low', 'auto'].includes(data.settings?.quality))
      result.settings.quality = data.settings.quality
    const hz = result.cities[byName.杭州.id]
    if (result.cities[byName.苏州.id]) result.letter = readLetter(data.letter, !!hz, !!hz && unlocked(hz))
    const id = data.last?.city
    if (typeof id === 'string' && Object.hasOwn(result.cities, id))
      result.last = {
        city: id,
        well: data.last.well === 'B' ? 'B' : 'A',
        ground: unlocked(result.cities[id]) && data.last.ground === true
      }
    if (typeof data.waypoint === 'string' && Object.hasOwn(byId, data.waypoint)) {
      // Old saves only knew the last visited well. Never apply an unscoped
      // destination to every new starting city chosen on the globe.
      const origin = data.waypointFrom ?? result.last?.city
      if (typeof origin === 'string' && Object.hasOwn(result.cities, origin) && origin !== data.waypoint) {
        result.waypoint = data.waypoint
        result.waypointFrom = origin
      }
    }
  } catch {
    /* Stored data can be unavailable or partially written. */
  }
  return result
}
export class Journal {
  data: Save
  volatile = false
  constructor(
    private storage?: Pick<Storage, 'getItem' | 'setItem'>,
    reduced = false
  ) {
    let value = null
    if (!storage) this.volatile = true
    try {
      value = storage?.getItem(SAVE_KEY) ?? null
    } catch {
      this.volatile = true
    }
    this.data = parseSave(value, reduced)
  }
  /** Union travel stamps and best results without replacing references held by a live task. */
  private merge(progress: Save) {
    for (const [id, rec] of Object.entries(progress.cities)) {
      const local = (this.data.cities[id] ??= newBook())
      for (const i of [0, 1, 2]) {
        if (rec.best[i] > local.best[i]) local.best[i] = rec.best[i]
      }
      for (const w of rec.seen) if (!local.seen.includes(w)) local.seen.push(w)
      for (const w of rec.walked) if (!local.walked.includes(w)) local.walked.push(w)
      local.story ||= rec.story
    }
    for (const mark of progress.marks) if (!this.data.marks.includes(mark)) this.data.marks.push(mark)
    mergeLetter(this.data.letter, progress.letter)
    this.data.marks.sort()
    this.data.last ??= progress.last
  }
  importFile(text: string) {
    const other = parseSave(text)
    if (!Object.keys(other.cities).length) return false
    this.merge(other)
    this.commit()
    return true
  }
  commit() {
    try {
      const current = this.storage?.getItem(SAVE_KEY)
      if (current) this.merge(parseSave(current))
      this.storage?.setItem(SAVE_KEY, JSON.stringify(this.data))
    } catch {
      this.volatile = true
    }
  }
  book(city: City) {
    return this.data.cities[city.id] ?? newBook()
  }
  pin(city: City, destination: City) {
    this.data.waypoint = destination.id
    this.data.waypointFrom = city.id
    this.commit()
  }
  waypointAt(city: City) {
    return this.data.waypoint && this.data.waypointFrom === city.id ? byId[this.data.waypoint] : undefined
  }
  safe(city: City, well: Well, ground = false, via?: City) {
    this.data.cities[city.id] ??= newBook()
    this.data.last = { city: city.id, well, ground }
    if (this.data.waypoint === city.id) {
      delete this.data.waypoint
      delete this.data.waypointFrom
    } else if (via && this.waypointAt(via)) {
      // A marker set while already riding is for the next main well.
      this.data.waypointFrom = city.id
    }
    this.commit()
  }
  stats() {
    const books = Object.values(this.data.cities)
    return {
      score: books.reduce((s, r) => s + total(r), 0),
      open: books.filter(unlocked).length,
      visits: books.length,
      peek: books.reduce((s, r) => s + r.seen.length, 0),
      repaired: books.reduce((s, r) => s + fixed(r), 0)
    }
  }
  trio() {
    const books = TRIO.map((name) => this.book(byName[name]))
    return { open: books.filter(unlocked).length, score: books.reduce((sum, b) => sum + total(b), 0) }
  }
}
