import * as T from 'three'
import { group } from '../kit'
import type { SetPiece, Stage } from '../stage'
import type { Repair } from '../../game/repair'
import { Hardware, workRoom } from './hardware'
import { Spray } from './flow'
import { smooth, type Motion } from './rig'
import { coupling } from './coupling'
import { seal } from './seal'
import { bends } from './bends'
import { sluice } from './sluice'

/** An insert shot: leave the tunnel, its mirror, and the player's rig alive.
 * Both input and projection use the SVG's actual screen transform, including
 * safe areas, browser scaling, and repositioning after rotation. */
export class RepairBay implements SetPiece {
  scene = new T.Scene()
  camera = new T.PerspectiveCamera(38, 1, 0.07, 43)
  optics = { focus: 6.54, blur: 13.5, exposure: 1.14, shadows: true, occlusion: 0.81 }
  private k = new Hardware()
  private key = new T.DirectionalLight('#fff0ce', 2.55)
  private taskLight = new T.PointLight('#80e3ff', 2.5, 5.9, 2)
  private spray: Spray
  private animate: Motion
  private time = 0
  private fixedAt = -1
  constructor(
    private stage: Stage,
    public job: Repair
  ) {
    const { scene, k, key, taskLight } = this
    scene.background = new T.Color('#061321')
    scene.fog = new T.FogExp2('#071c2b', 0.079)
    scene.environment = stage.studio
    scene.environmentIntensity = 0.51
    const bench = group(scene)
    bench.scale.setScalar(0.01)
    const bg = group(bench),
      fixed = group(bench),
      moving = group(bench)
    k.patina(stage.weathering)
    workRoom(k, bg)
    bg.rotation.z = job.sluice ? -0.072 : [-0.041, 0.057, -0.054][job.kind]
    bg.position.x = job.sluice ? -48 : [-3, 24, -28][job.kind]
    this.spray = new Spray(k, bench, stage.low || stage.mobile)
    const build = job.sluice ? sluice : [coupling, seal, bends][job.kind]
    this.animate = build({ k, fixed, moving, spray: this.spray, m: job })
    k.batch(bg, false)
    k.batch(fixed, false)
    for (const root of [fixed, moving])
      root.traverse((o) => {
        if (o instanceof T.Mesh && o.material.isMeshStandardMaterial) o.castShadow = o.receiveShadow = true
      })
    key.position.set(-4.8, 6.9, 2.68)
    key.castShadow = true
    key.shadow.mapSize.setScalar(stage.mobile ? 512 : 1024)
    Object.assign(key.shadow.camera, { left: -3.75, right: 3.75, top: 2.7, bottom: -2.7, near: 1, far: 14 })
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.bias = -0.00035
    key.shadow.normalBias = 0.0068
    scene.add(key, key.target)
    const rim = new T.PointLight('#ff8937', 21, 7.1)
    rim.position.set(3.4, 1.64, 0.6)
    const cool = new T.PointLight('#65c8ff', 19, 6.8)
    cool.position.set(-2.91, 1.27, -1.05)
    const bounce = new T.PointLight('#ff8738', 5.7, 4.7)
    bounce.position.set(-0.67, -2.25, -1.34)
    taskLight.position.set(0.2, -0.55, 1.69)
    scene.add(rim, cool, bounce, taskLight, new T.HemisphereLight('#d7edff', '#694633', 0.53))
  }
  draw(dt: number, target: SVGSVGElement) {
    const { camera, stage, job } = this
    const tr = target.getScreenCTM()
    if (!tr || tr.a <= 0) return
    const { width: w, height: h, left, top } = stage.canvas.getBoundingClientRect()
    if (!w || !h) return
    const x = tr.a * 250 + tr.e - left,
      y = tr.d * 111 + tr.f - top
    this.time += dt
    const t = this.time,
      gentle = stage.settings.gentle
    if (job.done && this.fixedAt < 0) this.fixedAt = t
    const closed = job.done ? smooth((t - this.fixedAt) / (gentle ? 0.16 : 0.48)) : 0
    const entry = gentle || job.attempts || job.turns || job.done || job.misses ? 0 : 1 - smooth(t / 0.43)
    // Off-axis lens shift gives us a little handheld parallax while the
    // plane of all touch targets remains invariant, including on frame one.
    const dist = 6.5 + entry * 0.83
    const sway = gentle ? 0 : Math.sin(t * 0.73) * 0.085
    const dx = (job.sluice ? -0.4 : job.kind === 1 ? 0.37 : -0.24) + entry * 1.6 + sway
    const dy = 0.265 + entry * 0.46 + sway * 0.47
    camera.position.set(dx, dy, dist)
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(h / (200 * tr.a * dist)))
    camera.setViewOffset(w, h, w * 0.5 - x - dx * 100 * tr.a, h * 0.5 - y + dy * 100 * tr.d, w, h)
    this.optics.focus = dist + 0.095 + entry * 0.6
    this.optics.blur = stage.mobile ? 14 : 21
    this.optics.shadows = !stage.low
    this.scene.environment = stage.studio
    this.taskLight.color.set(job.done ? '#68ffe5' : job.flash > 0.4 ? '#ff622c' : '#89dfff')
    const aim = job.sluice
      ? -0.53 + job.degrees / 294
      : job.kind === 0
        ? (job.cursor - 0.5) * 1.32
        : job.kind === 1 && job.attempts
          ? (job.roller[0] - 250) * 0.008
          : 0
    this.taskLight.position.x += (aim - this.taskLight.position.x) * (1 - Math.exp(-dt * 6))
    this.taskLight.position.y = -0.47 + sway * 1.29
    this.taskLight.intensity = 2.54 + closed * 1.67 + (gentle ? 0 : Math.sin(t * 3) * 0.08)
    this.animate(dt, t, closed, gentle)
    this.spray.update(dt, gentle)
    if (this.optics.shadows) stage.renderer.shadowMap.needsUpdate = true
    stage.frame(camera, 0, this)
  }
  dispose() {
    this.key.shadow.dispose()
    this.k.dispose()
    this.scene.clear()
  }
}
