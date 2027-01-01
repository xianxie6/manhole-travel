import './repairs.css'
import { CRACK, type Repair } from '../game/repair'
import { FAULTS } from '../game/network'
import { $, btn, key, icon } from './controls'

// The SVG is the instrument's input plane. Only reticles, focus, and progress
// are drawn on it. The moving parts, water and tools live in RepairBay.
function reticles(m: Repair) {
  if (m.sluice)
    return `<g transform="translate(142 111)" fill="none">
      <circle id="valve-progress" r="104" stroke-width="3.4" transform="rotate(-90)" pathLength="360"
        stroke-dasharray="360" stroke-dashoffset="360" stroke="#65fff3"/>
      <g id="wheel" stroke="#ffe8ac" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">
        <path d="M26-99A103 103 0 0 1 70-75l-1-12m1 12-12-1"/>
      </g></g>`
  if (m.kind === 0)
    return `<g id="sleeve" fill="currentColor" stroke="#071722" stroke-width="1.75" stroke-linejoin="round">
      <path d="M-8 49L0 37 8 49Z"/><path d="M-7 194H7L0 204Z"/></g>`
  if (m.kind === 1)
    return CRACK.map(
      ([x, y], i) => `
      <g id="leak${i}" transform="translate(${x} ${y})" class="droplet">
        <circle fill="none" stroke="#c2f7ff" r="11.4" stroke-width="1.43" stroke-dasharray="13.9 4"/>
        <path d="M-6 0l4 4L6-5" fill="none" stroke="#dbfff0" stroke-width="2.5" stroke-linecap="round"/>
      </g>`
    ).join('')
  return [0, 1]
    .map(
      (i) => `
      <g id="elbow${i}" class="elbow" transform="translate(250 ${i ? 58 : 164})" role="button"
        tabindex="0" aria-label="旋转${i ? '上' : '下'}弯管" data-act="elbow:${i}">
        <circle r="52" fill="transparent"/>
        <g id="pipe${i}" transform="rotate(${i ? 180 : 0})" fill="none" stroke="currentColor"
          stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
          <path class="rotate-hint" d="M69-24Q80 0 69 24l11-5m-11 5-4-12"/>
          <path class="linked" d="M65 0l5 5 11-13"/>
        </g>
      </g>`
    )
    .join('')
}
export function workbench(m: Repair, practice = false) {
  const tip = m.sluice
    ? '按住红轮顺时针转一圈，打开水闸'
    : [
        '指针对准青色区时锁紧，正中金色区更精准',
        '按住拖过 9 处漏点，试试一笔补完',
        '点击圆盘转动弯管，让水从左下流向右上'
      ][m.kind]
  const title = m.sluice ? '闸船清淤' : FAULTS[m.kind]
  const instruction =
    m.kind === 0
      ? btn('lock', m.sluice ? 'turn' : 'check', m.sluice ? '转动一格' : '锁紧接环', 'primary', '空格')
      : '<strong id="puzzle-progress" aria-live="polite"></strong>'
  return `<div class="bench" data-tool="${m.sluice ? 'gate' : ['slide', 'seal', 'bend'][m.kind]}">
    <div class="bench-title"><h1>${title}</h1><p>${tip}</p></div>
    <svg id="mechanism" aria-label="${title}" viewBox="0 0 500 222">${reticles(m)}</svg>
    <div class="bench-foot"><div class="bench-action">${instruction}</div>
      <div class="bench-finished" role="status">${icon('check')}<strong id="repair-result"></strong>
        ${practice ? btn('again', 'turn', '再试一次', 'outline', 'R') : ''}
      </div>
      <small id="advice"></small>
    </div>
    <button id="help" data-act="assist" hidden>${m.sluice ? '帮我开闸' : ['帮我对齐', '补完漏点', '帮我转好一个'][m.kind]}</button>
    ${btn('abandon', 'left', practice ? '返回游戏' : '退出维修', 'quit', 'Esc')}
  </div>`
}

function setLabel(node: Element, label: string) {
  if (node.textContent !== label) node.textContent = label
}
export function refreshBench(m: Repair) {
  const svg = $<SVGSVGElement>('#mechanism')
  if (!svg) return
  const helper = $<HTMLButtonElement>('#help')
  helper.hidden = !m.helpAvailable || m.done
  const advice = $('#advice')
  const bench = $('.bench')
  bench.classList.toggle('finished', m.done)
  if (m.sluice) {
    $('#wheel').setAttribute('transform', 'rotate(' + m.degrees + ')')
    $('#valve-progress').setAttribute('stroke-dashoffset', String(360 - m.degrees))
    setLabel(advice, '闸门开启　' + Math.floor(m.degrees / 3.6) + '%')
  } else if (m.kind === 0) {
    $('#sleeve').setAttribute('transform', 'translate(' + (105 + 290 * m.cursor) + ' 0)')
    svg.classList.toggle('miss', m.flash > 0)
    svg.classList.toggle('ready', m.ready)
    setLabel(advice, m.flash > 0 ? '已放慢，再试一次' : '')
  } else if (m.kind === 1) {
    CRACK.forEach((_, i) => $('#leak' + i).classList.toggle('sealed', m.covered.has(i)))
    setLabel($('#puzzle-progress'), '已贴补　' + m.covered.size + ' / ' + CRACK.length)
    setLabel(
      advice,
      m.misses && document.body.dataset.input !== 'keyboard'
        ? '继续拖过剩下的蓝点。'
        : document.body.dataset.input === 'keyboard'
          ? '按空格逐点贴补'
          : ''
    )
  } else {
    for (const i of [0, 1] as const) {
      $('#pipe' + i).classList.toggle('live', i === 0 ? m.firstOpen : m.path === 2)
      $('#elbow' + i).setAttribute(
        'aria-label',
        '旋转' +
          (i ? '上' : '下') +
          '弯管，开口朝' +
          ['上和右', '右和下', '下和左', '左和上'][m.rotations[i] % 4]
      )
    }
    setLabel($('#puzzle-progress'), '已转 ' + m.turns + ' 次　·　最少 ' + m.minimum + ' 次')
    if (m.firstOpen) setLabel(advice, '下弯管接通了。')
    else if (!advice.firstElementChild)
      advice.innerHTML = '<span class="bend-keys">' + key('1') + ' 转下管　 ' + key('2') + ' 转上管</span>'
  }
  if (m.done) {
    setLabel($('#repair-result'), m.precise ? '精准维修' : '水流已恢复')
    setLabel(
      $('.bench-title p'),
      m.sluice
        ? '闸门已打开，淤沙已冲净'
        : ['接环已锁紧，管内压力恢复正常', '9 处漏点全部封好', '两段弯管接通，水流恢复正常'][m.kind]
    )
  }
}
