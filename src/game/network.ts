import stations from '../data/stations.json'
import regions from '../data/regions.json'
import territories from '../data/areas.json'

export { regions }
export type Well = 'A' | 'B'
export type Fault = 0 | 1 | 2
export type Node = Well | Fault
export const FAULTS = ['套紧接环', '贴补裂缝', '接通水流'] as const
export const TRIO = ['上海', '苏州', '杭州']
export const HEROES = [
  '上海',
  '北京',
  '东京',
  '新加坡',
  '孟买',
  '迪拜',
  '开罗',
  '开普敦',
  '莫斯科',
  '伦敦',
  '巴黎',
  '纽约',
  '温哥华',
  '洛杉矶',
  '墨西哥城',
  '里约热内卢',
  '布宜诺斯艾利斯',
  '悉尼'
]
export const wells: Record<string, [string, string]> = {
  上海: ['滨江井', '弄堂井'],
  苏州: ['桥头井', '茶馆井'],
  杭州: ['湖堤井', '亭边井'],
  伦敦: ['钟楼井', '桥畔井'],
  巴黎: ['塞纳河井', '花市井'],
  东京: ['塔下井', '灯笼井'],
  北京: ['角楼井', '胡同井'],
  悉尼: ['歌剧院井', '码头井'],
  纽约: ['港湾井', '街角井'],
  孟买: ['拱门井', '花市井'],
  迪拜: ['高塔井', '沙洲井'],
  开普敦: ['钟楼井', '山麓井'],
  莫斯科: ['雪松井', '尖顶井'],
  温哥华: ['白帆井', '枫叶井'],
  洛杉矶: ['星台井', '棕榈井'],
  墨西哥城: ['金顶井', '彩巷井'],
  布宜诺斯艾利斯: ['探戈井', '彩窗井'],
  里约热内卢: ['山脚井', '海风井'],
  开罗: ['沙丘井', '市集井'],
  新加坡: ['滨海井', '花园井']
}
export type Theme = 'canal' | 'lake' | 'skyline' | 'stone' | 'sun' | 'port' | 'garden' | 'alpine'
const regionStyles: Theme[] = [
  'canal',
  'skyline',
  'garden',
  'skyline',
  'port',
  'sun',
  'sun',
  'stone',
  'alpine',
  'stone',
  'stone',
  'alpine',
  'skyline',
  'sun',
  'port',
  'sun',
  'port',
  'port'
]
const styles: Record<string, Theme> = {
  上海: 'skyline',
  苏州: 'canal',
  杭州: 'lake',
  东京: 'skyline',
  京都: 'canal',
  迪拜: 'skyline',
  蒙特利尔: 'stone',
  悉尼: 'port',
  雄安: 'garden',
  北京: 'canal',
  开普敦: 'port',
  孟买: 'port',
  温哥华: 'alpine',
  新加坡: 'skyline',
  马拉喀什: 'sun',
  莫斯科: 'stone',
  春日部: 'canal',
  墨西哥城: 'stone',
  布宜诺斯艾利斯: 'stone',
  洛杉矶: 'port',
  巴黎: 'stone',
  威尼斯: 'stone'
}
export type City = {
  id: string
  name: string
  en: string
  lat: number
  lng: number
  i: number
  region: number
  area: string
  country: string
  style: Theme
  art: string
  shaft: string
  lids: Record<Well, string>
}
// The atlas has 18 presentation regions. These are separate from GeoNames
// country/territory codes: for example, US and CA each span two regions.
const coverage = new Map<string, { area: string; country: string }>()
for (const [area, { name, ids }] of Object.entries(territories))
  for (const id of ids) {
    if (coverage.has(id)) throw new Error('Duplicate coverage for ' + id)
    coverage.set(id, { area, country: name })
  }
export const cities: City[] = stations.map((r, i) => {
  const name = String(r[1]),
    region = Math.floor(i / 30),
    style = styles[name] ?? regionStyles[region]
  const shaft = { canal: 3, lake: 3, skyline: 1, stone: 2, sun: 4, port: 1, garden: 3, alpine: 2 }[style]
  const pair =
    wells[name] ??
    (['port', 'skyline', 'stone', 'canal', 'lake'].includes(style)
      ? ['河畔井', '街心井']
      : ['广场井', '花园井'])
  const id = String(r[0])
  const place = coverage.get(id)
  if (!place) throw new Error('Missing coverage for ' + id)
  return {
    id,
    ...place,
    name,
    en: String(r[2]),
    lat: Number(r[3]),
    lng: Number(r[4]),
    i,
    region,
    style,
    art: HEROES.includes(name) || name === '杭州' ? String(r[0]) : name === '苏州' ? 'suzhou' : '',
    shaft: 'shaft' + shaft,
    lids: { A: pair[0], B: pair[1] }
  }
})
export const byName = Object.fromEntries(cities.map((c) => [c.name, c])) as Record<string, City>
export const byId = Object.fromEntries(cities.map((c) => [c.id, c])) as Record<string, City>
export const start = byName['上海']
const mainLinks: Record<string, [string, string]> = {
  上海: ['苏州', '杭州'],
  苏州: ['杭州', '上海'],
  杭州: ['上海', '苏州'],
  巴黎: ['伦敦', '里昂'],
  伦敦: ['巴黎', '牛津'],
  布宜诺斯艾利斯: ['利马', '蒙得维的亚'],
  利马: ['布宜诺斯艾利斯', '库斯科'],
  蒙得维的亚: ['布宜诺斯艾利斯', '圣地亚哥'],
  北京: ['雄安', '上海'],
  东京: ['春日部', '横滨'],
  新加坡: ['吉隆坡', '曼谷'],
  迪拜: ['阿布扎比', '孟买'],
  雄安: ['北京', '保定'],
  春日部: ['东京', '横滨'],
  里约热内卢: ['布宜诺斯艾利斯', '圣保罗'],
  纽约: ['蒙特利尔', '波士顿'],
  开罗: ['马拉喀什', '吉萨'],
  悉尼: ['墨尔本', '奥克兰'],
  温哥华: ['洛杉矶', '维多利亚'],
  洛杉矶: ['温哥华', '圣迭戈']
}
export function neighbors(c: City): [City, City] {
  return [cities[(c.i + 1) % cities.length], cities[(c.i - 1 + cities.length) % cities.length]]
}
// Preserve the original globe network and the authored international tours.
// The two signs at a local station are chosen separately.
export function atlasLinks(c: City): [City, City] {
  const pair = mainLinks[c.name]
  return pair ? [byName[pair[0]], byName[pair[1]]] : neighbors(c)
}

// Compare great-circle distances, including across the date line. These are
// geographic preferences for directions, not travel times in the game.
function proximity(a: City, b: City) {
  const rad = Math.PI / 180
  return (
    Math.sin(((a.lat - b.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((a.lng - b.lng) * rad) / 2) ** 2
  )
}
function localPair(c: City): [City, City] {
  const authored = mainLinks[c.name] ? atlasLinks(c) : []
  const nearby = (same: boolean) =>
    cities
      .filter((d) => d !== c && (d.area === c.area) === same)
      .map((d) => ({ city: d, distance: proximity(c, d) }))
      .sort((a, b) => a.distance - b.distance || a.city.i - b.city.i)
      .map((d) => d.city)
  const picks = new Set(authored.filter((d) => d.area === c.area))
  if (picks.size < 2)
    for (const d of nearby(true)) {
      if (picks.size === 2) break
      picks.add(d)
    }
  if (picks.size < 2) {
    for (const d of authored) picks.add(d)
    if (picks.size < 2) for (const d of nearby(false).slice(0, 2)) picks.add(d)
  }
  const [a, b] = picks
  return [a, b]
}
const directions = cities.map(localPair)
export function exits(c: City, waypoint?: City): [City, City] {
  const [a, b] = directions[c.i]
  return waypoint && waypoint !== c && waypoint !== a ? [waypoint, a] : [a, b]
}
export function distance(a: City, b: City) {
  if (a === b) return 0
  if (a.name === '布宜诺斯艾利斯' || b.name === '布宜诺斯艾利斯') {
    const other = a.name === '布宜诺斯艾利斯' ? b.name : a.name
    if (other === '利马') return 338
    if (other === '蒙得维的亚') return 418
  }
  if (TRIO.includes(a.name) && TRIO.includes(b.name)) return a.name === '苏州' || b.name === '苏州' ? 372 : 414
  return 368 + (((a.i + 1) * (b.i + 1)) % 73) + (a.region === b.region ? 0 : 46)
}
export function estimate(a: City, b: City) {
  const v = a.name === '布宜诺斯艾利斯' ? (b.name === '利马' ? 21 : b.name === '蒙得维的亚' ? 13 : 16) : 16
  return Math.ceil(distance(a, b) / v + 1)
}
const normalizeQuery = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s'’·.,，-]/g, '')
const index = cities.map((city) => ({
  city,
  fields: [city.name, city.en, city.id].map(normalizeQuery)
}))
export function search(query: string, region: number) {
  const q = normalizeQuery(query)
  if (!q) return cities.filter((c) => region < 0 || c.region === region)
  // Prefer the station itself (柏林 before 都柏林). Never let a match
  // straddle fields, e.g. ReciFE + S15-05 used to match the city "Fes".
  const exact: City[] = [],
    partial: City[] = []
  for (const { city, fields } of index) {
    if (fields.includes(q)) exact.push(city)
    else if (fields.some((field) => field.includes(q))) partial.push(city)
  }
  return [...exact, ...partial]
}
export function localName(c: City, n: Node) {
  return typeof n === 'number' ? (c.name === '巴黎' && n === 0 ? '闸船清淤' : FAULTS[n]) : c.lids[n] + ' ' + n
}
export const storyText: Record<string, string[]> = {
  上海: [
    '滨江的喷泉今天没开。',
    '喷口滴下了第一颗水珠。',
    '踩上发亮的石板，喷泉会跟着脚步跳舞。',
    '沿江踩亮三块石板，穿过水拱门。'
  ],
  苏州: [
    '纸船卡在桥下，橘猫还在等。',
    '桥洞里漾开了涟漪。',
    '纸船漂出来了，去桥边找橘猫吧。',
    '到河边招呼橘猫，陪它坐纸船过桥。'
  ],
  杭州: [
    '水车停了，湖边的铜铃也不响了。',
    '水车轻轻晃了一下。',
    '水车转起来了，去湖边敲响铜铃。',
    '风吹过湖面，整排铜铃会奏出旋律。'
  ],
  马拉喀什: [
    '古渠里只剩几块干石头。',
    '第一股水正顺着井壁淌下来。',
    '古渠重新通水，岸边的喷泉也醒了。',
    '踩亮三块石板，让水拱门升起。'
  ],
  巴黎: ['一只鸽子站上了井盖。', '喷泉底下咕嘟一声。', '河边的喷泉醒了，走近看看。', '去河畔踩亮三处水花。']
}
export function story(c: City, n: number) {
  return (storyText[c.name] ?? [
    '水压还不够，街角的喷泉安静着。',
    '石板缝里冒出了水花。',
    '街角喷泉开始喷水了，试着踩上石板。',
    '踩亮三块石板，让水拱门升起来。'
  ])[n]
}
