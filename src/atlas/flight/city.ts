import * as T from 'three'
import { Kit, Beacons, smooth, type NumberField, type SceneMaps } from './construction'
import { sky, vapour, pin } from './atmosphere'
import { buildings } from './skyline'
import { crossing } from './rail'
import { Mirror } from './river'
import { embankment } from './bund'
import { skylineClip } from './visibility'
import { pedestrians } from './walkers'
import { gulls } from './gulls'
import { ferries } from './ferries'
import { center, manhole } from './manhole'

import { RakingLight } from './sun'
import { riversideTrack } from './track'
import { dive } from './timing'

export class Riverside {
  readonly scene = new T.Scene()
  private sun
  private traffic
  private walkers
  private ferries
  private quay
  constructor(k: Kit, maps: SceneMaps, time: NumberField) {
    const scene = this.scene
    this.sun = new RakingLight(k)
    sky(k, scene, maps, true)
    crossing(k, scene, maps, time)
    const lamps = new Beacons()
    const { body } = buildings(k, scene, maps, time, lamps)
    this.traffic = embankment(k, scene, maps, time, lamps, body)
    lamps.bake(k, scene)
    this.walkers = pedestrians(k, scene, maps, time)
    gulls(k, scene, maps, time)
    this.ferries = ferries(k, scene, body)
    const water = new Mirror(k, maps, scene, time)
    this.quay = manhole(k, scene, maps, time, water)
    vapour(k, scene, time, true)
    const clip = skylineClip(scene)
    scene.onBeforeRender = (_renderer, _scene, camera) => clip(camera)
  }
  compose(c: T.PerspectiveCamera, t: number, w: number, h: number) {
    const [height, lateral, upstream, pitch, yaw, roll, fov] = riversideTrack(t)
    c.aspect = w / h
    const phone = smooth(1.54 - c.aspect, 0, 1.117)
    // Raise the portrait lens while it is still over the trees. Widening
    // only once the lid starts moving makes the well appear to shrink.
    const sink = 1 - smooth(t, dive.drop, 5.054)
    const atGate = smooth(t, 3.537, dive.open) * sink
    // A portrait lens cannot see both shores at once. Sweep from the
    // broadcast tower to the Customs House before following the pavement.
    const drift = smooth(t, 1.45, 1.87) * (1 - smooth(t, 2.031, 2.432))
    const clock = smooth(t, 2.064, 2.595) * (1 - smooth(t, 2.736, 3.51))
    const narrow = smooth(0.596 - c.aspect, 0, 0.19)
    c.fov = fov + phone * (12.2 + atGate * (17.13 + narrow * 3.18))
    c.near = Math.max(0.013, Math.min(1.23, height * 0.0021))
    c.far = 1350 + 2640 * smooth(height, 0.2, 2.45)
    const retreat = (0.583 + 0.264 * narrow) * phone * sink
    const wide = 1 + retreat * smooth(t, 3.383, 4.146)
    const up = height + Math.min(2.16, Math.max(height, 0)) * retreat * smooth(t, 3.046, 3.727)
    c.position.set(center.x + lateral * wide, up, upstream * wide)
    c.rotation.set(
      pitch - phone * 0.019 * atGate,
      -(yaw + 0.192 * drift * phone - 0.322 * clock * phone + 0.013 * phone * atGate),
      roll,
      'YXZ'
    )
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    this.quay.update(t, c)
    this.ferries(t)
    this.walkers(t)
    this.traffic(t)
    return pin(center, c)
  }
  invalidate() {
    this.sun.invalidate()
  }
  mirror(r: T.WebGLRenderer, c: T.PerspectiveCamera) {
    this.sun.capture(r, this.scene)
    this.quay.reflect(r, c)
  }
}
