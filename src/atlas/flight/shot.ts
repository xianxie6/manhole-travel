import * as T from 'three'
export { WebGLRenderer } from 'three'
import { Kit, flightMap, smooth, type SceneMaps } from './construction'
import { sky, vapour, terminal, pin } from './atmosphere'
import { flyover } from './rail'
import { Shutter } from './optics'
import { Riverside } from './city'
import { dive } from './timing'

export async function loadMaps() {
  const maps: SceneMaps = {}
  const loaded = await Promise.allSettled(
    ['steel', 'bluestone', 'basalt', 'estuaries', 'bund-air', 'curtain'].map(async (key) => {
      maps[key] = await flightMap(key)
    })
  )
  const error = loaded.find((result) => result.status === 'rejected')
  if (error?.status === 'rejected') {
    for (const map of Object.values(maps)) map.dispose()
    throw error.reason
  }
  // Let the existing travel sequence play even when the optional detail
  // maps cannot be decoded (e.g. an old offline cache).
  await Promise.all(
    ['courses', 'courts', 'arcade'].map(async (key) => {
      try {
        maps[key] = await flightMap(key)
      } catch {
        // Each material supplies a local alternative with the same sampler type.
      }
    })
  )
  return maps
}

export class Flight {
  readonly kit = new Kit()
  readonly valley = new T.Scene()
  camera = new T.PerspectiveCamera(60, 16 / 9, 0.115, 3200)
  clock = { value: 0 }
  shutter = new Shutter(this.kit)
  private train
  private city?: Riverside
  prepare() {
    return (this.city ??= new Riverside(this.kit, this.maps, this.clock))
  }
  private generation = 0
  private primed = false
  private live = true
  invalidate() {
    // Render-target pixels are lost with the WebGL context. Re-expose the
    // static shadow film and discard transforms recorded before the loss.
    this.generation++
    this.primed = false
    this.city?.invalidate()
    this.shutter.invalidate()
  }
  prime(r: T.WebGLRenderer) {
    if (this.primed || r.getContext().isContextLost()) return
    this.primed = true
    const generation = this.generation
    const city = this.prepare()
    if (r.extensions.has('KHR_parallel_shader_compile')) {
      // Both optical planes share the atlas context. Link the city programs
      // before entering the cloud, without reading back the screen.
      const c = new T.PerspectiveCamera()
      city.compose(c, 1.58, 192, 108)
      void this.shutter
        .warm(r, [this.valley, city.scene], c)
        .then((ready) => {
          if (!ready || !this.live || generation !== this.generation || r.getContext().isContextLost()) return
          const was = r.getRenderTarget()
          const sample = new T.WebGLRenderTarget(192, 108)
          try {
            city.mirror(r, c)
            r.setRenderTarget(sample)
            r.render(city.scene, c)
          } finally {
            r.setRenderTarget(was)
            sample.dispose()
          }
        })
        .catch(() => {
          /* the first visible draw can also upload the materials */
        })
    }
  }
  constructor(readonly maps: SceneMaps) {
    const k = this.kit
    sky(k, this.valley, maps)
    this.train = flyover(k, this.valley, maps, this.clock)
    vapour(k, this.valley, this.clock)
  }
  compose(w: number, h: number, time: number, t = 0, from = 0, dx = 0, dy = 0) {
    const c = this.camera
    this.clock.value = time
    this.train(time)
    c.aspect = w / h
    c.clearViewOffset()
    const short = smooth(1.7 - c.aspect, 0, 1.21)
    const p = smooth(t, 0, 1.37)
    const dst = 229 * p * p
    c.near = 0.16
    c.far = 3200
    c.fov = 60 + short * 12.7 + 9 * p + from * 2.9
    const shift = (1 - p) * (1 - from)
    c.position.set(
      -0.4 * dx * shift + from * 8.4 + dst * 0.2 + smooth(dst, 43, 135) * 6,
      0.11 * dy * shift + from * 3 - 9.4 * p - 8 * p * p,
      from * 14.7 - dst
    )
    const sweep = smooth(from, 0.163, 0.721)
    c.rotation.set(
      -0.171 * p - 0.669 * sweep + 0.01 * dy * shift,
      -0.247 * p + 0.052 * from + 0.019 * dx * shift,
      0.205 * p - 0.071 * from,
      'YXZ'
    )
    c.updateProjectionMatrix()
    // Pan the portrait film gate towards the estuary without cropping off its label.
    const m = c.projectionMatrix.elements
    m[8] = short * (0.466 / Math.max(0.22, c.aspect)) * shift
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
    c.updateMatrixWorld()
    return pin(terminal, c)
  }
  frame(r: T.WebGLRenderer, w: number, h: number, time: number, t = 0, from = 0, dx = 0, dy = 0) {
    if (t >= dive.cloud) {
      // World motion in this set is part of the shot. Waiting on the atlas
      // must not move the flock out of frame or shift spray from the ferry.
      this.clock.value = t
      const stage = this.prepare()
      const pos = stage.compose(this.camera, t, w, h)
      stage.mirror(r, this.camera)
      this.shutter.draw(
        r,
        stage.scene,
        this.camera,
        t,
        1,
        1 - smooth(t, dive.cloud, dive.clear),
        smooth(t, dive.under, dive.finish),
        t < dive.cloud + 0.057
      )
      return pos
    }
    const pos = this.compose(w, h, time, t, from, dx, dy)
    if (from > 0 || t > 0) {
      this.shutter.draw(
        r,
        this.valley,
        this.camera,
        from > 0 ? 0.794 * (1 - from) : t,
        1 - smooth(from, 0.642, 0.749),
        smooth(t, 0.923, dive.cloud),
        0
      )
    } else r.render(this.valley, this.camera)
    return pos
  }
  dispose() {
    this.live = false
    this.kit.dispose()
    Object.values(this.maps).forEach((t) => t.dispose())
  }
}
