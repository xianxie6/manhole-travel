import { Stage } from '../stage'
import { RepairBay } from './bay'
import { Repair } from '../../game/repair'
import type { Settings } from '../../game/save'
import type { Soundscape } from '../../game/audio'
import { finishTool, guideTool, repairKey, useTool } from '../../game/tools'
import { Controls } from '../../game/input'
import { $, icon } from '../../ui/controls'
import { workbench, refreshBench } from '../../ui/repairs'

// No journal or award callback here. The same controls and rig as a live
// repair can be rehearsed in any order without moving a city checkpoint.
export function workshop(prefs: Settings, audio: Soundscape) {
  const canvas = $<HTMLCanvasElement>('#scene')
  const stage = new Stage(canvas, prefs)
  document.title = '井盖旅行社 · 检修练习'
  document.body.classList.add('workshop')
  document.body.classList.toggle('gentle', prefs.gentle)
  document.body.dataset.mode = 'repair'
  $('#hud').innerHTML = `<div class="workshop-head"><b>${icon('repair')}检修练习 <small>不计分</small></b>
    <nav aria-label="切换练习">${['接环', '补缝', '弯管', '水闸'].map((s, i) => `<button data-act="tool:${i}">${s}</button>`).join('')}</nav></div>`
  let bay: RepairBay, m: Repair, plane: SVGSVGElement
  let slot = 0,
    last = 0,
    lost = false,
    complete = false
  function choose(index: number) {
    controls.clear()
    bay?.dispose()
    slot = index
    m = new Repair(index === 1 ? 1 : index === 2 ? 2 : 0, 4, index === 3)
    complete = false
    document
      .querySelectorAll('.workshop-head nav button')
      .forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)))
    $('#screen').innerHTML = workbench(m, true)
    plane = $<SVGSVGElement>('#mechanism')
    bay = new RepairBay(stage, m)
    refreshBench(m)
    bay.draw(0, plane)
    last = performance.now()
  }
  function feedback() {
    refreshBench(m)
    if (m.done && !complete) {
      complete = true
      finishTool(m, audio)
      audio.cue('repair')
    }
  }
  function act(command: string) {
    if (command === 'abandon') {
      const main = new URL(location.href)
      main.hash = ''
      location.replace(main.href)
      return
    }
    if (lost) return
    if (command.startsWith('tool:') || command === 'again') {
      audio.cue('select')
      choose(command === 'again' ? slot : Number(command.slice(5)))
      return
    }
    useTool(m, command, audio)
    feedback()
  }
  const controls = new Controls(
    () => (lost ? false : 'repair'),
    (code) => {
      if (code === 'Escape') return act('abandon')
      if (code === 'KeyR') return act('again')
      const button = document.activeElement?.closest<SVGElement>('.elbow')
      if (button && (code === 'Space' || code === 'Enter')) return act(button.dataset.act!)
      const command = repairKey(m, code)
      if (command) act(command)
    },
    () => {},
    (x, y, init) => {
      guideTool(m, x, y, init, audio)
      feedback()
    },
    () => m?.release(),
    () => audio.unlock()
  )
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-act]')
    if (!el) return
    if (el instanceof HTMLButtonElement && e.detail > 0) el.blur()
    act(el.dataset.act!)
  })
  window.addEventListener('resize', () => {
    stage.resize()
    if (!lost) bay.draw(0, plane)
  })
  window.addEventListener('blur', () => controls.clear(true))
  document.addEventListener('visibilitychange', () => {
    last = performance.now()
    controls.clear(true)
    audio.setPaused(document.hidden || lost)
  })
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    lost = true
    controls.clear(true)
    audio.setPaused(true)
    $('#toast').textContent = '正在恢复检修画面…'
    $('#toast').classList.add('on')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    stage.relight()
    lost = false
    last = performance.now()
    audio.setPaused(document.hidden)
    $('#toast').classList.remove('on')
  })
  function frame(now: number) {
    requestAnimationFrame(frame)
    if (lost || document.hidden) return
    const dt = Math.max(0, Math.min(0.12, (now - last) * 0.001))
    last = now
    m.tick(dt)
    if (!m.done) refreshBench(m)
    bay.draw(dt, plane)
    audio.update('repair', 0, 4, 0, m.leakLevel)
    stage.measure(dt)
  }
  choose(0)
  $('#boot').remove()
  requestAnimationFrame(frame)
}
