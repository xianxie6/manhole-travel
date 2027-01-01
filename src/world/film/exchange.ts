import * as T from 'three'
import { Kit, group, v } from '../kit'
import { daylight, seep } from './daylight'
import { vapour } from './vapour'
import { valveRoom } from './valveRoom'
import { Stock, smooth, type NumberField } from '../../atlas/flight/construction'
import { exits, start, type City } from '../../game/network'
import type { SetPiece, Stage } from '../stage'
import { depotFinish } from './concourse'
import { ironHall, signboards } from './portals'

// A shaft of light with discrete, accelerating drips. The light is anchored
// to the collector, so it separates from the ladder in the crane move.
function spray(k: Kit, scene: T.Scene, t: NumberField) {
  const fixture = group(scene, -2.26, 3.45, -0.43)
  daylight(k, fixture, t, 3.437, 0.647, 1.619, new T.Vector2(0.51, 0.12), false, 1.19)
  seep(k, fixture, t, 3.45, 0.627, 117, 710)
  return fixture
}

export class Exchange implements SetPiece {
  readonly scene = new T.Scene()
  readonly k = new Kit()
  readonly optics = { focus: 4.44, blur: 0.91, exposure: 1.029, shadows: true, occlusion: 1 }
  readonly time = { value: 0 }
  private look
  private needle
  private signs
  private age = 2
  private looking = 0.786
  private target = 0
  private acknowledge = 1
  motion = 0
  constructor(
    public stage: Stage,
    way?: City,
    readonly city: City = start
  ) {
    const { scene, k } = this
    const paint = (this.look = depotFinish(k, stage, scene, this.time))
    const b = new Stock(k, paint.metal)
    ironHall(k, scene, b, paint.brick)
    this.signs = signboards(k, scene, b, exits(this.city, way))
    this.needle = valveRoom(k, scene, b)
    b.bake(scene)
    paint.mirror.special.push(spray(k, scene, this.time))
    if (!stage.low && !stage.settings.gentle) {
      const plume = vapour(
        k,
        scene,
        [
          { origin: v(4.387, 2.313, -3.421), direction: v(-0.942, 0, 0.337), size: 0.95 },
          { origin: v(-4.574, 2.036, -6.402), direction: v(0.737, 0, 0.676), size: 0.819 },
          { origin: v(1.817, 0.817, -5.767), direction: v(0.864, 0, 0.504), size: 0.724 }
        ],
        this.time,
        stage.weathering
      )
      paint.mirror.special.push(plume)
    }
    const sh = k.shadow(scene, 1.662, 0.924, 0.021, 0.012, 0.062, 0.932)
    paint.mirror.special.push(sh)
    for (const s of [-1, 1]) {
      const foot = k.shadow(scene, 0.357, 0.656, s * 0.152, 0.02, 0, 0.871)
      paint.mirror.special.push(foot)
    }
  }
  begin(arrive: boolean, way?: City) {
    this.looking = arrive ? 0.147 : 0.786
    this.target = 0
    this.age = arrive && !this.stage.settings.gentle ? 0 : 3.96
    this.acknowledge = 1
    this.destinations(way)
    this.update(0)
  }
  destinations(way?: City) {
    const pair = exits(this.city, way)
    this.signs.forEach((s, i) => s.set(pair[i]))
  }
  get entering() {
    return this.age < 0.73
  }
  skip() {
    this.age = 3.96
  }
  update(dt: number) {
    const { camera: cam, mole, settings } = this.stage
    const age = (this.age += Math.min(0.083, dt))
    const t = (this.time.value += settings.gentle ? 0 : dt)
    this.needle.rotation.z = -0.42 + 0.085 * Math.sin(2.75 * t) + 0.016 * Math.sin(19 * t)
    const settle = 1 - smooth(age, 0.0, 0.82)
    const push = settle * settle
    this.motion = 0.51 * push
    const phone = smooth(1.42 - cam.aspect, 0, 0.989)
    const narrow = Math.max(0, 0.515 - cam.aspect)
    const sway = settings.gentle ? 0 : Math.sin(t * 0.487)
    const distance = 4.521 + phone * 1.832 + narrow * 17.9
    cam.position.set(
      -0.034 + 0.021 * sway + phone * 0.161 - 1.629 * push,
      1.229 + 0.307 * phone + push * 2.012,
      distance + settle * 0.374 - push * 1.379
    )
    cam.fov = 49.1 + phone * 37.74 + settle * 17
    cam.rotation.set(
      0.064 - 0.054 * phone - 0.603 * push,
      -0.004 - 0.077 * phone - 0.23 * push,
      0.123 * push,
      'YXZ'
    )
    this.optics.focus = distance + 0.43 + settle * 1.35
    mole.root.position.set(0.449 * phone, 0.012, -0.06 + settle * 0.218 + phone * 1.26)
    mole.root.scale.setScalar(0.957 + 0.427 * phone)
    mole.root.rotation.y = 0.097
    // The speaker's head follows the sign the player points at. The boots
    // and their shadows remain planted while the neck turns.
    const gaze = this.target < 0 ? 0.893 : this.target > 0 ? -0.959 : 0.749 + 0.051 * sway
    this.looking += (gaze - this.looking) * (settings.gentle ? 1 : 1 - Math.exp(-dt * 6.24))
    // An interruptible greeting. Reading either sign takes priority and
    // no input, including a route click, depends on the gesture finishing.
    this.acknowledge = T.MathUtils.clamp(this.acknowledge + (this.target ? -2.04 : 1.31) * dt, 0, 1)
    const beat = age % 13.6
    const glance = smooth(beat, 0.62, 1.64) * (1 - smooth(beat, 2.74, 3.81))
    const turn = settings.gentle ? 0 : glance * smooth(this.acknowledge, 0, 1)
    const wave = age > 4 ? 0 : turn * smooth(age, 1.19, 1.73) * (1 - smooth(age, 2.39, 2.89))
    mole.skate(t, settle * 2.627, 0.016 * sway, false, this.looking, turn, wave)
    if (turn > 0) mole.attend(cam.position, turn, 0.062 * turn)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  align(actions: NodeListOf<HTMLElement>) {
    const cam = this.stage.camera
    this.target = 0
    this.signs.forEach(({ board, highlight }, i) => {
      const action = actions[i]
      if (!action) return
      board.updateWorldMatrix(true, false)
      const a = v(-0.5, 0.5, 0).applyMatrix4(board.matrixWorld).project(cam)
      const b = v(0.5, -0.5, 0).applyMatrix4(board.matrixWorld).project(cam)
      const x = (2 + a.x + b.x) * 25,
        y = (2 - a.y - b.y) * 25
      action.style.left = x.toFixed(3) + '%'
      action.style.top = y.toFixed(3) + '%'
      action.style.width = (Math.abs(b.x - a.x) * 51.7).toFixed(3) + '%'
      action.style.height = (Math.abs(b.y - a.y) * 52.9).toFixed(3) + '%'
      const chosen = action.matches(':hover,:focus-visible')
      if (chosen) this.target = i ? 1 : -1
      highlight(chosen)
    })
  }
  reflective(r: T.WebGLRenderer, cam: T.PerspectiveCamera) {
    r.shadowMap.needsUpdate = true
    this.look.mirror.capture(r, cam)
  }
  dispose() {
    this.look.key.shadow.dispose()
    this.k.dispose()
    this.scene.clear()
  }
}
