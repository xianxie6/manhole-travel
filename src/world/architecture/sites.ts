import type { Layout } from '../../game/street'
import { group, type Kit, type Obj } from '../kit'
import type { Modules } from './instancing'
import { Site, type SiteBuilder } from './site'
import { capitol, plaza, archway } from './plaza'
import { arena, incline, campanile, acropolis } from './stonework'
import { steeples, pinnacles, lowlands } from './gables'
import { courts, souk } from './domes'
import { brickPagoda, citadel, fort, palace, prang } from './courtyards'
import { suspension, throughArch, wheel } from './crossings'
import { lookout, terraces, twins } from './steelwork'

const plan: Partial<Record<string, SiteBuilder>> = {
  华盛顿: capitol,
  哈瓦那: capitol,
  墨尔本: capitol,
  渥太华: steeples,
  圣路易斯: archway,
  蒙特利尔: steeples,
  圣保罗: steeples,
  利马: plaza,
  库斯科: plaza,
  拉巴斯: plaza,
  阿雷基帕: plaza,
  苏克雷: plaza,
  基多: plaza,
  安提瓜危地马拉: plaza,
  普埃布拉: plaza,
  瓦哈卡: plaza,
  圣胡安: plaza,
  '圣何塞·哥斯达黎加': plaza,
  蒙得维的亚: plaza,
  圣地亚哥: plaza,
  马尼拉: plaza,
  罗马: arena,
  比萨: incline,
  威尼斯: campanile,
  佛罗伦萨: campanile,
  布鲁日: campanile,
  雅典: acropolis,
  巴塞罗那: pinnacles,
  阿姆斯特丹: lowlands,
  海牙: lowlands,
  哥本哈根: lowlands,
  卑尔根: lowlands,
  斯德哥尔摩: lowlands,
  科隆: steeples,
  布拉格: steeples,
  维也纳: steeples,
  慕尼黑: steeples,
  格但斯克: steeples,
  布鲁塞尔: steeples,
  牛津: steeples,
  约克: steeples,
  斯特拉斯堡: steeples,
  米兰: steeples,
  萨尔茨堡: steeples,
  阿格拉: courts,
  阿布扎比: courts,
  撒马尔罕: courts,
  塔什干: courts,
  阿什哈巴德: courts,
  伊宁: courts,
  喀什: courts,
  乌鲁木齐: courts,
  设拉子: courts,
  伊斯坦布尔: courts,
  伊兹密尔: courts,
  安卡拉: courts,
  拉合尔: courts,
  海得拉巴: courts,
  巴格达: courts,
  麦地那: courts,
  马拉喀什: souk,
  拉巴特: souk,
  菲斯: souk,
  卡萨布兰卡: souk,
  丹吉尔: souk,
  突尼斯市: souk,
  马斯喀特: souk,
  吉达: souk,
  安曼: souk,
  大阪: citadel,
  名古屋: citadel,
  熊本: citadel,
  西安: brickPagoda,
  大理: brickPagoda,
  开封: brickPagoda,
  洛阳: brickPagoda,
  承德: fort,
  敦煌: fort,
  嘉峪关: fort,
  张掖: fort,
  大同: fort,
  拉萨: palace,
  日喀则: palace,
  林芝: palace,
  廷布: palace,
  曼谷: prang,
  仰光: prang,
  清迈: prang,
  万象: prang,
  金边: prang,
  天津: wheel,
  横滨: wheel,
  旧金山: suspension,
  里斯本: suspension,
  重庆: throughArch,
  波尔图: throughArch,
  纽卡斯尔: throughArch,
  多伦多: lookout,
  西雅图: lookout,
  柏林: lookout,
  首尔: lookout,
  奥克兰: lookout,
  斯图加特: lookout,
  阿拉木图: lookout,
  香港: terraces,
  芝加哥: terraces,
  台北: terraces,
  广州: terraces,
  吉隆坡: twins
}
// Sightline from well A. The open sector prevents the background street
// generator from putting a tower directly behind the selected crown.
export function siteFrame(l: Layout) {
  const build = plan[l.city.name]
  if (!build) return
  const suspended = build === suspension || build === throughArch
  const [x, y, z, yaw, scale] = suspended
    ? l.canal
      ? [9, 0, -74, 0.187, 1.1]
      : [61, 0, -47, -0.591, 1]
    : l.canal
      ? [33, 0, -71, -0.331, 1.046]
      : l.lake
        ? [61, 6, -39, -0.784, 0.89]
        : [63, 0, -45, -0.62, 0.995]
  return { x, y, z, yaw, scale, build, suspended, angle: Math.atan2(x + 4.6, 28 - z) }
}

export function buildSite(
  k: Kit,
  root: Obj,
  l: Layout,
  frame: NonNullable<ReturnType<typeof siteFrame>>,
  glass: Modules,
  round: Modules
) {
  const { x, y, z, yaw, scale, build } = frame
  const groupRoot = group(root, x, y, z)
  groupRoot.rotation.y = yaw
  groupRoot.scale.setScalar(scale)
  const s = new Site(k, groupRoot, l.city.name, glass, round)
  if (!l.lake && !l.canal && !frame.suspended) {
    // Stepped embankment connects the piers to the low houses behind.
    // Keep the opening in front of each silhouette clear of vegetation.
    const p = s.at(0, 0, 0)
    s.box(0x625c55, 52, 2.934, 29, 2, -1.186, -10.67)
    for (const d of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const u = d * (12 + i * 4.38),
          w = 4.66,
          r = 2.72 + 1.923 * Math.sin(5.22 * i + d * 32)
        glass.add(p, 0xb89176, w, r, 6.473, u, r / 2, -13.41, [Math.ceil(r), 0.65, 0.312 + i * 0.14, 0])
        s.box(0x75655c, w + 0.29, 0.229, 6.712, u, r, -13.39)
        for (const side of [-1, 1])
          s.parts.put(
            'bud',
            i % 2 ? 0x455a35 : 0x2b433d,
            3.673,
            2.931 + side * 0.711,
            3.718,
            u + side,
            1.581,
            -7.19
          )
      }
    }
  }
  build(s)
  s.parts.finish()
}
