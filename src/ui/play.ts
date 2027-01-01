import {
  type City,
  type Well,
  type Fault,
  type Node,
  TRIO,
  FAULTS,
  exits,
  estimate,
  localName,
  story
} from '../game/network'
import { type Travel, STOPS, closestWell, INSCRIPTIONS } from '../game/travel'
import { fixed, total, unlocked, type RecordBook, type Journal, type Settings } from '../game/save'
import { type Walker, riverside } from '../game/street'
import { btn, control, icon, key, art, verticalArt, $ } from './controls'

export type Mode =
  | 'home'
  | 'dock'
  | 'ride'
  | 'junction'
  | 'fault'
  | 'repair'
  | 'reward'
  | 'rise'
  | 'peek'
  | 'look'
  | 'climb'
  | 'walk'
  | 'sink'
export type Overlay =
  | 'atlas'
  | 'pick'
  | 'list'
  | 'tours'
  | 'plot'
  | 'settings'
  | 'guide'
  | 'pause'
  | 'note'
  | 'album'
  | 'framing'
  | 'localmap'
  | 'error'
  | null
export const scoreText = (b: RecordBook) => (unlocked(b) ? total(b) + ' 分' : total(b) + '/100')
export function header(c: City, book: RecordBook, mode: Mode, ride?: Travel, well?: string) {
  const rolling = mode === 'ride' || mode === 'junction'
  const route = rolling && ride?.kind === 'link' ? ride.origin.name + '　→　' + ride.destination.name : c.name
  const scenic = mode === 'ride' && ride?.kind === 'link'
  const ground = mode === 'walk' || mode === 'climb'
  const trail = rolling
    ? ride?.kind === 'local'
      ? '本城环线'
      : ''
    : ground
      ? icon('check', 'gold') + ' 自由漫游'
      : icon('repair') + ' ' + scoreText(book)
  return (
    '<div class="location"><div class="city-name">' +
    icon('pin') +
    (well ? '<span data-well="' + well + '">' : '<span>') +
    route +
    '</span></div><i></i>' +
    (trail ? '<div class="trail">' + trail + '</div>' : '') +
    '</div>' +
    (scenic
      ? '<button class="scenic-back" data-act="scenic" aria-label="恢复行驶界面"><span>轻点画面恢复操作</span></button>'
      : '') +
    '<div class="header-tools">' +
    (scenic ? control('scenic', 'peek', '观景模式 · 隐藏界面 (H)') : '') +
    control('localmap', 'map', '地图') +
    control('pause', 'pause', '暂停') +
    '</div>'
  )
}
export function photo(id: string, city: City) {
  const pic = '<img class="film" alt="" src="' + art(id) + '" draggable="false">'
  if (id.startsWith('shaft')) return pic
  if (verticalArt[id])
    return (
      '<picture><source media="(max-aspect-ratio:4/5)" srcset="' +
      art(verticalArt[id]) +
      '">' +
      pic +
      '</picture>'
    )
  return (
    '<div class="cinema" style="--still:url(' +
    art(id) +
    ')">' +
    pic +
    '<div class="frame-title"><span>' +
    city.id +
    '　/　初见</span><strong>' +
    city.name +
    '</strong><em>' +
    city.en.toUpperCase() +
    '</em></div></div>'
  )
}
export function exchange(c: City, book: RecordBook, way?: City, welcome = false) {
  const [a, b] = exits(c, way)
  const sign = (city: City, n: string) =>
    '<button class="hall-sign" data-act="ride:' +
    city.id +
    '" aria-label="滑向' +
    city.name +
    '，' +
    n +
    '键">' +
    '<span>滑向' +
    city.name +
    '</span></button>'
  const button = (id: string, i: string, text: string, hint = '') =>
    '<button data-act="' +
    id +
    '">' +
    icon(i) +
    '<span>' +
    text +
    '</span>' +
    (hint ? key(hint) : '') +
    '</button>'
  const title = welcome ? '到' + c.name + '了' : c.name + ' · ' + c.lids.A
  return (
    '<div class="concourse"><h1 aria-live="polite">' +
    title +
    '</h1>' +
    sign(a, '左方向') +
    sign(b, '右方向') +
    '<div class="hall-actions">' +
    button('peek', 'peek', '掀盖看看', 'E') +
    (book.best.some((v) => !v)
      ? button('next', 'repair', unlocked(book) ? '继续维修' : '去维修')
      : button('localmap', 'repair', '练习维修')) +
    button('junction', 'routes', '岔口选路', 'W') +
    '</div></div>'
  )
}
export function dock(
  c: City,
  w: Well,
  book: RecordBook,
  welcome: boolean,
  way?: City,
  courier = false,
  signed = false
) {
  const [a, b] = exits(c, courier ? undefined : way)
  const border = a.area !== c.area || b.area !== c.area
  const partner = (d: City) =>
    d.name + (c.area === d.area ? '' : '<small class="abroad">跨境 · ' + d.country + '</small>')
  const gate = unlocked(book)
  const next = book.best.some((v) => !v)
    ? btn('next', 'repair', gate ? '继续维修' : '去维修')
    : btn('localmap', 'repair', '练习维修')
  return (
    '<div class="dock"><div class="dock-copy"><div class="dock-address"><b>' +
    c.country +
    '</b><div class="overline">' +
    icon('lid') +
    localName(c, w) +
    '</div></div>' +
    '<h1>' +
    (welcome ? '到' + c.name + '了' : w === 'A' ? c.name + ' · 主井' : c.name + ' · 支井') +
    '</h1><p>' +
    (gate ? '街区已开放，掀盖后就能爬出去。' : '免费探头，修好本城任意两处就能上街。') +
    '</p>' +
    '<div class="dock-actions">' +
    btn('peek', 'peek', '掀盖看看', 'primary', 'E') +
    next +
    '</div></div>' +
    '<div class="leave"><div class="overline">' +
    (w === 'A'
      ? icon('routes') +
        (border ? (a.area !== c.area && b.area !== c.area ? ' 跨境干线' : ' 城际与跨境干线') : ' 城际干线')
      : icon('routes') + ' 本城环线') +
    '</div>' +
    (w === 'A'
      ? btn('ride:' + a.id, courier ? 'envelope' : 'bolt', (courier ? '带信去' : '滑向') + partner(a), 'fast') +
        '<span class="alt-path">' +
        btn('junction', 'routes', '岔口选路', '', 'W') +
        btn('ride:' + b.id, 'right', partner(b)) +
        '</span>'
      : btn('goto:A', 'routes', '回到主井', 'fast') + btn('forward', 'right', '继续环线', '', 'W')) +
    '</div></div>' +
    // The projected surfaces duplicate the keyboard and screen reader controls above.
    (signed && w === 'A'
      ? [a, b]
          .map(
            (d) =>
              '<button class="pipe-sign" data-act="sign:' +
              d.id +
              '" aria-hidden="true" tabindex="-1" title="滑向' +
              d.name +
              '"></button>'
          )
          .join('')
      : '')
  )
}
export const drivingControls = () =>
  '<div class="touch-drive"><div class="stick" data-stick><span></span><i>' +
  icon('up') +
  '</i></div><div class="pedals">' +
  control('turn', 'turn', '掉头', 'turn') +
  control('brake', 'pause', '刹停', 'brake') +
  '<button class="circle gas" data-hold aria-label="加速">' +
  icon('bolt') +
  '</button></div></div>'
export const walkingControls = () =>
  '<div class="touch-walk"><div class="stick" data-stick><span></span><i>' + icon('up') + '</i></div></div>'
export function branch(ride: Travel) {
  const c = ride.from
  const [a, b] = ride.branches
  const label = (city: City) =>
    (c.name === '布宜诺斯艾利斯'
      ? city.name === '利马'
        ? '急流 · '
        : city.name === '蒙得维的亚'
          ? '缓流 · '
          : ''
      : '') + city.name
  return (
    '<div class="branch"><p>滑向一侧选路，或点城市出发</p><div>' +
    btn('ride:' + a.id, 'left', label(a) + ' · ' + estimate(c, a) + ' 秒', 'outline option-l', 'A') +
    btn('forward', 'repair', '本城环线', 'outline', 'E') +
    btn('ride:' + b.id, 'right', label(b) + ' · ' + estimate(c, b) + ' 秒', 'outline option-r', 'D') +
    '</div>' +
    btn('returnfork', 'turn', '返回井底', 'muted') +
    '</div>'
  )
}
export function rideHUD(ride: Travel, book?: RecordBook) {
  const target = ride.target
  const offer =
    ride.optional && typeof target === 'number'
      ? '<div class="offer" hidden>' +
        btn('bookRepair', 'repair', book?.best[target] ? '停车练习' : '停车维修', 'primary', 'E') +
        btn('skipFault', 'right', '略过', 'outline') +
        '</div>'
      : ''
  return (
    '<div class="journey"><div class="meter"><strong id="km">0</strong><span>km/h</span><i></i>' +
    icon('bolt', 'gold') +
    '<div class="power"><b></b></div></div>' +
    '<div class="progress"><i></i></div>' +
    (ride.kind === 'junction' && ride.heading > 0 ? branch(ride) : '<div id="remaining"></div>') +
    '<div class="driving-keys">' +
    key('A') +
    key('D') +
    ' 转向　' +
    key('Shift') +
    ' 加速　' +
    key('S') +
    ' 刹停　' +
    key('R') +
    ' 掉头' +
    (ride.kind === 'link' ? '　' + key('H') + ' 观景' : '') +
    '</div>' +
    offer +
    (ride.stone && ride.kind === 'link'
      ? '<div class="engrave" hidden>' + btn('record', 'photo', '记录刻痕', 'primary', 'E') + '</div>'
      : '') +
    '<div class="ride-cue" hidden></div><div class="stopped" hidden>' +
    btn('accelerate', 'play', '继续滑行', 'primary', 'W') +
    btn('turn', 'turn', '掉头', '', 'R') +
    '</div></div>'
  )
}
export function driving(t: Travel) {
  const km = $('#km')
  if (!km) return
  km.textContent = String(Math.round(t.speed * 3.6))
  $('.power b').style.transform = 'scaleX(' + t.speed / 24 + ')'
  $('.progress i').style.transform = 'scaleX(' + t.progress + ')'
  const message = $('#remaining')
  if (message) {
    const dest = t.kind === 'link' ? t.destination.name : localName(t.from, t.target)
    const service = $('.offer')
    if (service) service.hidden = !t.offer
    message.textContent =
      (t.optional
        ? t.service === 'fix'
          ? '准备停车 '
          : t.service === 'skip'
            ? '途经 '
            : '前方 '
        : t.approaching
          ? '即将抵达 '
          : '') +
      dest +
      '　' +
      Math.ceil(t.left) +
      ' m'
    message.classList.toggle('close', t.approaching)
  } else {
    $('.option-l')?.classList.toggle('chosen', t.selection === -1)
    $('.option-r')?.classList.toggle('chosen', t.selection === 1)
  }
  const mark = $('.engrave')
  if (mark) {
    mark.hidden = t.carving < 0 || t.marks.includes(t.carving)
    if (!mark.hidden)
      $('.engrave span').textContent = '记录「' + INSCRIPTIONS[t.carving] + '」　' + t.marks.length + '/3'
  }
  const cue = $('.ride-cue')
  cue.hidden = t.spray <= 0 && t.skid <= 0 && t.boosted <= 0
  if (!cue.hidden) cue.textContent = t.spray > 0 ? '穿过水雾，短暂减速' : t.skid > 0 ? '擦到管壁' : '灯带加速'
  $('.stopped').hidden = !t.braked
  $('.journey').classList.toggle('halted', t.braked)
}
export function faultPanel(c: City, f: Fault, book: RecordBook) {
  const score = book.best[f]
  return (
    '<div class="event"><span class="overline">' +
    icon('repair') +
    c.name +
    '　 /　维修点 0' +
    (f + 1) +
    '</span><h1>' +
    localName(c, f) +
    '</h1>' +
    '<p>' +
    (score ? '已经修好，历史最佳 ' + score + ' 分。' : '修好得 50 分，精准完成得 60 分。') +
    '</p><div>' +
    btn('fix', 'repair', score ? '练习' : '维修', 'primary', 'E') +
    btn('forward', 'right', '略过') +
    btn('nearest', 'lid', '去井口') +
    '</div></div>'
  )
}
export function receipt(
  c: City,
  f: Fault,
  book: RecordBook,
  award: { precise: boolean; delta: number; opened: boolean },
  delivery = false
) {
  const n = delivery ? 'A' : closestWell(f),
    other = n === 'A' ? 'B' : 'A'
  const todo = fixed(book) < 3
  return (
    '<div class="event reward"><span class="overline">' +
    icon('check') +
    (award.precise ? '精准维修' : '修复完成') +
    '　' +
    localName(c, f) +
    '</span><h1>' +
    (award.delta ? '+' + award.delta + ' 分' : '保留最佳成绩') +
    '</h1>' +
    '<p class="earned">' +
    c.name +
    ' ' +
    scoreText(book) +
    (award.opened ? '　两口井都能上街了！' : !unlocked(book) ? '　再修一处即可上街。' : '　自由漫游已开放') +
    '</p><p>' +
    (delivery
      ? unlocked(book)
        ? '去湖堤井，带着橘子的信上街。'
        : '再修一处就能去湖边送信。'
      : story(c, fixed(book))) +
    '</p><div>' +
    (unlocked(book)
      ? btn('nearest', 'lid', '去井口 · ' + c.lids[n], 'primary', 'E') +
        btn('goto:' + other, 'lid', c.lids[other]) +
        (todo ? btn('next', 'repair', '继续维修') : btn('localmap', 'map', '查看路线'))
      : btn('next', 'repair', '继续维修', 'primary', 'E') + btn('nearest', 'lid', '去井口')) +
    '</div></div>'
  )
}
export function peeking(
  c: City,
  w: Well,
  book: RecordBook,
  isPhoto: boolean,
  hasPhoto: boolean,
  ready: boolean,
  live = false
) {
  const n = fixed(book),
    can = unlocked(book)
  const tip = can
    ? story(c, n)
    : n === 1
      ? c.name + '维修 ' + total(book) + '/100，再修一处就能上街。'
      : '修好本城任意两处管道，就能上街。'
  return (
    '<div class="peeking"><div class="lookbar">' +
    (ready
      ? btn(
          isPhoto ? 'look' : hasPhoto ? 'photo' : 'center',
          isPhoto ? 'view' : live ? 'peek' : hasPhoto ? 'photo' : 'compass',
          live
            ? isPhoto
              ? '从井里看'
              : '回到井沿'
            : isPhoto
              ? '拖动环视'
              : hasPhoto
                ? '初见照片'
                : '视角回正',
          'small'
        )
      : '') +
    '</div>' +
    '<div class="peek-bottom"><div class="peek-copy">' +
    (ready ? '<p>' + localName(c, w) + '</p><strong>' + tip + '</strong>' : '') +
    '</div>' +
    '<div class="peek-acts">' +
    btn('closepeek', 'exit', '缩回去', '', 'Esc') +
    (ready
      ? can
        ? btn('climb', 'up', '爬出去', 'gold', 'E')
        : btn('next', 'repair', '去维修', 'gold', 'E')
      : '') +
    '</div></div></div>'
  )
}
export const walking = () =>
  '<div class="walking"><div class="finder"></div><div class="interact"></div><div class="ground-tip">WASD 行走　Shift 跑　拖动环视</div>' +
  btn('find', 'compass', '找井口', 'find outline') +
  '</div>'
export function nearby(w: Walker) {
  const { layout: l } = w,
    well = w.nearLid,
    site = w.site
  const who = l.city.name
  const act = well ? 'enter:' + well : site !== -1 ? 'story:' + site : ''
  const el = $('.interact')
  if (!el) return
  const sailing = Number.isFinite(w.boardingAt)
  const pickup = w.canHandOver
  const listen = who === '杭州' && site >= 0 && w.letter.chapter === 'reply'
  const struck = listen && !!(w.letter.bells & (1 << site))
  const key = pickup
    ? 'letter'
    : struck
      ? 'struck' + site
      : w.windowNear
        ? w.atPane
          ? 'pane'
          : 'terrace'
        : act + (sailing ? (w.tracking ? 'river' : 'bank') : '')
  if (el.dataset.key !== key) {
    el.dataset.key = key
    $('.find span').textContent = well ? '找另一口井' : '找井口'
    el.innerHTML = pickup
      ? btn('handoff', 'envelope', '把信交给小白', 'primary', 'E')
      : well
        ? btn('enter:' + well, 'down', '从这里下井 · ' + l.city.lids[well], 'primary', 'E')
        : w.windowNear
          ? btn('panorama', w.atPane ? 'left' : 'view', w.atPane ? '离开窗边' : '推窗看桥', 'primary', 'E')
          : site !== -1
            ? btn(
                'story:' + site,
                sailing ? 'view' : who === '苏州' ? 'paw' : who === '杭州' ? 'bell' : 'bolt',
                sailing
                  ? w.tracking
                    ? '回到岸边'
                    : '跟拍纸船'
                  : who === '苏州'
                    ? '招呼橘猫'
                    : who === '杭州'
                      ? struck
                        ? '再听一次'
                        : '敲响铜铃'
                      : '踩亮喷泉',
                'primary',
                'E'
              )
            : ''
  }
  if (w.find) {
    const { d, yaw } = w.goal
    const guide = $('.finder')
    if (!guide.childElementCount) guide.innerHTML = '<i>' + icon('up') + '</i><span></span>'
    $('.finder i').style.transform = 'rotate(' + yaw + 'rad)'
    const line = w.guideName + '　' + Math.round(d) + ' m'
    if ($('.finder span').textContent !== line) $('.finder span').textContent = line
  } else if ($('.finder').childElementCount) $('.finder').replaceChildren()
}
export function ringMap(c: City, node: Node, j: Journal, mode: Mode, way?: City, walk?: Walker, ride?: Travel) {
  const b = j.book(c),
    onFoot = mode === 'walk',
    atStop = ['dock', 'fault', 'reward'].includes(mode)
  const travelHint =
    mode === 'ride' && ride
      ? ride.kind === 'junction'
        ? '前方是岔口'
        : (ride.kind === 'local' ? localName(c, ride.target) : ride.destination.name) +
          '　还剩 ' +
          Math.ceil(ride.left) +
          ' m'
      : ''
  const byCanal = onFoot && c.name === '苏州'
  const byLake = onFoot && c.name === '杭州'
  const stops = byLake ? (['A', 'white', 'breeze', 'ripple', 'dusk', 'B'] as const) : STOPS
  const row = stops
    .map((n) => {
      if (n === 'white' && walk?.together) return ''
      if ((byCanal && typeof n === 'number') || (typeof n === 'string' && n !== 'A' && n !== 'B')) {
        const stop = typeof n === 'number' ? (['cat', 'arch', 'bay'] as const)[n] : n
        const site = riverside[stop]
        const here = walk?.here(stop)
        const bellIndex = byLake && walk ? walk.layout.sites.indexOf(site) : -1
        const rung = bellIndex >= 0 && walk && walk.letter.bells & (1 << bellIndex)
        return (
          '<button class="ring-stop ' +
          (here ? 'current' : '') +
          '" data-act="guidewell:' +
          stop +
          '"><i>' +
          icon(n === 0 || stop === 'white' ? 'paw' : byLake ? 'bell' : n === 1 ? 'compass' : 'view') +
          '</i><span><b>' +
          site.name +
          '</b><small>' +
          (rung ? '已敲响' : site.hint) +
          '</small></span><em>' +
          (here ? '已到达' : '引路') +
          '</em></button>'
        )
      }
      const fault = typeof n === 'number',
        current = onFoot ? walk?.nearLid === n : atStop && n === node
      const disabled = onFoot ? fault : !atStop
      const score = fault ? b.best[n] : 0
      const info = fault
        ? score
          ? score + ' 分 · 已修复'
          : '待维修'
        : b.seen.includes(n)
          ? '已探头'
          : '可以探头'
      const dest = onFoot ? 'guidewell:' + n : current ? (fault ? 'retryRepair' : 'peekHere') : 'goto:' + n
      const effect = onFoot
        ? '引路'
        : !atStop
          ? ''
          : current
            ? fault
              ? score
                ? '练习'
                : '维修'
              : '掀盖'
            : fault
              ? score
                ? '去练习'
                : '去维修'
              : '去井口'
      return (
        '<button class="ring-stop ' +
        (current ? 'current ' : '') +
        (score ? 'sealed' : '') +
        '" ' +
        (disabled ? 'disabled' : 'data-act="' + dest + '"') +
        '><i>' +
        icon(fault ? (score ? 'check' : 'repair') : 'lid') +
        '</i><span><b>' +
        localName(c, n) +
        '</b><small>' +
        info +
        (current
          ? ' · 当前位置'
          : mode === 'ride' && ride?.kind === 'local' && n === ride.target
            ? ' · 正在前往'
            : '') +
        '</small></span><em>' +
        (disabled ? '' : effect) +
        '</em></button>'
      )
    })
    .join('')
  const stats = j.stats(),
    links = ride?.kind === 'junction' ? ride.branches : exits(c, way)
  const regional = TRIO.includes(c.name) ? '<br>江南三城　' + j.trio().score + ' / 540 分' : ''
  return (
    '<section class="veil mapview"><div class="local"><div class="local-title"><div class="overline">' +
    c.id +
    (byLake ? '　 /　西湖漫游</div><h1>' : byCanal ? '　 /　沿河漫游</div><h1>' : '　 /　本城环线</div><h1>') +
    c.name +
    '<small>' +
    scoreText(b) +
    '</small></h1><p>' +
    (travelHint ||
      (unlocked(b)
        ? '已开放地面漫游'
        : fixed(b) === 1
          ? '再修一处即可上街。'
          : '任意修好两处，开放地面漫游。')) +
    '</p></div>' +
    '<div class="network">' +
    row +
    '</div><div class="trip-links">' +
    btn('atlas', 'globe', '全球管网', 'outline') +
    '<div class="trunks"><h2>从主井出发</h2>' +
    links
      .map(
        (a) =>
          '<button data-act="choose:' +
          a.id +
          '">' +
          icon('routes') +
          '<span>' +
          a.name +
          '</span><small>约 ' +
          estimate(c, a) +
          ' 秒</small>' +
          icon('arrow') +
          '</button>'
      )
      .join('') +
    '</div>' +
    '<p class="diary">' +
    stats.visits +
    ' 城到访　' +
    stats.open +
    ' 城开放<br>' +
    stats.peek +
    ' 口井已探头　' +
    stats.score +
    ' 分' +
    regional +
    '</p>' +
    (onFoot ? btn('find', 'compass', '找最近的井', 'primary') : btn('back', 'left', '返回游戏', 'outline')) +
    '</div></div>' +
    control('back', 'close', '收起地图', 'close-dialog') +
    '</section>'
  )
}
export function pauseMenu(j: Journal, home: boolean, camera = false) {
  const prefs = j.data.settings,
    stat = j.stats()
  const toggles: [keyof Settings, string][] = [
    ['mute', '静音'],
    ['music', '背景音乐'],
    ['gentle', '减弱镜头晃动'],
    ['slow', '低速巡航']
  ]
  return (
    '<section class="veil"><div class="pause-pane"><h1>' +
    (home ? '旅行设置' : '旅行暂停') +
    '</h1><p>' +
    stat.visits +
    ' 城到访　' +
    stat.open +
    ' 城开放　' +
    stat.score +
    ' 分' +
    (j.data.marks.length
      ? '<br>悉尼刻痕　' +
        j.data.marks.map((i) => INSCRIPTIONS[i]).join(' · ') +
        '　' +
        j.data.marks.length +
        ' / 3'
      : '') +
    '</p><div class="toggles">' +
    toggles
      .map(
        ([key, label]) =>
          '<button role="switch" aria-checked="' +
          prefs[key] +
          '" data-act="setting:' +
          key +
          '"><span>' +
          label +
          '</span><i></i></button>'
      )
      .join('') +
    '<label>画质<select id="quality" aria-label="画质">' +
    [
      ['auto', '自动'],
      ['high', '精细'],
      ['low', '流畅']
    ]
      .map(
        ([v, txt]) =>
          '<option value="' + v + '" ' + (prefs.quality === v ? 'selected' : '') + '>' + txt + '</option>'
      )
      .join('') +
    '</select></label></div>' +
    (camera ? btn('framing', 'photo', '定格取景', 'outline photo-entry', 'C') : '') +
    '<div class="journal-actions">' +
    btn('export', 'down', '导出存档') +
    btn('import', 'up', '合并存档') +
    '<input type="file" id="import-file" accept=".json,application/json" hidden></div>' +
    '<div class="extra">' +
    btn('guide', 'info', '旅行手册') +
    (document.fullscreenEnabled
      ? btn('full', 'expand', document.fullscreenElement ? '退出全屏' : '全屏')
      : '') +
    '</div><div class="continue">' +
    btn('back', 'play', home ? '返回选城' : '继续旅行', 'primary') +
    (!home ? btn('home', 'globe', '回到首页') : '') +
    '</div></div>' +
    control('back', 'close', '关闭', 'close-dialog') +
    '</section>'
  )
}
export function guide(home: boolean) {
  return (
    '<section class="veil guideview"><div class="guide-sheet"><div class="overline">' +
    icon('lid') +
    '井盖旅行社</div><h1>第一次下井</h1><p>点亮着的「上海」就能进滨江井。下井后点「苏州」或「杭州」的路牌出发。</p><ol>' +
    '<li><b>选城下井</b>点游戏名回到地球，拖动旋转，滚轮或双指缩放。右上角菜单可搜索 540 站，或在全图点橙线出发。</li>' +
    '<li><b>高速穿行</b>自动起步，A / D 转向，Shift 加速，S 刹停，W 继续，R 掉头。踩亮蓝色灯带，避开喷水口。手机用左摇杆和右侧按键。</li>' +
    '<li><b>修好两处就能上街</b>环线经过故障时可以停车，也能从井底直接选「去维修」。每处 50 分，精准 60 分，只记最好成绩。每座城单独累计到 100 分，两口井都能爬出去。全修好会有额外变化。' +
    (home ? '<a class="try-workshop" href="#workshop">先练习四种维修</a>' : '') +
    '</li>' +
    '<li><b>自由行走</b>拖动环视，WASD 或左摇杆移动，E 互动。按 F 找井，M 看地图，C 定格取景。Esc 返回或暂停。</li>' +
    '<li><b>替橘子送信</b>到苏州桥头井探头接信，穿过湖底去杭州。上街后点信封找小白，跟着箭头走。途中离开，可在旅行菜单点「三声回信」接着玩。</li></ol>' +
    '<small>地球影像来自 NASA 地球观测站。线路和街景为游戏创作。进度保存在当前浏览器。到设置里可导出或合并存档。城市资料来自 <a href="https://www.geonames.org/export/" target="_blank" rel="noopener noreferrer">GeoNames</a>，依 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> 筛选、调整译名并简化坐标，雄安以容城为代表点。</small>' +
    '<div>' +
    btn('back', 'left', '返回', 'outline') +
    (home ? btn('tour:water-town', 'pin', '上海 → 苏州', 'primary') : '') +
    '</div></div>' +
    control('back', 'close', '关闭手册', 'close-dialog') +
    '</section>'
  )
}
