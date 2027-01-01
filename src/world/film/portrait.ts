import * as T from 'three'
import { Kit, drawTex, group, mesh, pi, random, tau } from '../kit'
import type { SetPiece, Stage } from '../stage'
import { envelope } from './pouch'
import { openEyeTime } from './bright-eyes'
import { CompanionPortrait } from './companion-portrait'

export const sitters = { courier: '小小送信员', orange: '苏州橘猫', white: '杭州白猫' } as const
export type Sitter = keyof typeof sitters
export function subjectFor(value: string | null): Sitter {
  return value === 'orange' || value === 'white' ? value : 'courier'
}

export const poseTime = 1.63

// A quiet sweep of paper behind the pose. The casting, wheels, shirt and
// traveller are all geometry. The background never contains the character.
function sweep(k: Kit, scene: T.Scene) {
  const mat = k.own(
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `varying vec2 st;
    void main(){
     vec3 paper=mix(vec3(.463,.522,.413),vec3(.416,.49,.335),st.y);
     vec2 q=(st-vec2(.172,.613))*vec2(1.52,1.);
     paper+=vec3(.614,.539,.412)*exp(-dot(q,q)*2.);
     paper=mix(paper,vec3(1.01,.913,.642),smoothstep(.2,.834,1.-st.y)*.61);
     gl_FragColor=vec4(paper,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
    })
  )
  const backing = mesh(scene, k.own(new T.PlaneGeometry(2, 2)), mat)
  backing.frustumCulled = false
  backing.renderOrder = -100
}

function casting(k: Kit, scene: T.Scene) {
  const cover = group(scene)
  const ground = k.own(
    new T.MeshBasicMaterial({
      map: k.softMap(),
      transparent: true,
      opacity: 0.52,
      color: 0x423624,
      depthWrite: false
    })
  )
  const base = k.plane(cover, ground, 3.362, 2.633, -0.113, -0.017, 0.158)
  base.rotation.x = -pi / 2
  base.renderOrder = -2
  const patina = k.own(
    drawTex(768, 768, (ctx, w, h) => {
      ctx.fillStyle = '#5e6561'
      ctx.fillRect(0, 0, w, h)
      const rng = random(186)
      const rivet = (x: number, y: number, width: number, height: number, color: string) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.roundRect(x - width / 2, y - height / 2, width, height, 6)
        ctx.fill()
      }
      for (let j = -7; j <= 7; j++)
        for (let i = -6; i <= 6; i++) {
          const a = i * 62 + (j % 2) * 31,
            b = j * 41
          if (Math.hypot(a, b) > 0.413 * w) continue
          rivet(w / 2 + a, h / 2 + b + 2, 43, 26, '#9b8970')
          rivet(w / 2 + a, h / 2 + b, 42, 23, '#22292b')
          rivet(w / 2 + a, h / 2 + b + 2, 40, 18, '#414745')
        }
      for (let i = 0; i < 58640; i++) {
        ctx.fillStyle = rng() > 0.65 ? '#ffd09e29' : '#30271e39'
        ctx.fillRect(rng() * w, rng() * h, 1 + rng() * 2, 1 + rng() * 1.3)
      }
      // Contact darkening in lid space. The weight-bearing boot stays planted
      // while the other shoe lifts, so these marks turn with the four axles.
      const shade = (x: number, z: number, r: number, strength: number) => {
        const u = w * (0.5 + x / 1.232),
          v = h * (0.5 + z / 1.232)
        const grad = ctx.createRadialGradient(u, v, 0, u, v, r * w)
        grad.addColorStop(0, 'rgba(37,20,12,' + strength + ')')
        grad.addColorStop(0.35, 'rgba(30,26,22,' + strength * 0.73 + ')')
        grad.addColorStop(1, 'rgba(33,26,18,0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, w, h)
      }
      shade(0.102, 0.006, 0.328, 0.42)
      shade(-0.184, -0.185, 0.263, 0.26)
      for (const sign of [-1, 1])
        for (const axle of [-0.165, 0.077]) {
          shade(0.147 + 0.077 * sign - 0.309 * axle, 0.017 + 0.025 * sign + 0.951 * axle, 0.079, 0.84)
        }
    })
  )
  const face = k.own(
    new T.MeshStandardMaterial({
      map: patina,
      bumpMap: patina,
      bumpScale: 0.004,
      roughness: 0.788,
      metalness: 0.297
    })
  )
  const rim = k.mat(0x947154, 0.73, 0.541),
    steel = k.mat(0x52453d, 0.861, 0.348)
  k.cyl(cover, steel, 0.639, 0.642, 0.014, 0, -0.008, 0, 124)
  const lid = mesh(cover, k.own(new T.CircleGeometry(0.616, 128)), face)
  lid.rotation.x = -pi / 2
  lid.receiveShadow = true
  for (const r of [0.554, 0.615, 0.638]) {
    const ring = k.ring(cover, r === 0.615 ? steel : rim, r, r === 0.554 ? 0.003 : 0.006, 0, -0.001, 0, 128)
    ring.rotation.x = pi / 2
  }
  for (let j = 0; j < 10; j++) {
    const a = 0.234 + (tau * j) / 10
    k.cyl(cover, rim, 0.014, 0.017, 0.007, 0.584 * Math.cos(a), 0.003, 0.584 * Math.sin(a), 20)
  }
  k.batch(cover, false)
  k.shadow(cover, 2.733, 1.937, -0.122, 0.009, 0.048, 0.387)
  const footsteps = group(cover)
  k.shadow(footsteps, 0.82, 0.54, 0.142, 0.012, 0.006, 0.587)
  k.shadow(footsteps, 0.62, 0.509, -0.217, 0.01, -0.257, 0.33)
  for (const lateral of [-0.081, 0.081])
    for (const axle of [-0.165, 0.077]) {
      const x = 0.147 + 0.951 * lateral - 0.309 * axle,
        z = 0.017 + 0.309 * lateral + 0.951 * axle
      k.shadow(footsteps, 0.263, 0.152, x, 0.006, z, 0.982)
    }
  return Object.assign(cover, { footsteps })
}

/** Independent joints, shared geometry arrays. The live scene, saved route
 * and camera never move when the portrait is rotated or photographed. */
export class CourierPortrait implements SetPiece {
  readonly scene = new T.Scene()
  readonly camera = new T.PerspectiveCamera(22, 1, 0.06, 40)
  readonly optics = { focus: 4.78, blur: 1.91, exposure: 1.02, shadows: true }
  readonly actor
  private companion?: CompanionPortrait
  private subject: Sitter = 'courier'
  private touched = -10
  pet(t: number) {
    if (!this.stage.settings.gentle && t - this.touched > 0.897) this.touched = t
  }
  select(next: Sitter) {
    this.subject = next
    if (next !== 'courier') this.companion ??= new CompanionPortrait(this.k, this.scene)
    this.resetAttention()
  }
  private readonly glancingAt = new T.Vector3()
  private readonly stimulus = new T.Vector3()
  private readonly eyeMotion = new T.Vector3()
  private releaseTime = 0
  private previousTime = 0
  private readonly k = new Kit()
  private readonly letter
  private readonly cover
  private readonly key = new T.DirectionalLight(0xffecda, 1.726)
  constructor(private stage: Stage) {
    const { k, scene, key } = this
    scene.environmentIntensity = 0.318
    this.actor = stage.mole.duplicate(stage.paint)
    scene.add(this.actor.root)
    this.letter = envelope(k, this.actor.root, true)
    this.cover = casting(k, scene)
    sweep(k, scene)
    const rim = new T.DirectionalLight(0xffdc96, 4.488)
    rim.position.set(-1.923, 2.27, 2.446)
    const hairline = new T.DirectionalLight(0xffebcc, 2.643)
    hairline.position.set(3.56, 1.859, 2.623)
    key.position.set(2.617, 3.471, -3.183)
    key.target.position.set(0, 0.85, 0)
    key.castShadow = true
    key.shadow.mapSize.setScalar(stage.low ? 512 : 1024)
    Object.assign(key.shadow.camera, { left: -1.29, right: 1.29, top: 1.29, bottom: -1.29, near: 0.12, far: 9 })
    key.shadow.camera.updateProjectionMatrix()
    key.shadow.normalBias = 0.007
    key.shadow.bias = -0.00051
    scene.add(key, key.target, rim, hairline, new T.HemisphereLight('#fff6ea', '#efc6ad', 1.372))
  }
  // A brief, damped response to a moving hand. Stopping the mouse leaves
  // enough time for a photo, then the courier returns to the photographer.
  notice(x: number, y: number, t: number) {
    if (this.stage.settings.gentle) return
    this.stimulus.set(x, y, 1)
    this.releaseTime = t + 1.55
  }
  resetAttention() {
    this.previousTime = this.releaseTime = 0
    this.touched = -10
    this.stimulus.set(0, 0, 0)
    this.eyeMotion.copy(this.stimulus)
  }
  draw(t: number, angle = 0, tilt = 0, zoom = 1, stops = 0, top = 0, bottom = 0, printing = false) {
    const { stage, camera, actor } = this
    // Relighting replaces the environment texture on context restoration.
    // This set can be hidden behind the regular viewfinder during that event.
    this.scene.environment = stage.studio
    camera.aspect = stage.canvas.width / stage.canvas.height
    camera.position.set(0, 1.414 + tilt * 1.314, -5.5)
    camera.lookAt(0, 0.822 + (zoom - 1) * 0.285, 0)
    // The toolbar shares the sides on wide screens. Reserve only its actual
    // inset on a phone; hiding the tools always gives a full-bleed print.
    const w = stage.canvas.width,
      h = stage.canvas.height
    const safe = Math.max(0.525, 1 - top - bottom)
    const width = this.subject === 'courier' ? 0.758 : 0.929 + 0.223 * Math.abs(Math.sin(angle - 0.528))
    camera.fov = (360 / pi) * Math.atan((1.027 * Math.max(1 / safe, width / camera.aspect)) / 5.5)
    camera.setViewOffset(w, h, 0, (bottom - top) * 0.5 * h, w, h)
    camera.zoom = zoom
    actor.root.rotation.y = angle
    this.cover.rotation.y = angle
    actor.setQuality(stage.low)
    const delta = Math.max(0, Math.min(0.08, t - this.previousTime))
    this.previousTime = t
    if (t > this.releaseTime) this.stimulus.set(0, 0, 0)
    this.eyeMotion.lerp(this.stimulus, 1 - Math.exp(-delta * (this.stimulus.z ? 15 : 6)))
    const { x, y, z } = this.eyeMotion
    this.glancingAt
      .set(3.27 * x, 2.59 * y, 0)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
    const courier = this.subject === 'courier'
    this.cover.footsteps.visible = actor.root.visible = courier
    this.cover.scale.setScalar(courier ? 1 : 1.31)
    if (this.companion) this.companion.root.visible = !courier
    if (courier) {
      this.optics.focus = 4.78
      actor.portrait(printing ? openEyeTime(t) : t, this.letter, this.glancingAt, z, t - this.touched, printing)
    } else {
      this.optics.focus = this.companion!.pose(
        t,
        this.subject === 'white',
        angle,
        camera,
        zoom,
        this.eyeMotion,
        z,
        printing,
        stage.low,
        t - this.touched
      )
    }
    this.key.shadow.needsUpdate = true
    stage.renderer.shadowMap.needsUpdate = true
    stage.frame(camera, stops, this)
  }
  dispose() {
    this.key.shadow.dispose()
    this.actor.dispose()
    this.k.dispose()
  }
}
