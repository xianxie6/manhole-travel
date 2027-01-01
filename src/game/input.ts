import type { Mode } from '../ui/play'
import { clamp } from './travel'
import { $ } from '../ui/controls'

export class Controls {
  keys = new Set<string>()
  ignored = new Set<string>()
  stick?: { id: number; ox: number; oy: number; handle: HTMLElement }
  aim?: { id: number; x: number; y: number }
  gas = -1
  dx = 0
  dy = 0
  drag = -1
  constructor(
    private mode: () => Mode | false,
    private keyAction: (code: string) => void,
    private gaze: (x: number, y: number) => void,
    private paint: (x: number, y: number, init: boolean) => void,
    private release: () => void,
    private wake: () => void
  ) {
    if (matchMedia('(pointer:coarse)').matches) document.body.dataset.input = 'touch'
    window.addEventListener('keydown', (e) => {
      if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return
      const focused = document.activeElement
      if (focused instanceof HTMLInputElement || focused instanceof HTMLSelectElement) {
        if (e.code === 'Escape') {
          e.preventDefault()
          this.keyAction('Escape')
        }
        return
      }
      if (
        focused instanceof HTMLElement &&
        focused.closest('button,[role=button]') &&
        focused.matches(':focus-visible') &&
        ['Space', 'Enter'].includes(e.code)
      )
        return
      this.wake()
      if (this.ignored.has(e.code) || e.repeat) return
      if (!/^(Tab|F\d+)$/.test(e.code)) e.preventDefault()
      if (e.code === 'Tab') return
      document.body.dataset.input = 'keyboard'
      if (this.mode()) this.keys.add(e.code)
      else this.ignored.add(e.code)
      this.keyAction(e.code)
    })
    window.addEventListener('keyup', (e) => {
      this.ignored.delete(e.code)
      this.keys.delete(e.code)
    })
    window.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return
      this.wake()
      if (e.pointerType === 'touch') document.body.dataset.input = 'touch'
      const target = e.target as HTMLElement
      const mode = this.mode()
      if (!mode) return
      const joystick = target.closest<HTMLElement>('[data-stick]')
      const throttle = target.closest<HTMLElement>('[data-hold]')
      if (joystick) {
        const rect = joystick.getBoundingClientRect()
        this.stick = {
          id: e.pointerId,
          ox: rect.x + rect.width / 2,
          oy: rect.y + rect.height / 2,
          handle: joystick.querySelector('span')!
        }
        joystick.setPointerCapture(e.pointerId)
        this.move(e)
        e.preventDefault()
        return
      }
      if (throttle) {
        throttle.setPointerCapture(e.pointerId)
        this.gas = e.pointerId
        throttle.classList.add('pressed')
        e.preventDefault()
        return
      }
      if (target.closest('button,input,[data-act],select,a')) return
      if (mode === 'repair' && target.closest('#mechanism')) {
        // A second finger must not steal an in-progress seal or wheel turn.
        if (this.drag !== -1 || !e.isPrimary) return
        const m = $<SVGSVGElement>('#mechanism')
        m.setPointerCapture(e.pointerId)
        this.drag = e.pointerId
        this.trace(e, true)
        e.preventDefault()
      } else if (['walk', 'look', 'peek'].includes(mode)) {
        this.aim = { id: e.pointerId, x: e.clientX, y: e.clientY }
        $('#game').setPointerCapture(e.pointerId)
        e.preventDefault()
      }
    })
    window.addEventListener('pointermove', (e) => this.move(e))
    const up = (e: PointerEvent) => {
      if (this.stick?.id === e.pointerId) this.clearStick()
      if (this.gas === e.pointerId) {
        this.gas = -1
        $('[data-hold]')?.classList.remove('pressed')
      }
      if (this.aim?.id === e.pointerId) this.aim = undefined
      if (this.drag === e.pointerId) {
        this.drag = -1
        this.release()
      }
    }
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('lostpointercapture', (e) => {
      if (e.pointerId === this.drag) up(e)
    })
    window.addEventListener('contextmenu', (e) => {
      if (!(e.target instanceof HTMLInputElement)) e.preventDefault()
    })
  }
  private trace(e: PointerEvent, init = false) {
    const svg = $<SVGSVGElement>('#mechanism')
    const m = svg?.getScreenCTM()
    if (!m) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    this.paint(p.x, p.y, init)
  }
  private move(e: PointerEvent) {
    if (this.aim?.id === e.pointerId) {
      const a = this.aim
      const diffX = e.clientX - a.x,
        diffY = e.clientY - a.y
      if (diffX * diffX + diffY * diffY > 1) {
        a.x = e.clientX
        a.y = e.clientY
        this.gaze(
          (-diffX * 3.9) / Math.min(942, Math.max(370, innerWidth)),
          (-diffY * 1.75) / Math.max(innerHeight, 345)
        )
      }
    }
    if (this.stick?.id === e.pointerId) {
      const { ox, oy, handle } = this.stick,
        dx = e.clientX - ox,
        dy = e.clientY - oy
      const d = Math.max(Math.hypot(dx, dy), 39)
      this.dx = dx / d
      this.dy = -dy / d
      handle.style.transform = 'translate(' + this.dx * 34 + 'px,' + -this.dy * 34 + 'px)'
    }
    if (this.drag === e.pointerId) this.trace(e)
  }
  private clearStick() {
    if (this.stick) this.stick.handle.style.transform = ''
    this.dx = this.dy = 0
    this.stick = undefined
  }
  has(...codes: string[]) {
    return codes.some((k) => this.keys.has(k))
  }
  get horizontal() {
    return clamp(
      Number(this.has('KeyD', 'ArrowRight')) - Number(this.has('KeyA', 'ArrowLeft')) + this.dx,
      -1,
      1
    )
  }
  get vertical() {
    return clamp(Number(this.has('KeyW', 'ArrowUp')) - Number(this.has('KeyS', 'ArrowDown')) + this.dy, -1, 1)
  }
  get boosting() {
    return this.gas !== -1 || this.has('ShiftLeft', 'ShiftRight')
  }
  get running() {
    return this.boosting || Math.hypot(this.dx, this.dy) > 0.85
  }
  clear(focusLost = false) {
    if (focusLost) this.ignored.clear()
    else for (const k of this.keys) this.ignored.add(k)
    this.keys.clear()
    this.clearStick()
    this.gas = -1
    this.aim = undefined
    this.drag = -1
    this.release()
    $('[data-hold]')?.classList.remove('pressed')
  }
}
