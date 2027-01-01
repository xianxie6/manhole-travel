import type { City, Theme } from '../../game/network'
import type { Travel } from '../../game/travel'

/** Architecture and colour of a reach. The first and last reaches belong to
 * their own city even when the player sets a custom destination on the map. */
export interface Region {
  family: Theme
  rock: number
  sky: number
  glow: number
  metal: number
  fog: number
  curve: number
}
function design(
  family: Theme,
  rock: number,
  sky: number,
  glow: number,
  metal: number,
  fog: number,
  curve: number
): Region {
  return { family, rock, sky, glow, metal, fog, curve }
}
export const regions: Record<Theme, Region> = {
  skyline: design('skyline', 0, 0x9fddff, 0xff973e, 0x818f9d, 0x405f73, 1),
  port: design('port', 0, 0x7de9ee, 0xff8028, 0x4b8b94, 0x275968, 1.13),
  alpine: design('alpine', 0.37, 0xb5dfff, 0xffb879, 0x849abd, 0x5d798d, 0.83),
  garden: design('garden', 0.79, 0xb7fbc8, 0xffba52, 0x6d9480, 0x435e4b, 1.12),
  canal: design('canal', 1, 0xa8e9eb, 0xff9948, 0x9e745d, 0x3d585b, 1.01),
  lake: design('lake', 0.24, 0x79ffed, 0xffb648, 0x507d7e, 0x3a676d, 0.8),
  stone: design('stone', 1, 0xc3e6ff, 0xff9339, 0xb88769, 0x524e4a, 0.93),
  sun: design('sun', 1, 0xffdda4, 0xff9338, 0xac7440, 0x875439, 1.04)
}
// Group the fictional tunnels by silhouette. Surface appearance remains independent.
const interiors = new Map<string, Theme>()
function assign(theme: Theme, names: string) {
  for (const name of names.trim().split(/\s+/)) interiors.set(name, theme)
}
assign(
  'skyline',
  `
  洛杉矶 圣何塞 圣保罗 约翰内斯堡 比勒陀利亚 圣地亚哥 孟买`
)
assign(
  'port',
  `
  青岛 横滨 马赛 汉堡 北海 大连 秦皇岛 烟台 威海 宁波 温州 泉州 厦门 高雄 釜山 海口 福冈 神户 仁川
  长崎 千叶 广岛 那霸 亚历山大 巴尔的摩 哈利法克斯 波士顿 迈阿密 坦帕 新奥尔良 西雅图 波特兰 旧金山 长滩
  圣迭戈 圣巴巴拉 维多利亚 檀香山 希洛 卑尔根 哥德堡 哥本哈根 不来梅 利物浦 贝尔法斯特 鹿特丹 那不勒斯
  巴勒莫 巴塞罗那 里斯本 海参崴 瓦伦西亚 格但斯克 伊斯坦布尔 伊兹密尔 金奈 科钦 吉大港 卡拉奇 科伦坡 马累
  贝鲁特 巴拿马城 科隆港 哈瓦那 拿骚 金斯敦 圣胡安 西班牙港 布里奇敦 卡萨布兰卡 丹吉尔 达喀尔 拉各斯
  阿克拉 阿比让`
)
assign(
  'lake',
  `
  无锡 武汉 长沙 南昌 济南 大理 昆明 西宁 伊宁 苏黎世 日内瓦 卢塞恩 洛桑 赫尔辛基 斯德哥尔摩 温尼伯
  多伦多 渥太华 芝加哥 底特律 克利夫兰 明尼阿波利斯 奥兰多 盐湖城 奥斯汀 萨克拉门托 乌代布尔 博克拉
  海得拉巴 伊斯兰堡 格拉纳达·尼加拉瓜 马那瓜 阿斯旺 河内 金边 暹粒 巴西利亚 门多萨 拉巴斯 内罗毕 坎帕拉
  基加利 卢萨卡 利文斯通 塔那那利佛 哈拉雷 堪培拉 皇后镇 罗托鲁瓦
  汉密尔顿`
)
assign(
  'garden',
  `
  曼谷 清迈 清莱 里约热内卢 万象 琅勃拉邦 仰光 雅加达 万隆 日惹 登巴萨 圣何塞·哥斯达黎加 圣萨尔瓦多
  危地马拉城 安提瓜危地马拉 特古西加尔巴 坎昆 伯利兹城 梅里达 巴马科 弗里敦 科纳克里 基多 亚松森 麦德林
  卡利 加拉加斯 阿鲁沙 巴特那 班加罗尔 大吉岭 科托努 库马西 阿布贾 玛瑙斯 库里蒂巴 贝洛奥里藏特 金沙萨
  布拉柴维尔 雅温得 凯恩斯 黄山 三亚 奈良`
)
assign(
  'canal',
  `
  扬州 绍兴 景德镇 福州 南京 镰仓 金泽 水原 佛山 西安 宝鸡 阿姆斯特丹 布鲁日 威尼斯 斯特拉斯堡 圣彼得堡
  里加 曼彻斯特 科隆 杜塞尔多夫 圣安东尼奥 加尔各答 达卡 胡志明市 会安
  芭提雅`
)
assign(
  'alpine',
  `
  札幌 函馆 仙台 富山 乌兰巴托 牡丹江 承德 哈尔滨 长春 沈阳 大庆 延吉 吉林市 齐齐哈尔 张家口 拉萨
  日喀则 丽江 林芝 加德满都 廷布 阿拉木图 比什凯克 喀布尔 埃里温 莫斯科 明斯克 塔林 魁北克城 乌斯怀亚
  库斯科 波哥大 阿雷基帕 苏克雷 马塞卢 亚的斯亚贝巴 基督城 霍巴特
  达尼丁`
)
assign(
  'stone',
  `
  柏林 法兰克福 斯图加特 纽伦堡 德累斯顿 维也纳 布拉格 布尔诺 阿格拉 第比利斯 安曼 安卡拉 设拉子 斋浦尔
  拉合尔 瓦拉纳西 迈索尔 科尔多瓦 菲斯 突尼斯市 阿尔及尔 拉巴特 瓜纳华托 瓦哈卡
  普埃布拉`
)
assign(
  'sun',
  `
  敦煌 兰州 银川 嘉峪关 乌鲁木齐 喀什 格尔木 张掖 呼和浩特 包头 大同 棕榈泉 拉斯维加斯 雷诺 菲尼克斯
  图森 阿尔伯克基 圣菲 爱丽斯泉 哈博罗内 温得和克 斯瓦科普蒙德 吉布提市
  摩加迪沙`
)
export function region(c: City) {
  return regions[interiors.get(c.name) ?? c.style]
}
const districts: Record<Theme, Chamber> = {
  skyline: 'pump',
  port: 'shipyard',
  garden: 'grove',
  alpine: 'glacier',
  sun: 'quarry',
  stone: 'arcade',
  canal: 'lock',
  lake: 'oculus'
}
export type Chamber =
  | 'shipyard'
  | 'oculus'
  | 'organ'
  | 'vortex'
  | 'hall'
  | 'gallery'
  | 'standard'
  | 'pump'
  | 'glacier'
  | 'grove'
  | 'quarry'
  | 'arcade'
  | 'lock'
const chamberTint: Partial<Record<Chamber, number>> = {
  arcade: 0x29445a,
  quarry: 0x835433,
  lock: 0x493434,
  hall: 0x596e7b,
  gallery: 0x476279,
  vortex: 0x2c4a60,
  shipyard: 0x253e4d,
  oculus: 0x146377,
  organ: 0x684143
}
export function artDirection(ride: Travel) {
  const a = region(ride.from),
    b = region(ride.to)
  const legacy =
    ride.silkRoute ||
    (ride.kind === 'link' && ride.includes('上海') && ride.includes('苏州')) ||
    (ride.kind === 'local' && ['上海', '苏州', '杭州'].some((c) => ride.includes(c)))
  const heritage = ride.ochre || ride.stone || ride.school
  const swift = ride.rapid,
    slow = ride.calm
  const route = (ride.from.i * 797 + ride.to.i * 173 + 41) % 65521
  const reach = (s: number) => (s < ride.length * 0.55 ? a : b)
  const arched = (s: number) =>
    ride.kind !== 'junction' &&
    !legacy &&
    (ride.school || ride.stone || swift || slow || ['sun', 'stone', 'garden'].includes(reach(s).family))
  // A story prop may be tied to a fixed distance. Its reach takes
  // precedence over a special room chosen from the two endpoints.
  function selectRoom(): Chamber {
    if (ride.kind !== 'link' || heritage || legacy || swift || slow) return 'standard'
    if (ride.includes('伦敦')) return 'vortex'
    if (ride.includes('春日部')) return 'hall'
    if (ride.includes('雄安')) return 'gallery'
    if (ride.includes('维也纳') && ride.includes('萨尔茨堡')) return 'organ'
    return districts[a.family]
  }
  const chamber = selectRoom()
  function fog() {
    if (ride.ochre) return 0x8c4f29
    if (ride.school) return 0x182952
    if (ride.stone) return 0x784727
    if (swift) return 0x255463
    if (slow) return 0x794b32
    if (legacy) return 0x476575
    return chamberTint[chamber] ?? a.fog
  }
  const color = fog()
  return { a, b, legacy, heritage, route, reach, chamber, color, swift, slow, arched }
}
export type ArtDirection = ReturnType<typeof artDirection>
