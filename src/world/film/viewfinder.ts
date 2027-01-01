import { PerspectiveCamera, Vector3 } from 'three'
import { CourierPortrait, poseTime, sitters, subjectFor, type Sitter } from './portrait'
import type { Stage } from '../stage'
import type { Walker } from '../../game/street'
import { clamp } from '../../game/travel'
import { btn, control, icon } from '../../ui/controls'
import type { Mode } from '../../ui/play'

// A second lens photographs the current set. It never advances the clock or
// moves the live camera, avatar, water, sparks or traffic.
export class Viewfinder {
  private camera = new PerspectiveCamera()
  private yaw = 0
  private tilt = 0
  private frame = 0
  private root: HTMLElement
  private zoom: HTMLInputElement
  private stops: HTMLInputElement
  private saving = false
  private dead = false
  private sitter?: CourierPortrait
  private portrait = false
  private current: Sitter = 'courier'
  private subjects: HTMLSelectElement
  private time = poseTime
  private previous = 0
  private snapshot = { yaw: 0, tilt: 0, zoom: 1, stops: 0 }
  private animate = (clock: number) => {
    if (!this.portrait || this.dead || this.stage.renderer.getContext().isContextLost()) return
    const delta = clock - this.previous
    if (document.hidden || delta < 1000 / 30 - 1) {
      this.frame = requestAnimationFrame(this.animate)
      return
    }
    this.previous = clock
    this.time += Math.min(0.075, delta * 0.001)
    this.draw()
  }
  constructor(
    panel: HTMLElement,
    private stage: Stage,
    private mode: Mode,
    private label: string,
    private walker: Walker | undefined,
    private toast: (text: string, ms?: number) => void
  ) {
    panel.innerHTML =
      '<section class="viewfinder" aria-label="定格取景"><div class="compose-surface"></div>' +
      '<div class="compose-head"><strong>' +
      icon('photo', 'gold') +
      '<span></span><select aria-label="选择拍照角色" class="compose-subject" hidden>' +
      Object.entries(sitters)
        .map(([id, name]) => '<option value="' + id + '">' + name + '</option>')
        .join('') +
      '</select></strong>' +
      btn('picture:portrait', 'paw', '角色照', 'compose-portrait') +
      control('back', 'close', '退出取景') +
      '</div>' +
      '<div class="compose-tools"><p>拖动换角度　·　轻点画面隐藏或显示工具</p><div>' +
      '<label>变焦<input aria-label="变焦" type="range" id="photo-zoom" min="1" max="2.4" step=".05" value="1"><output for="photo-zoom"></output></label>' +
      '<label>曝光<input aria-label="曝光" type="range" id="photo-light" min="-.85" max=".85" step=".05" value="0"><output for="photo-light"></output></label>' +
      '<div class="compose-actions">' +
      btn('picture:reset', 'turn', '复位') +
      btn('picture:save', 'down', '保存照片', 'primary') +
      '</div></div></div></section>'
    const root = (this.root = panel.querySelector<HTMLElement>('.viewfinder')!)
    root.querySelector('strong span')!.textContent = label
    this.subjects = root.querySelector('.compose-subject')!
    if (mode === 'home') this.current = subjectFor(new URL(location.href).searchParams.get('model'))
    this.subjects.onchange = () => {
      this.toast('')
      this.current = subjectFor(this.subjects.value)
      this.caption()
      this.sitter?.select(this.current)
      this.subjects.blur()
      this.action('reset')
    }
    root.querySelector('.compose-portrait')!.setAttribute('aria-pressed', 'false')
    this.zoom = root.querySelector('#photo-zoom')!
    this.stops = root.querySelector('#photo-light')!
    for (const input of [this.zoom, this.stops]) {
      input.oninput = this.request
      input.onpointerup = () => input.blur()
    }
    const field = root.querySelector<HTMLElement>('.compose-surface')!
    let pointer = -1,
      startX = 0,
      startY = 0,
      yaw = 0,
      tilt = 0,
      dragged = false
    field.onpointerdown = (e) => {
      if (pointer !== -1 || e.button !== 0) return
      field.setPointerCapture(e.pointerId)
      pointer = e.pointerId
      startX = e.clientX
      startY = e.clientY
      yaw = this.yaw
      tilt = this.tilt
      dragged = false
      e.preventDefault()
    }
    field.onpointermove = (e) => {
      if (pointer === -1 && this.portrait && e.pointerType === 'mouse' && e.buttons === 0) {
        this.notice(e)
        return
      }
      if (e.pointerId !== pointer) return
      const dx = e.clientX - startX,
        dy = e.clientY - startY
      if (!dragged && Math.hypot(dx, dy) < 4) return
      dragged = true
      const turn = dx / Math.min(800, innerWidth)
      this.yaw = this.portrait ? yaw + turn * 1.52 : clamp(yaw - turn * 1.23, -1, 1)
      this.tilt = clamp(tilt + (dy / Math.min(740, innerHeight)) * 1.72, -1, 1)
      this.request()
    }
    field.onpointerup = (e) => {
      if (pointer !== e.pointerId) return
      pointer = -1
      if (!dragged) {
        if (this.portrait) {
          if (e.pointerType !== 'mouse') this.notice(e)
          this.sitter?.pet(this.time)
        }
        this.action('hide')
      }
    }
    field.onlostpointercapture = field.onpointercancel = (e) => {
      if (pointer === e.pointerId) pointer = -1
    }
    field.addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey) return
        e.preventDefault()
        this.zoom.value = String(this.zoom.valueAsNumber - e.deltaY * 0.0017)
        this.request()
      },
      { passive: false }
    )
    if (mode === 'home') this.changeSubject()
    else this.draw()
  }
  private notice(e: PointerEvent) {
    // Base the vertical response on the eyes, above the centre of the frame.
    this.sitter?.notice(
      clamp((e.clientX - 0.5 * innerWidth) / Math.min(0.46 * innerWidth, 0.67 * innerHeight), -1, 1),
      clamp((0.314 - e.clientY / innerHeight) * 2.2, -1, 1),
      this.time
    )
  }
  private request = () => {
    if (!this.frame && !this.dead) this.frame = requestAnimationFrame(() => this.draw())
  }
  private caption() {
    const { root, current, portrait } = this
    root.querySelector('strong span')!.textContent = portrait ? sitters[current] : this.label
    const note = root.querySelector('.compose-tools p')!
    if (!portrait || this.stage.settings.gentle) note.textContent = '拖动换角度　·　轻点画面隐藏或显示工具'
    else
      note.textContent =
        current === 'courier'
          ? '拖动换角度　·　轻点让它眨眼，再点显示工具'
          : '拖动换角度　·　轻点摸摸它，再点显示工具'
  }
  private changeSubject() {
    this.toast('')
    this.portrait = !this.portrait
    const { root, portrait } = this
    root.classList.toggle('portrait-view', portrait)
    const toggle = root.querySelector('.compose-portrait')!
    toggle.setAttribute('aria-pressed', String(portrait))
    toggle.querySelector('span')!.textContent = portrait ? '回到现场' : '角色照'
    if (this.mode === 'home') {
      toggle.setAttribute('data-act', 'back')
      toggle.removeAttribute('aria-pressed')
      toggle.innerHTML = icon('globe') + '<span>全球管网</span>'
      root.querySelector('.compose-head .circle')?.remove()
    }
    this.subjects.hidden = !portrait
    this.subjects.value = this.current
    this.caption()
    if (portrait) {
      this.snapshot = {
        yaw: this.yaw,
        tilt: this.tilt,
        zoom: this.zoom.valueAsNumber,
        stops: this.stops.valueAsNumber
      }
      this.sitter ??= new CourierPortrait(this.stage)
      this.sitter.select(this.current)
      this.action('reset')
    } else {
      const { yaw, tilt, zoom, stops } = this.snapshot
      this.yaw = yaw
      this.tilt = tilt
      this.zoom.valueAsNumber = zoom
      this.stops.valueAsNumber = stops
      this.draw()
    }
  }
  draw(printing = false) {
    cancelAnimationFrame(this.frame)
    this.frame = 0
    if (this.dead || this.stage.renderer.getContext().isContextLost()) return
    const { stage, mode, walker: w } = this
    const zoom = this.zoom.valueAsNumber,
      stops = this.stops.valueAsNumber
    this.root.querySelector('output[for=photo-zoom]')!.textContent = zoom.toFixed(2) + '×'
    this.root.querySelector('output[for=photo-light]')!.textContent = (stops > 0 ? '+' : '') + stops.toFixed(2)
    if (this.portrait) {
      let top = 0,
        bottom = 0
      if (!printing && !this.root.classList.contains('unobstructed') && innerWidth < innerHeight * 1.3) {
        top = this.root.querySelector('.compose-portrait')!.getBoundingClientRect().bottom / innerHeight
        bottom = 1 - this.root.querySelector('.compose-tools p')!.getBoundingClientRect().top / innerHeight
      }
      this.sitter!.draw(this.time, Math.PI * this.yaw, this.tilt, zoom, stops, top, bottom, printing)
      if (!stage.settings.gentle) this.frame = requestAnimationFrame(this.animate)
      return
    }
    const fixed = mode === 'look' || w?.atPane
    const street = mode === 'walk' && w && !w.tracking && !fixed
    const tunnel = mode === 'ride' || mode === 'junction' || mode === 'fault' || mode === 'reward'
    const view = this.camera.copy(stage.camera, false)
    const range = fixed ? 0 : Math.min(4.6, stage.sceneSet?.optics?.focus ?? 2)
    const eye = view.position.clone()
    const pivot = view.getWorldDirection(new Vector3()).multiplyScalar(range).add(eye)
    const yaw = fixed ? 0.092 : tunnel ? 0.275 : mode === 'dock' ? 0.21 : street ? 0.48 : 0.39
    if (this.yaw || this.tilt) {
      view.rotateY(yaw * this.yaw)
      view.rotateX(this.tilt * (fixed ? 0.062 : this.tilt < 0 ? 0.238 : 0.106))
      view.position.copy(pivot).addScaledVector(view.getWorldDirection(new Vector3()), -range)
      if (!fixed) {
        // Never put the camera below the water, cobbles or a bridge deck.
        const floor = street ? w.layout.height(view.position.x, view.position.z) + 0.34 : 0.135
        view.position.y = Math.max(view.position.y, Math.min(eye.y, floor))
        if (street) {
          const delta = view.position.clone().sub(pivot)
          const horizontal = Math.hypot(delta.x, delta.z)
          if (horizontal > 0.001) {
            const safe = w.layout.cameraRange(
              pivot,
              pivot.y,
              delta.x / horizontal,
              delta.z / horizontal,
              delta.y / horizontal,
              horizontal
            )
            if (safe < horizontal) view.position.copy(pivot).addScaledVector(delta, safe / horizontal)
          }
        }
      }
    }
    view.zoom *= zoom
    stage.frame(view, stops)
  }
  action(id: string) {
    if (this.dead) return
    if (id === 'portrait') this.changeSubject()
    else if (id === 'hide') {
      this.root.classList.toggle('unobstructed')
      if (this.portrait) this.draw()
      this.toast('')
    } else if (id === 'reset') {
      this.time = poseTime
      this.previous = performance.now()
      this.sitter?.resetAttention()
      this.yaw = this.tilt = 0
      this.zoom.value = '1'
      this.stops.value = '0'
      this.draw()
    } else if (id === 'save' && !this.saving) {
      // WebGL need not retain its back buffer between frames. Export inside
      // the render task. Buttons and labels live outside this canvas.
      if (this.stage.renderer.getContext().isContextLost()) return
      this.saving = true
      const title = this.portrait ? sitters[this.current] : this.label.replaceAll(' ', '')
      const done = (file: Blob | null) => {
        this.saving = false
        if (!file) {
          this.toast('照片未能保存，请重试。')
          return
        }
        const a = document.createElement('a')
        const time = new Date().toISOString().replace(/[-:T.Z]/g, '')
        a.download = '井盖旅行社-' + title + '-' + time + '.png'
        a.href = URL.createObjectURL(file)
        document.body.append(a)
        a.click()
        a.remove()
        setTimeout(() => URL.revokeObjectURL(a.href), 15000)
        if (!this.dead) this.toast('已生成无界面照片', 1700)
      }
      try {
        this.draw(true)
        this.stage.canvas.toBlob(done, 'image/png')
        if (this.portrait) this.draw()
      } catch {
        done(null)
      }
    }
  }
  dispose() {
    this.dead = true
    cancelAnimationFrame(this.frame)
    this.sitter?.dispose()
    this.sitter = undefined
    this.root.remove()
    if (!this.stage.renderer.getContext().isContextLost()) this.stage.frame()
    this.toast('')
  }
}
