import { byName, atlasLinks } from './network'

export const tours = [
  {
    key: 'water-town',
    title: '等纸船过桥',
    start: '上海',
    end: '苏州',
    hint: '在苏州修好两处，去桥头找橘猫。'
  },
  { key: 'vortex', title: '旋流竖井', start: '伦敦', end: '巴黎', hint: '贴着旋流绕井而下，掀开井盖见鸽子。' },
  {
    key: 'reservoir',
    title: '柱影之间',
    start: '东京',
    end: '春日部',
    hint: '穿过巨柱间的水面，留心远处的喷口。'
  },
  {
    key: 'pump',
    title: '巨轮泵站',
    start: '上海',
    end: '杭州',
    hint: '沿着检修桥，从两排巨大的叶轮之间飞驰。'
  },
  {
    key: 'shipyard',
    title: '船坞之下',
    start: '青岛',
    end: '烟台',
    hint: '从船尾滑向龙骨，看看第二艘船的名字。'
  },
  { key: 'oculus', title: '水母穹顶', start: '杭州', end: '上海', hint: '透过湖底天窗，抬头看水母游过。' },
  {
    key: 'organ',
    title: '水力管风琴',
    start: '维也纳',
    end: '萨尔茨堡',
    hint: '滑过十一组音管，掉头听旋律倒着响。'
  },
  { key: 'scout', title: '追上巡检狗', start: '北京', end: '雄安', hint: '在蓝色管廊加速，和机器狗并肩跑。' },
  { key: 'chime', title: '湖底穿行', start: '苏州', end: '杭州', hint: '和锦鲤一起滑向杭州，去湖边敲响铜铃。' },
  { key: 'shoal', title: '跟着光鱼走', start: '纽约', end: '蒙特利尔', hint: '看投影鱼群沿着古老的砖拱游动。' },
  {
    key: 'split',
    title: '急流或缓流',
    start: '布宜诺斯艾利斯',
    end: '',
    hint: '在岔口向左冲入急流，或向右走缓流。'
  },
  { key: 'fronds', title: '雨林暗渠', start: '曼谷', end: '清迈', hint: '穿过老树的垂根，看瀑布从头顶落下。' },
  { key: 'frost', title: '冰檐飞驰', start: '温哥华', end: '洛杉矶', hint: '冲入冰洞，从红色检修架下掠过。' },
  { key: 'arcade', title: '拱廊月色', start: '巴黎', end: '里昂', hint: '穿过双层石拱，追上圆窗投下的光。' },
  {
    key: 'lock',
    title: '水车灯影',
    start: '北京',
    end: '天津',
    hint: '沿运河驶入水闸，听水车的木叶拍打水面。'
  },
  {
    key: 'quarry',
    title: '日轮之下',
    start: '开罗',
    end: '吉萨',
    hint: '看阳光穿过格栅，落在砂岩柱与铜轮上。'
  },
  { key: 'mason', title: '石匠的记号', start: '悉尼', end: '墨尔本', hint: '用头灯找到墙上的三枚刻痕。' },
  {
    key: 'oasis',
    title: '古渠复水',
    start: '开罗',
    end: '马拉喀什',
    hint: '在目的地修好两处，让古渠恢复流动。'
  }
].map((t) => ({
  ...t,
  from: byName[t.start],
  to: byName[t.end],
  // Only the dedicated rapids tour uses this international fork.
  branches: t.key === 'split' ? atlasLinks(byName[t.start]) : undefined
}))
export function nextTour(key: string) {
  return tours.find((t) => t.key === key)
}
