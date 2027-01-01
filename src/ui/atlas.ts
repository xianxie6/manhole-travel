import { type City, byName, regions, TRIO, exits, search, estimate } from '../game/network'
import type { Journal } from '../game/save'
import { unlocked, total } from '../game/save'
import { btn, control, icon, art } from './controls'
import { tours } from '../game/tours'

export function toursMenu(j: Journal) {
  const rows = tours
    .map((t, i) => {
      const complete = t.to ? unlocked(j.book(t.to)) : j.book(t.from).seen.length > 0
      const link = t.to ? t.start + ' → ' + t.end : t.start + ' · 双线岔口'
      return (
        '<button data-act="tour:' +
        t.key +
        '" class="tour"><img alt="" src="' +
        art('tour-' + t.key) +
        '"><span>' +
        '<small>' +
        String(i + 1).padStart(2, '0') +
        '　' +
        link +
        '</small><b>' +
        t.title +
        '</b><em>' +
        t.hint +
        '</em></span>' +
        icon(complete ? 'check' : 'arrow') +
        '</button>'
      )
    })
    .join('')
  return (
    '<section class="tourbook"><header>' +
    control('back', 'left', '返回') +
    '<h1>特色路线</h1><p>从 ' +
    tours.length +
    ' 条路线中选择一站，直接出发。</p>' +
    btn('letter', 'envelope', '三声回信', 'outline tour-episode') +
    '</header><div class="tour-scroll"><div class="tour-routes">' +
    rows +
    '</div></div></section>'
  )
}
export function choiceSet(c: City): City[] {
  if (TRIO.includes(c.name)) return TRIO.map((n) => byName[n])
  return [c, ...exits(c)]
}
export function catalogue(j: Journal, region: number, query: string, travel?: City) {
  const stats = j.stats()
  const names = ['全部分区', ...regions]
  const title = travel ? '选择目的地' : '全部城市'
  return (
    '<section class="directory"><header>' +
    control('back', 'left', '返回') +
    '<h1>' +
    title +
    '</h1><span class="stat">' +
    stats.visits +
    ' / 540 城</span>' +
    '<div class="search">' +
    icon('search') +
    '<input type="search" id="query" autofocus aria-label="搜索城市" placeholder="城市、英文名或站号" autocomplete="off" spellcheck="false"></div></header>' +
    '<nav class="regions" aria-label="分区线路">' +
    names
      .map(
        (s, i) =>
          '<button data-act="region:' +
          (i - 1) +
          '" aria-pressed="' +
          (!query && region === i - 1) +
          '">' +
          (i ? '<small>' + String(i).padStart(2, '0') + '</small>' : '') +
          s +
          '</button>'
      )
      .join('') +
    '</nav>' +
    '<div class="list-scroll"><div id="city-list">' +
    results(j, region, query, travel) +
    '</div></div>' +
    '<footer><span>' +
    icon('check') +
    ' 可上街 ' +
    stats.open +
    '</span><span>' +
    icon('repair') +
    ' ' +
    stats.score +
    ' 分</span><span class="credit">地名数据 <a href="https://www.geonames.org/export/" target="_blank" rel="noopener noreferrer">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a> · 已筛选、译名和简化</span></footer></section>'
  )
}
export function results(j: Journal, region: number, query: string, travel?: City) {
  const found = search(query, region)
  if (!found.length) return '<div class="empty">没有找到这个站。试试「苏州」、Suzhou 或 S02-02。</div>'
  let line = -1
  return found
    .map((c) => {
      let heading = ''
      if (c.region !== line) {
        line = c.region
        heading = '<h2><span>' + String(line + 1).padStart(2, '0') + '</span> ' + regions[line] + '<i></i></h2>'
      }
      const book = j.book(c),
        isOpen = unlocked(book),
        visited = j.data.cities[c.id] != null,
        hero = c.art
      const stamp =
        c === travel
          ? '当前位置'
          : isOpen
            ? '可上街'
            : visited
              ? total(book) + ' 分'
              : TRIO.includes(c.name)
                ? '江南'
                : hero
                  ? '主站'
                  : ''
      return (
        heading +
        '<button class="city-card ' +
        (isOpen ? 'open' : hero ? 'hero' : '') +
        '" data-act="choose:' +
        c.id +
        '"><i></i><span><strong>' +
        c.name +
        '</strong><small>' +
        c.country +
        '　' +
        c.en +
        '</small></span><b>' +
        stamp +
        '</b></button>'
      )
    })
    .join('')
}
export function plot(c: City, from: City, j: Journal, ready: boolean) {
  const book = j.book(c)
  return (
    '<section class="destination" style="--bg:url(' +
    art(c.art || c.shaft) +
    ')">' +
    control('back', 'left', '返回', 'back') +
    '<div class="place"><p>' +
    c.country +
    '　' +
    c.id +
    '</p><h1>' +
    c.name +
    '</h1><h2>' +
    c.en +
    '</h2>' +
    '<p>' +
    icon('pin') +
    c.lids.A +
    '　' +
    (unlocked(book) ? '可上街' : '维修 ' + total(book) + '/100') +
    '</p><p>' +
    icon('routes') +
    exits(c)
      .map((n) => n.name)
      .join(' · ') +
    '</p>' +
    (c === from
      ? btn('localmap', 'map', '查看本城环线', 'primary')
      : '<p class="eta">' +
        from.name +
        ' → ' +
        c.name +
        ' · 约 ' +
        estimate(from, c) +
        ' 秒</p>' +
        btn('plot:' + c.id, ready ? 'play' : 'pin', ready ? '沿管道出发' : '标为下一站', 'primary') +
        (!ready ? '<small>回到本城主井 A 后即可出发。</small>' : '')) +
    '</div></section>'
  )
}
