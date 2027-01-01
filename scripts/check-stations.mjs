// Run locally against the project's CC BY 4.0 source (no requests at runtime).
// https://download.geonames.org/export/dump/cities500.zip
// node scripts/check-stations.mjs path/to/cities500.zip [report.json]
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { unzipSync, strFromU8 } from 'fflate'
import assert from 'node:assert/strict'

const [zipPath, output] = process.argv.slice(2)
assert(zipPath, 'Provide a local GeoNames cities500.zip file.')
const raw = await readFile(zipPath)
const data = unzipSync(raw, { filter: (f) => f.name === 'cities500.txt' })['cities500.txt']
assert(data, 'No cities500.txt found')
const stations = JSON.parse(await readFile(new URL('../src/data/stations.json', import.meta.url), 'utf8'))
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}]/gu, '')
const latLon = (lat, lon) => Number(lat) + ',' + Number(lon)
const pins = new Map(stations.map(([id, name, en, lat, lon]) => [latLon(lat, lon), { id, name, en, lat, lon }]))
assert.equal(pins.size, stations.length, 'duplicate station coordinates')
const matched = new Map()
// The full extract is large. Only retain the records used by this game.
for (const row of strFromU8(data).split('\n')) {
  const [gid, local, ascii, aliases, lat, lng, kind, feature, area, , admin] = row.split('\t')
  if (kind !== 'P') continue
  const c = pins.get(latLon(lat, lng))
  if (!c) continue
  const names = new Set([local, ascii, ...aliases.split(',')].map(normalize))
  // S01-03 uses Rongcheng, documented in public/NOTICE.txt.
  const english = c.en.split(' · ').at(-1).split(',')[0]
  const candidates = [english, c.name.split('·')[0]]
  const nameMatched = candidates.find((v) => names.has(normalize(v)))
  if (!nameMatched) continue
  assert(!matched.has(c.id), 'multiple gazetteer records for ' + c.id)
  matched.set(c.id, { ...c, geonameId: Number(gid), place: local, feature, area, admin, nameMatched })
}
const missing = stations.filter(([id]) => !matched.has(id))
assert.deepEqual(
  missing,
  [],
  'Review name or coordinates against the source. Never silently relocate an existing station.'
)
assert.equal(new Set([...matched.values()].map((c) => c.geonameId)).size, stations.length)
const areas = JSON.parse(await readFile(new URL('../src/data/areas.json', import.meta.url), 'utf8'))
const checked = new Set()
for (const [code, { name, ids }] of Object.entries(areas)) {
  assert(name && ids.length, code)
  for (const id of ids) {
    assert(!checked.has(id), 'duplicate area ' + id)
    assert.equal(matched.get(id)?.area, code, 'area mismatch ' + id)
    checked.add(id)
  }
}
assert.equal(checked.size, stations.length)
console.log('✓', checked.size, 'station country/territory codes match', Object.keys(areas).length, 'areas')
const report = {
  source: 'https://download.geonames.org/export/dump/cities500.zip',
  license: 'https://creativecommons.org/licenses/by/4.0/',
  publisher: 'GeoNames',
  sha256: createHash('sha256').update(raw).digest('hex'),
  stations: stations.map(([id]) => matched.get(id))
}
if (output) await writeFile(output, JSON.stringify(report, null, 2) + '\n')
console.log('✓', matched.size, 'distinct named locations match both coordinates')
console.log(report.stations.find((c) => c.id === 'S14-01'))
