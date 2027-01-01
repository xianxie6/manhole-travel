import { byId, start, cities, exits, localName, regions, TRIO, type City } from '../game/network'
import { unlocked, total, type Journal } from '../game/save'
import { icon } from '../ui/controls'
import { express } from './connections'

const engraving = `<svg class="engraving" viewBox="0 0 48 48" aria-hidden="true" stroke="currentColor" fill="none">
  <circle cx="24" cy="24" r="21.5" stroke-width="2.2"/>
  <circle cx="24" cy="24" r="17.3" stroke-width="1.2" stroke-dasharray="1.6 3.34"/>
  <g transform="rotate(-12 24 24)" stroke-width="4">
   <path d="M19 11v15l-3 10M29 11v26M11 19h26M11 28h26"/>
  </g></svg>`
const section = `<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="M2 9a10.44 10.44 0 0 1 20 0c-7 2-13 2-20 0ZM2 15a10.44 10.44 0 0 0 20 0c-7 2-13 2-20 0Zm4-5v6m12-6v6"/></svg>`
function tool(act: string, label: string, mark: string) {
  return `<button class="otool" data-act="${act}" title="${label}" aria-label="${label}">${icon(mark)}</button>`
}
function header(j: Journal, back?: string, action?: string) {
  const mute = j.data.settings.mute
  return `<header class="or-top">
  ${
    back
      ? `<button class="or-return" data-act="${action}">${icon('left')}${back}</button>`
      : `<button class="or-brand" data-act="lens:reveal" title="回到全球剖面" aria-label="回到全球剖面">${engraving}<b>全球管网</b><small>${cities.length} 站</small></button>`
  }
  <div class="or-tools"><button class="or-search" data-act="all" aria-label="全部城市">${icon('search')}<span>全部城市</span></button>
    ${tool('guide', '旅行手册', 'info') + tool('sound', mute ? '开启声音' : '静音', mute ? 'mute' : 'volume') + tool('settings', '设置', 'gear')}
  </div>
 </header>`
}
function scene(content: string, mode: 'home' | 'pick' | 'travel') {
  return `<section class="or-map or-${mode}" aria-label="全球管网">
 <div class="or-scene"><div class="or-standby" role="status"><span>正在展开全球管网</span></div></div>
 <div class="or-layer" aria-label="地图上的城市"></div>
 ${content}
 <div class="or-ride" aria-live="polite" hidden></div>
 <div class="or-map-key"><span>按地区选城</span>${mode === 'travel' ? '' : `<span>点橙线选路线</span><button data-act="lens:lines" aria-haspopup="dialog">${icon('routes')}${express.length} 条干线</button>`}</div>
 <nav class="or-index" aria-label="按地区选城">
  ${regions.map((r, i) => `<button data-act="area:${i}"><small>${String(i + 1).padStart(2, '0')}</small>${r}</button>`).join('')}
 </nav>
 <div class="or-scale">
  <button data-act="lens:in" aria-label="放大" title="放大"><svg viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/></svg></button>
  <button data-act="lens:out" aria-label="缩小" title="缩小"><svg viewBox="0 0 24 24"><path d="M4 12h16"/></svg></button>
  <button data-act="lens:reset" aria-label="视角复位" title="视角复位"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.1"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></svg></button>
 </div>
 <footer class="or-keel">
 <nav class="or-modes" aria-label="视图">
  <button data-act="lens:cut">${section}剖面</button>
  <button data-act="lens:surface">${icon('globe')}地表</button>
  <button data-act="lens:plan">${icon('map')}全图</button>
 </nav>
 <div class="or-instructions"><span>拖动旋转</span><i></i><span>滚轮缩放</span></div>
 </footer>
 </section>`
}
function primary(act: string, caption: string, note = '') {
  return `<button class="or-primary" data-act="${act}"><span>${caption}${note ? `<small>${note}</small>` : ''}</span>${icon(act === 'start' ? 'down' : 'right')}</button>`
}
function link(act: string, image: string, label: string, extra = '') {
  return `<button data-act="${act}" class="or-link">${icon(image)}<b>${label}</b>${extra ? `<small>${extra}</small>` : ''}</button>`
}
export function atlas(j: Journal, travel?: City, signed?: [City, City]) {
  const last = j.data.last
  if (travel)
    return scene(
      header(j, '返回' + travel.name, 'localmap') +
        `<div class="or-console">
  <div class="or-kicker">${travel.id} &nbsp; / &nbsp; ${travel.country}</div>
  <h1>前往哪里</h1><p class="or-stop">${icon('pin')}${travel.name}出发</p>
  ${primary('all', '选择目的地')}
  ${(signed ?? exits(travel)).map((c) => link('choose:' + c.id, 'routes', c.name, c.lids.A)).join('')}
 </div>`,
      'travel'
    )
  const history = last && byId[last.city]
  const saved = history && last
  const who = saved
    ? history.name + ' · ' + (last.ground ? '自由漫游' : localName(history, last.well))
    : '上海 · 滨江井'
  const top = saved ? 'resume' : 'board:' + start.id
  return scene(
    `<header class="opening-title">
      <button data-act="lens:reveal" aria-label="回到全球剖面" title="全球管网 · 重看开场">${engraving}<b>井盖旅行社</b></button>
     </header>
     <div class="opening-tools">
      ${tool('all', '全部城市', 'search')}
      <button class="trip-switch" data-act="lens:menu" aria-label="旅行菜单" aria-expanded="false" aria-controls="trips" title="旅行菜单">
        <svg viewBox="0 0 26 26" stroke="currentColor" stroke-width="1.75" fill="none" aria-hidden="true"><path d="M2 6H24M2 13H24M2 20H24"/></svg>${icon('close')}
      </button>
     </div>
     <nav class="trip-sheet" id="trips" aria-label="旅行菜单" hidden>
       <button data-act="${top}" class="trip-major">${icon('play')}<span>${saved ? '继续旅行' : '从上海下井'}<small>${who}</small></span></button>
       <div class="trip-entries">
        ${link('all', 'search', '全部城市')}
        ${link('tours', 'routes', '特色路线')}
        ${link('letter', 'envelope', '三声回信')}
        ${link('settings', 'gear', '设置')}
       </div>
       <div class="trip-alts">
        ${tool('lens:depart', '全图', 'map')}
        ${tool('lens:surface', '地表', 'globe')}
        ${tool('guide', '旅行手册', 'info')}
        ${tool('sound', j.data.settings.mute ? '开启声音' : '静音', j.data.settings.mute ? 'mute' : 'volume')}
       </div>
     </nav>`,
    'home'
  )
}

export function departure(choices: City[], c: City, j: Journal) {
  const region = j.trio(),
    book = j.book(c)
  const lit = TRIO.includes(c.name) && region.open === TRIO.length
  const list = choices
    .map(
      (
        a
      ) => `<button data-act="pick:${a.id}" class="choice${c === a ? ' selected' : ''}${unlocked(j.book(a)) ? ' unlocked' : ''}" aria-pressed="${c === a}">
   <i></i><span>${a.name}</span>
 </button>`
    )
    .join('')
  return scene(
    header(j, '全球管网', 'atlas') +
      `<div class="or-console">
 <button class="or-kicker" data-act="area:${c.region}">${c.id}　/　${c.country}${icon('arrow')}</button>
 <h1 class="or-city" style="--letters:${Math.max(5, c.name.length)}">${c.name}</h1>
 <div class="or-en" lang="en">${c.en}</div>
 <p class="or-stop">${icon('pin')}${c.lids.A}${total(book) ? `　${total(book)} 分` : ''}</p>
 <nav class="line${lit ? ' lit' : ''}" aria-label="选择出发城市">${list}</nav>
 ${primary('start', '从这里下井')}
 <div class="or-toward">${
   lit
     ? '江南三城已点亮　' + region.score + ' / 540 分'
     : '通往 ' +
       exits(c)
         .map((a) => a.name)
         .join('、')
 }</div>
 </div>`,
    'pick'
  )
}
