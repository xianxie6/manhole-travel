import type { City, Theme } from '../../game/network'

// Architecture is expressed as building types, not as a flag on an otherwise
// identical block. Named places override the family of the surrounding region.
export type Type =
  | 'bund'
  | 'timber'
  | 'machiya'
  | 'veranda'
  | 'deco'
  | 'loft'
  | 'terrace'
  | 'mansard'
  | 'medina'
  | 'portico'
  | 'chalet'
  | 'harbour'
  | 'colonial'
const exceptions: Record<string, Type> = {
  上海: 'bund',
  北京: 'timber',
  苏州: 'timber',
  杭州: 'timber',
  广州: 'veranda',
  厦门: 'veranda',
  澳门: 'colonial',
  香港: 'deco',
  青岛: 'terrace',
  哈尔滨: 'mansard',
  东京: 'machiya',
  京都: 'machiya',
  大阪: 'machiya',
  春日部: 'machiya',
  奈良: 'machiya',
  横滨: 'machiya',
  神户: 'machiya',
  札幌: 'machiya',
  名古屋: 'machiya',
  新加坡: 'veranda',
  曼谷: 'veranda',
  孟买: 'portico',
  迪拜: 'medina',
  开罗: 'medina',
  开普敦: 'harbour',
  莫斯科: 'mansard',
  伦敦: 'terrace',
  巴黎: 'mansard',
  威尼斯: 'portico',
  维也纳: 'mansard',
  柏林: 'terrace',
  天津: 'terrace',
  大连: 'terrace',
  沈阳: 'terrace',
  济南: 'timber',
  秦皇岛: 'harbour',
  南京: 'timber',
  扬州: 'timber',
  绍兴: 'timber',
  无锡: 'timber',
  景德镇: 'timber',
  福州: 'veranda',
  泉州: 'veranda',
  台北: 'veranda',
  宁波: 'bund',
  武汉: 'bund',
  西安: 'timber',
  兰州: 'timber',
  大理: 'timber',
  丽江: 'timber',
  成都: 'timber',
  重庆: 'deco',
  敦煌: 'medina',
  嘉峪关: 'medina',
  喀什: 'medina',
  伊宁: 'medina',
  乌鲁木齐: 'medina',
  拉萨: 'chalet',
  日喀则: 'chalet',
  林芝: 'chalet',
  鹿特丹: 'deco',
  阿姆斯特丹: 'terrace',
  布鲁日: 'terrace',
  汉堡: 'loft',
  不来梅: 'terrace',
  科隆: 'mansard',
  斯德哥尔摩: 'harbour',
  卑尔根: 'harbour',
  奥斯陆: 'harbour',
  布拉格: 'mansard',
  德累斯顿: 'mansard',
  雅典: 'portico',
  圣彼得堡: 'mansard',
  马拉喀什: 'medina',
  加德满都: 'timber',
  博克拉: 'chalet',
  廷布: 'timber',
  大吉岭: 'chalet',
  河内: 'colonial',
  会安: 'veranda',
  雅加达: 'deco',
  马尼拉: 'colonial',
  吉隆坡: 'deco',
  伊斯坦布尔: 'portico',
  纽约: 'loft',
  波士顿: 'terrace',
  芝加哥: 'loft',
  旧金山: 'harbour',
  温哥华: 'chalet',
  洛杉矶: 'deco',
  墨西哥城: 'colonial',
  里约热内卢: 'colonial',
  布宜诺斯艾利斯: 'colonial',
  悉尼: 'harbour',
  利马: 'colonial'
}
const byStyle: Record<Theme, Type> = {
  canal: 'timber',
  lake: 'timber',
  skyline: 'deco',
  stone: 'mansard',
  sun: 'medina',
  port: 'harbour',
  garden: 'veranda',
  alpine: 'chalet'
}
const surrounds: Partial<Record<number, Type>> = {
  4: 'veranda',
  5: 'portico',
  6: 'medina',
  7: 'mansard',
  8: 'chalet',
  9: 'portico',
  10: 'terrace',
  11: 'harbour',
  12: 'loft',
  13: 'colonial',
  14: 'colonial',
  15: 'medina',
  16: 'veranda',
  17: 'harbour'
}
export function buildingType(city: City): Type {
  if (exceptions[city.name]) return exceptions[city.name]
  const n = city.i % 30
  if (city.region === 3 && n < 20) return ['千叶', '福冈', '神户'].includes(city.name) ? 'deco' : 'machiya'
  if (city.region === 7 && n < 15) return ['牛津', '剑桥', '巴斯'].includes(city.name) ? 'mansard' : 'terrace'
  if (city.region === 11 && [2, 3, 4, 19, 20, 21, 24, 25, 26, 27].includes(n)) return 'chalet'
  if (city.region === 11 && n >= 12 && n <= 18) return 'deco'
  if (city.region === 12 && [2, 3, 4, 8, 22].includes(n)) return 'mansard'
  if (city.region === 12 && [15, 16, 17, 18, 28].includes(n)) return 'deco'
  if (city.region === 17 && n >= 15 && n < 25) return n >= 17 && n <= 20 ? 'chalet' : 'terrace'
  if (city.region === 14 && [1, 2, 7, 9, 15, 26].includes(n)) return 'deco'
  return surrounds[city.region] ?? byStyle[city.style]
}
export const plaster: Record<Type, number[]> = {
  bund: [0xe3c9a4, 0xc4b8a9, 0xdec9af, 0xbeaa93],
  timber: [0xeadfc9, 0xc2bba9, 0xf0ebe1, 0xb6b5ae],
  machiya: [0xad9476, 0x817567, 0x423f3c, 0xddc8a1],
  veranda: [0xe3e2c1, 0x98b3a6, 0xefd79e, 0xcca598],
  deco: [0xe9dac7, 0xcaa376, 0xa7b9ad, 0xede1b9],
  loft: [0x9c6750, 0x957060, 0x996553, 0xad886c],
  terrace: [0x9c6046, 0xa0764d, 0x973f36, 0x8c5c48],
  mansard: [0xe3c9a3, 0xd7cfbd, 0xd9c29c, 0xb9ae96],
  medina: [0xcd9c68, 0xefcc92, 0xdea57d, 0xebb781],
  portico: [0xdeb481, 0xc48363, 0xf7d7a5, 0xd69271],
  chalet: [0xe6dccb, 0xc9ae89, 0x856450, 0xd7bf98],
  harbour: [0xb4cbc2, 0xc8d3c6, 0x99aab1, 0xedd9b0],
  colonial: [0xc27657, 0xd98d4b, 0xb45c48, 0xe2b26a, 0x6e9f9a]
}
const shopSigns: Record<string, string[]> = {
  上海: ['江畔烘焙', '浦江书局', '晚晴花房', '永安钟表'],
  北京: ['饼铺', '书斋', '花市', '修表'],
  巴黎: ['PAIN', 'LIVRES', 'FLEURS', 'HORLOGERIE'],
  维也纳: ['BACKSTUBE', 'BÜCHER', 'BLUMEN', 'UHREN'],
  莫斯科: ['ХЛЕБ', 'КНИГИ', 'ЦВЕТЫ', 'ЧАСЫ'],
  威尼斯: ['PANE', 'LIBRI', 'FIORI', 'OROLOGI'],
  里约热内卢: ['PÃO', 'LIVROS', 'FLORES', 'RELÓGIOS'],
  开罗: ['مخبز', 'مكتبة', 'زهور', 'ساعات'],
  迪拜: ['مخبز', 'مكتبة', 'زهور', 'ساعات']
}
const signboards = {
  zh: ['饼屋', '书房', '花铺', '修表社'],
  ja: ['パン', '古書', '花屋', '時計店'],
  ko: ['빵집', '서점', '꽃집', '시계점'],
  nl: ['BAKKER', 'BOEKEN', 'BLOEMEN', 'KLOKKEN'],
  en: ['BAKERY', 'BOOKS', 'FLORA', 'CLOCKS'],
  es: ['PAN', 'LIBROS', 'FLORES', 'RELOJES'],
  it: shopSigns.威尼斯,
  fr: shopSigns.巴黎,
  de: shopSigns.维也纳,
  ru: shopSigns.莫斯科,
  ar: shopSigns.开罗,
  pt: shopSigns.里约热内卢
}
function shopLanguage(c: City): keyof typeof signboards {
  const n = c.i % 30
  switch (c.region) {
    case 0:
    case 1:
    case 2:
      return 'zh'
    case 3:
      return n < 20 ? 'ja' : n < 29 ? 'ko' : 'en'
    case 6:
      if (n < 10 || (n >= 12 && n < 15)) return 'ar'
      break
    case 7:
      if (n >= 15) return (n >= 25 && n <= 27) || n === 29 ? 'nl' : 'fr'
      break
    case 8:
      if (n === 11 || n === 14) return 'fr'
      if (n < 18) return 'de'
      break
    case 9:
      if (n < 24) return n < 10 ? 'it' : n < 20 ? 'es' : 'pt'
      if (n === 24) return 'fr'
      break
    case 10:
      if (n < 5) return 'ru'
      break
    case 12:
      if (n === 2 || n === 3) return 'fr'
      break
    case 13:
      if ((n < 22 && n !== 12) || n === 25 || n === 26) return 'es'
      if (n === 27) return 'fr'
      break
    case 14:
      return n < 10 ? 'pt' : 'es'
    case 15:
      if (n < 15) return 'ar'
      break
    case 16:
      if (n === 8 || n === 25) return 'pt'
      if (n >= 26) return 'fr'
      break
    case 17:
      if (n === 27 || n === 28) return 'fr'
      break
  }
  return 'en'
}
export function sign(city: City, slot: number) {
  return (shopSigns[city.name] ?? signboards[shopLanguage(city)])[slot]
}
export const business = (c: City, i: number) => (c.i * 3 + i + Math.floor(i / 4)) % 4
export const paintedWood = (t: Type) => t === 'machiya' || t === 'timber' || t === 'chalet'
export const redBrick = (t: Type) => t === 'loft' || t === 'terrace'
