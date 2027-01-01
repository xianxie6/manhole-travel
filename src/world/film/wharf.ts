import * as T from 'three'
import { v, group, pi } from '../kit'
import type { Surface, SurfaceMode } from '../surface'
import type { Well } from '../../game/network'
import { inBag } from '../../game/letter'
import { envelope } from './pouch'
import {
  riverside,
  angleDiff,
  bridges,
  bridgeY,
  bridgeHalf,
  onStair,
  stair,
  treadHeight
} from '../../game/street'
import { clamp, lerp } from '../../game/travel'
import { evening } from './afterglow'
import { blueHour, glazePaving } from './rain'
import { ease } from './sculpt'
import { visor } from './visor'
import { Footfalls } from './footfalls'
import { Quay } from './quay'
import { thin, blinkTurn } from './cast'

const { sin, cos, max, exp } = Math

const ORIENT = { A: -0.305, B: -Math.PI - 0.32 }

/** A single street set, kept live from the first rattle of the lid until the return trip. */
export class Wharf {
  readonly optics = { focus: 2.3, blur: 5.71, exposure: 1.02, shadows: true }
  readonly sun = new T.DirectionalLight(0xffd39a, 1.37)
  private readonly ember = new T.PointLight(0xff9933, 0.18, 0.69)
  private readonly origin = v()
  private focusPoint = v()
  private a = 0
  private e = 0
  private zoom = 1
  private step = 0
  private lastEye = v(1e5, 0, 0)
  private lastDir = new T.Quaternion()
  private lastMirror = -100
  private lastWell?: Well
  private lastMode?: SurfaceMode
  private descend = false
  private landing = v()
  private jumpFrom?: T.Vector3
  private leapDir = 0
  private lastAspect = 0
  private lastZoom = 1

  private hands: ReturnType<typeof visor>
  private foot: Footfalls
  private cast
  private letter
  private light
  constructor(
    private view: Surface,
    paving: T.ShaderMaterial,
    opposite: T.ShaderMaterial,
    bright: T.DirectionalLight,
    sky: T.HemisphereLight,
    amber: T.PointLight
  ) {
    const { scene, k, stage, mirror, walker } = view,
      { sun } = this
    this.cast = stage.cast
    this.cast.restore()
    this.cast.coat.switch(this.lake)
    this.letter = envelope(k, scene)
    this.letter.visible = false
    this.light = amber
    scene.environmentIntensity = 0.19
    scene.fog = new T.FogExp2(0x6a849a, 0.012)
    mirror.planeY = 0
    bright.position.set(3, 4, -4)
    bright.color.set(0xf3ae6f)
    bright.intensity = 1.11
    sky.color.set(0xbad9ff)
    sky.groundColor.set(0x53343c)
    sky.intensity = 0.76
    scene.add(this.ember, sun, sun.target)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.bias = -0.00016
    sun.shadow.normalBias = 0.002
    if (this.lake) {
      evening(scene, stage, k)
      scene.fog = new T.FogExp2(0xe1a879, 0.0067)
      sky.color.set(0xe1edff)
      sky.groundColor.set(0x6a4640)
      bright.color.set(0xffae64)
      bright.position.set(7.4, 3.4, -5.21)
      bright.intensity = 1.746
      mirror.planeY = -0.09
    } else blueHour(scene, stage, k)
    const { A } = walker.layout.wells
    const near = group(scene, A.x, 0, A.z)
    near.rotation.y = this.facing('A')
    near.updateMatrixWorld()
    this.hands = visor(k, stage, view.firstPerson)
    this.foot = new Footfalls(k)
    scene.add(this.foot.drops)
    mirror.special.push(this.foot.drops)
    for (const mat of new Set([paving, opposite])) {
      mat.uniforms.tone.value.set(0x8992b3)
      glazePaving(mat, near, (view.district as Quay).c.pools, this.foot.contacts)
    }
    mirror.special.push(...this.cast.skip)
    scene.add(this.cast.root)
    this.anchor(walker.well)
  }
  get lake() {
    return this.view.walker.layout.city.name === '杭州'
  }
  private facing(well: Well) {
    return this.lake ? (well === 'A' ? -0.623 : -pi - 0.19) : ORIENT[well]
  }
  private anchor(well: Well) {
    if (this.lastWell === well) return
    const { walker, lids } = this.view
    const point = walker.layout.wells[well]
    this.origin.set(point.x, 0, point.z)
    const root = this.cast.root
    root.position.copy(this.origin)
    root.rotation.y = this.facing(well)
    root.updateMatrixWorld()
    this.lastWell = well
    for (const w of ['A', 'B'] as const) lids[w].parent!.visible = w !== well
    this.focusPoint.copy(this.local(well === 'A' ? 0.658 : 0.129, 0.482, 0.192))
  }
  local(x: number, y: number, z: number) {
    return v(x, y, z).applyMatrix4(this.cast.root.matrixWorld)
  }
  orbit(x: number, y: number) {
    this.a = clamp(this.a + x * 0.47, -0.49, 0.53)
    this.e = clamp(this.e - y * 0.49, -0.137, 0.42)
  }
  magnify(delta: number) {
    this.zoom = clamp(this.zoom * exp(delta * 0.00085), 0.77, 1.27)
  }
  private closeCamera(u: number) {
    const { camera: cam } = this.view.stage
    const az = this.a + this.cast.root.rotation.y
    const dist = (2.338 + 0.36 * (1 - u)) * this.zoom
    const target = this.focusPoint
    cam.position
      .copy(target)
      .addScaledVector(v(sin(az) * cos(this.e), sin(this.e), cos(az) * cos(this.e)), dist)
    cam.position.y += 0.085
    cam.fov = (360 / pi) * Math.atan(Math.tan((34.1 * pi) / 360) * max(1, 1.52 / cam.aspect))
    cam.lookAt(target)
    this.optics.focus = dist - 0.054
  }
  prepareDescent() {
    const { pos, facing } = this.view.walker
    this.jumpFrom = v(pos.x, 0, pos.z)
    this.leapDir = facing
  }
  private stepOut() {
    const { walker: w } = this.view,
      dest = this.landing.copy(this.origin)
    if (this.jumpFrom && this.descend) return dest.copy(this.jumpFrom)
    const dir = v(sin(w.yaw), 0, -cos(w.yaw))
    for (const r of [1.28, 1.07, 0.92]) {
      dest.copy(this.origin).addScaledVector(dir, r)
      if (w.layout.legal(dest.x, dest.z)) return dest
    }
    return dest.copy(this.origin)
  }
  land() {
    const { walker: w } = this.view
    const dest = this.stepOut()
    w.pos.x = dest.x
    w.pos.z = dest.z
  }
  // Sweep the sight line from the actor to the lens. Crane over stone posts
  // when the player turns on a bridge, and keep the lens out of the stairs.
  private clearBridge(eye: T.Vector3, at: T.Vector3) {
    let top = eye.y
    for (const z of bridges) {
      if (Math.abs(at.z - z) > 8 || at.x < -8 || at.x > 22) continue
      for (let i = 1; i <= 22; i++) {
        const f = i / 22,
          x = lerp(at.x, eye.x, f),
          dz = Math.abs(lerp(at.z, eye.z, f) - z)
        const inX = ease(-3.44, -2.61, x) * (1 - ease(16.61, 17.4, x))
        if (inX < 0.001) continue
        const across = 1 - ease(0.226, 0.777, Math.abs(dz - bridgeHalf + 0.144))
        const bed = 1 - ease(bridgeHalf - 0.21, bridgeHalf + 0.34, dz)
        const occluder = bridgeY(x) + 0.271 + 1.247 * across
        const ground = at.y + 0.604
        const slope = ground + (occluder - ground) / Math.max(0.245, f)
        const want = Math.min(at.y + 3.57, slope)
        top = Math.max(top, lerp(eye.y, want, inX * Math.max(across, bed)))
      }
    }
    eye.y = top
  }
  private shadows(s: number, aim: T.Vector3) {
    const { sun } = this,
      c = sun.shadow.camera
    const close = this.local(0.575, 0.18, 0.21)
    sun.target.position.copy(close).lerp(aim, s)
    sun.position.copy(this.local(0.947, 2.79, 1.89)).lerp(aim.clone().add(v(-2.94, 8.58, 3.47)), s)
    const w = lerp(1.75, 6.8, s),
      h = lerp(1.58, 6.8, s)
    if (w !== c.right) {
      Object.assign(c, { left: -w, right: w, top: h, bottom: -h, near: 0.16, far: lerp(6.7, 21, s) })
      sun.shadow.normalBias = lerp(0.002, 0.009, s)
      c.updateProjectionMatrix()
    }
  }
  private colour(u: number, opening: number, t: number) {
    const { view, cast } = this,
      { hero, rim, stage, walker } = view
    const near = 1 - u
    const actor = stage.mole.root.position
    const follow = (stage.mole.root.visible ? actor : this.origin).clone().add(v(0, 0.78, 0))
    hero.position.lerp(this.local(0.678, 0.784, 0.906), near)
    hero.color.set(0xffd4ab)
    hero.intensity = lerp(0.885, 6.35, u)
    hero.distance = lerp(2.8, 8, u)
    rim.position.lerp(this.local(0.01, 1.39, -0.61), near)
    rim.color.set(this.lake ? 0xffbf77 : 0x98caff)
    rim.intensity = lerp(2.36, 6.9, u)
    rim.distance = lerp(4, 6, u)
    this.ember.position.copy(this.local(0.596, 0.606 - 0.8 * (1 - opening), 0.327))
    this.ember.intensity = 0.18 * near
    this.light.position.lerp(this.local(0.844, 1, -0.154), near)
    this.light.color.set(0xffb167)
    this.light.intensity = lerp(1.52, 21 + 1.3 * sin(t * 1.327), u)
    this.light.distance = lerp(2, 8, u)
    const q = cast.pivot.getWorldPosition(v())
    cast.lights.amber.value.copy(this.local(0.718, 0.686, 0.323)).lerp(q.clone().add(v(-1.84, 2.17, 0.38)), u)
    cast.lights.cool.value.copy(this.local(0.31, 1.04, -0.868)).lerp(q.clone().add(v(1.77, 3, -3.5)), u)
    this.shadows(u, follow)
    if (walker.well === 'B') cast.cat.visible = u > 0.28
  }
  private feline(t: number, follow: number, phase: number, near: number) {
    const { view, cast } = this,
      { walker: w, story } = view
    const { pivot, kitten } = cast
    kitten.play(t, near)
    const start = this.local(1.599, 0, 0.181)
    const bank = this.lake ? riverside.white : w.layout.sites[0]
    const voyage = story.voyage
    const ride = voyage.aboard
    const dest = v(bank.x, 0.004, bank.z)
    const activity = !this.lake && w.flash > 0 ? sin(pi * w.flash * 0.5) * (1 - voyage.turn) : 0
    dest.x -= 0.44 * activity
    dest.z += 0.71 * activity
    if (story.paperBoat && ride > 0) {
      dest.lerp(story.paperBoat.position, ride)
      dest.y += 0.207 * ride + voyage.air
    }
    const ahead = this.lake && phase > 0 ? ease(27, 21.1, w.pos.z) : 0
    const progress = w.well === 'A' ? max(ahead, clamp(phase / (this.lake ? 4.26 : 4.92), 0, 1)) : 1
    const d = ease(0, 1, progress)
    const loc = start.clone().lerp(dest, d)
    loc.x -= sin(pi * d) * (this.lake ? -0.449 : 0.531)
    loc.z -= sin(pi * d) * 2.217 * (1 - progress)
    const turn = ease(0.025, 0.19, progress)
    let run = sin(pi * progress) ** 0.57
    let wave = (this.lake ? 61 : 41) * d
    let headBack = 1.418 * ease(0.12, 0.31, progress) * (1 - ease(0.87, 0.99, progress)) - 0.17 * activity
    const turnTo = -pi * 0.5 - 0.041
    const idle =
      this.lake && w.byWhite ? Math.atan2(w.pos.z - bank.z, bank.x - w.pos.x) : 1.27 + 0.24 * sin(t * 1.4)
    let angle = lerp(cast.root.rotation.y, turnTo, turn)
    angle += angleDiff(idle, turnTo) * ease(0.795, 1, progress)
    if (voyage.turn > 0) {
      // Face the vessel before leaping, then pivot to face the bank for the return.
      angle = lerp(angle, pi * (1 - voyage.bow), voyage.turn)
      const course = voyage.yaw + pi * 0.5
      angle += angleDiff(course, pi) * ride * (1 - voyage.bow)
    }
    if (w.together && phase > 0) {
      const cat = w.companion
      loc.set(cat.x, 0.004, cat.z)
      run = cat.haste
      wave = cat.stride
      angle = cat.yaw
      const glance = Math.sin(t * 2.56) * 0.5 + 0.5
      const listen = w.shot === 'send' ? ease(0.23, 1.36, w.shotTime) : 0
      headBack = -0.148 + (1 - listen) * 0.749 * run * glance + 0.435 * listen
      kitten.head.rotation.z -= 0.148 + 0.247 * listen
      kitten.head.position.y += 0.082 + 0.071 * listen
    }
    cast.coat.sway(t, run + voyage.air, wave + voyage.air * 3.31)
    pivot.position.copy(cast.root.worldToLocal(loc))
    pivot.rotation.set(
      -voyage.pitch * ride,
      angle - cast.root.rotation.y,
      -0.305 * voyage.flight + 0.151 * voyage.crouch - voyage.roll * ride,
      'YXZ'
    )
    pivot.scale.y = 1 - 0.156 * voyage.crouch
    cast.pace.set(wave + voyage.air * 3.31, run + voyage.air)
    blinkTurn(kitten, t, wave, run + 0.66 * voyage.air, headBack - 0.31 * sin(1.479 * t) * ride)
    kitten.head.position.y += ride * (0.097 + 0.019 * sin(1.378 * t))
    kitten.head.rotation.z -= 0.127 * ride
    cast.contact.visible = ride === 0
    for (const hair of cast.fur) hair.material.uniforms.furBase.value = Math.min(0, loc.y)
    cast.cat.visible = true
    this.optics.blur = lerp(5.28, 2.14, follow)
  }
  // A second, optional camera on the waterline. Keep it between the abutments
  // and below the arch while the boat crosses. The player's position never moves.
  private onRiver(t: number) {
    const { stage, story } = this.view
    const cam = stage.camera,
      q = this.cast.pivot.getWorldPosition(v())
    const { z, x, aboard } = story.voyage
    const clear = ease(4.6, 16, z)
    const eyeX = lerp(4.352, x + 0.375 + 1.858 * clear, aboard)
    cam.position.set(eyeX, 0.506 + 0.363 * clear + 0.041 * sin(t), z + 3.143)
    q.y += 0.322
    cam.fov = 35 + 14 * clamp(1.45 - cam.aspect, 0, 1)
    cam.lookAt(q)
    this.optics.focus = cam.position.distanceTo(q)
    this.optics.blur = 3.133
    this.shadows(1, q)
  }
  /** Close inserts share all the scenery, actors, rain and reflection buffers with normal play. */
  private mailBeat(mode: SurfaceMode) {
    const { view, cast, letter: paper, optics } = this
    const { walker: w, stage, shadow, clock: t } = view
    const { mole, camera: cam } = stage
    const { head, tail } = cast.kitten
    const s = w.shotTime
    paper.visible = false
    const frame = (eye: T.Vector3, focus: T.Vector3, field: number, safeWidth: number, blur: number) => {
      cam.position.copy(eye)
      cam.fov = (360 / pi) * Math.atan(Math.tan((field * pi) / 360) * max(1, safeWidth / cam.aspect))
      cam.lookAt(focus)
      optics.focus = eye.distanceTo(focus)
      optics.blur = blur
    }
    const mouth = () => head.localToWorld(v(-0.244, -0.094, 0.013))
    if (w.invited && w.well === 'A' && (mode === 'rise' || mode === 'peek')) {
      const reach = w.shot === 'accept' ? ease(0.05, 0.81, s) : 0
      const pull = w.shot === 'accept' ? ease(0.81, 1.91, s) : 0
      const paw = cast.raise.paw
      paw.position.add(v(0.167, 0.139, -0.182).multiplyScalar(reach))
      const weight = ease(0.78, 1.43, s)
      paw.position.add(v(-0.299 * weight, -0.434 * pull, -0.115 * weight))
      const wrist = cast.raise.holder
      const hinge = v(0.255, -0.026, 0.234)
      const line = paw.position.clone().sub(hinge)
      wrist.position.lerpVectors(hinge, paw.position, 0.48)
      wrist.scale.z = 0.62 * line.length()
      wrist.quaternion.setFromUnitVectors(v(0, 0, 1), line.normalize())
      paw.rotation.set(0.234 * reach, -0.57 + reach * 0.61, 0.094 * reach)
      cast.raise.head.rotation.z -= reach * 0.088 + 0.117 * pull
      head.rotation.z -= 0.138 + 0.232 * pull
      head.position.y += 0.047 + pull * 0.037
      head.rotation.y += 0.217 * reach + 0.263 * pull
      head.rotation.x -= 0.107 * pull
      head.rotation.z += 0.137 * pull
      paper.visible = pull < 0.99
      const point = mouth()
      const drop = paw.localToWorld(v(0.114, 0.059, -0.007))
      paper.position
        .copy(point)
        .add(this.local(-0.044, -0.081, 0.073).sub(this.origin))
        .lerp(drop, ease(0.58, 1.09, s))
      paper.rotation.set(
        -0.306 - 0.35 * reach - 0.42 * pull,
        cast.root.rotation.y + 0.124,
        0.223 - 0.374 * reach,
        'YXZ'
      )
      if (w.shot === 'accept' && !stage.settings.gentle) {
        const push = ease(0.0, 0.72, s) * (1 - ease(1.14, 2.08, s))
        cam.fov *= 1 - 0.079 * push
      }
    }
    if (w.shot === 'handoff') {
      const u = ease(0.2, 1.33, s),
        reach = ease(0.13, 1.23, s) * (1 - ease(2.05, 3.39, s)),
        take = ease(1.49, 2.14, s)
      mole.root.visible = true
      mole.root.rotation.y = -1.974
      shadow.visible = true
      const palm = mole.offer(t, u, reach)
      // She scents the paper, takes a corner and turns her ear toward
      // the courier. Anchor the envelope to the *posed* muzzle below.
      const hear = ease(1.77, 2.81, s)
      head.rotation.y += 0.118 + 0.162 * u + 0.214 * take + 0.083 * hear
      head.rotation.x -= 0.114 * hear
      head.position.x += 0.037 * hear
      head.rotation.z -= 0.28 - 0.132 * u + 0.073 * take
      head.position.y += 0.112 - 0.076 * u + 0.048 * take
      head.position.x -= 0.054 * u
      tail.rotation.z += 0.15 * take
      const grasp = mouth()
      paper.visible = true
      paper.position
        .copy(palm)
        .add(v(0.081, -0.014, 0.023))
        .lerp(grasp.clone().add(v(-0.068, -0.068, 0.055)), take)
      paper.rotation.set(
        -0.643 + 0.281 * reach - 0.132 * take,
        -0.436,
        -0.081 - 0.124 * reach + 0.391 * take,
        'YXZ'
      )
      // Glance down before the hand moves, then meet the kitten's eyes as she takes it.
      const gaze = ease(0.016, 0.291, s) * (1 - ease(1.57, 2.043, s))
      mole.attend(
        head.localToWorld(v(-0.127, 0.029, 0.081)).lerp(paper.position, gaze),
        0.928,
        0.277 * take - 0.14 * gaze
      )
      const sniff = ease(0.19, 0.838, s) * (1 - ease(1.86, 2.61, s))
      const thanks = ease(2.436, 2.713, s) * (1 - ease(2.812, 3.147, s))
      cast.kitten.features.attend(
        mole.eyeLine().lerp(paper.position, sniff),
        0.94,
        0.26 * take - 0.165 * sniff,
        thanks
      )
      const drift = stage.settings.gentle ? 0 : ease(0.05, 3.56, s)
      frame(
        v(-4.283 + 0.42 * drift, 0.768 - 0.23 * drift, 21.263 - 0.24 * drift),
        v(-2.993, 0.643 - 0.125 * u, 18.432),
        37.4,
        1.48,
        4.47
      )
      view.hero.position.copy(cam.position).add(v(-0.284, 1.6, -0.494))
      view.hero.intensity = 2.39
      view.rim.position.set(-1.285, 1.913, 17.77)
      view.rim.color.set(0xffb162)
      view.rim.intensity = 4.66
      this.shadows(0.63, grasp)
    }
    if (w.shot === 'send') {
      const target = w.layout.sites[w.ringing]
      const glide = stage.settings.gentle ? 0.33 : ease(0, 3.8, s)
      const portrait = clamp(1.49 - cam.aspect, 0, 1)
      const aim = v(-0.84, 1.139 + 0.452 * glide, target.z - 0.26)
      const eye = v(-5.824 - 0.92 * glide, 0.731 + 0.48 * glide, target.z + 1.652 - 0.896 * glide)
      mole.root.visible = shadow.visible = true
      mole.root.position.set(-2.549, 0, target.z + 1.64 - 0.53 * portrait)
      mole.root.rotation.y = -0.434 - 0.297 * glide
      mole.listen(t, glide)
      shadow.position.copy(mole.root.position)
      shadow.position.y = 0.018
      frame(eye, aim, 46.5, 1.071, 1.794)
      this.shadows(1, aim)
      optics.exposure = 1.144
    }
    if (w.shot === 'answer') {
      cast.atWell.visible = false
      cast.cover.play(t, 0, 0)
      const listen = ease(0.16, 1.18, s) * (1 - ease(2.61, 3.41, s))
      const lift = ease(2.78, 3.66, s)
      let beat = 0
      for (const start of [0.65, 1.43, 2.21])
        beat += s > start ? Math.sin((s - start) * 17) * exp(-5.47 * (s - start)) : 0
      cast.cover.lift.position.y += 0.038 * beat
      const move = 0.034 * sin(t * 2.09)
      cast.pivot.position.set(1.284, 0.006, 0.13)
      cast.pivot.scale.y = 1 - 0.214 * listen
      cast.pivot.rotation.y = 0.044
      head.position.y += 0.032 * listen + 0.106 * lift + 0.031 * beat
      head.position.x -= 0.049 * listen
      head.rotation.z += 0.222 * listen - 0.448 * lift - 0.164 * beat
      head.rotation.x += -1.214 * listen + 0.144 * lift
      head.rotation.y += 0.045 + 0.49 * lift
      tail.rotation.z += -0.64 * listen + 0.19 * lift
      const travel = stage.settings.gentle ? 0.5 : ease(0, 6.78, s)
      frame(
        this.local(-0.86 + travel * 0.57, 0.723 - 0.221 * travel + move * 0.23, 1.976 - 0.187 * travel),
        this.local(0.56, 0.251 + lift * 0.166, 0.186),
        35.42,
        1.36,
        4.04
      )
      this.ember.intensity = 0.058 + 0.269 * Math.abs(beat)
      this.light.intensity = 0.49
      this.optics.exposure = 0.968
      this.shadows(0, head.getWorldPosition(v()))
    }
  }
  update(mode: SurfaceMode, stamp: number) {
    const { view, cast } = this
    const { clock: t, stage, walker: w, shadow } = view
    const { camera: cam, mole, settings } = stage
    const { root, cover } = cast
    this.anchor(w.well)
    mole.carry(inBag(w.letter) && w.shot !== 'handoff')
    const sit = mode === 'rise' || mode === 'peek'
    const sink = mode === 'sink'
    const gentle = settings.gentle
    if (sink && this.lastMode !== 'sink') this.descend = this.lastMode === 'walk'
    const away = sink && this.descend
    const climb = mode === 'climb' || away
    const up = climb ? clamp(away ? 1 - stamp / 0.56 : stamp / 1.16, 0, 1) : mode === 'walk' ? 1 : 0
    const first = mode === 'look'
    const seconds = gentle
      ? 2
      : sink
        ? view.retractFrom * (1 - ease(0, 0.56, stamp))
        : sit && mode === 'rise'
          ? stamp
          : t + 1.31
    const opening = ease(0.14, 1.29, seconds)
    const bounce = seconds < 0.97 || gentle ? 0 : sin((seconds - 0.97) * 12) * exp(-(seconds - 0.97) * 4.11)
    const near = sit || (sink && !away)
    const wide = first || mode === 'walk' ? 1 : climb ? ease(0.03, 0.84, up) : 0
    const dip = climb && up < 0.206
    cast.atWell.visible = near || dip
    this.optics.exposure = 1.02 + 0.121 * wide
    cast.rain(t)
    cover.lift.visible = !first
    if (near) {
      const note = w.invited
        ? w.shot === 'accept'
          ? 0.21 + 0.79 * ease(0.25, 0.81, w.shotTime) * (1 - ease(1.69, 2.08, w.shotTime))
          : 0.21
        : 0
      cast.raise(t, opening, bounce, w.well === 'A', note)
      thin(cast.fibres, stage.low ? 0.58 : 1)
      cover.play(t, opening, bounce)
      mole.root.visible = false
      shadow.visible = false
      this.closeCamera(opening)
    } else if (first) {
      cover.play(t, 1, 0)
      this.hands(t, cam)
      this.optics.focus = 4.2
    } else {
      const pos = w.pos,
        ground = w.layout.height(pos.x, pos.z)
      const soar = sin(pi * ease(0.245, 0.955, up))
      const slide = ease(0.407, 0.939, up)
      const free = ease(0.763, 0.989, up)
      const aim = climb ? this.stepOut().clone() : v(pos.x, ground, pos.z)
      const follow = this.origin.clone().lerp(aim, slide)
      const roll = ease(0.045, 0.337, up)
      cover.play(t, 1 - free, 0.045 * sin(47 * up), roll)
      if (dip) {
        cast.raise(t, 1 - ease(0.019, 0.206, up), 0)
        thin(cast.fibres, stage.low ? 0.58 : 1)
      }
      if (climb) {
        const rise = ease(0.199, 0.557, up)
        const travel = sin(pi * clamp((up - 0.253) / 0.694, 0, 1))
        mole.root.position.copy(follow)
        mole.root.position.y = -1.58 * (1 - rise) + travel * 0.491
        const facing = away ? this.leapDir : w.yaw
        mole.root.rotation.y =
          -facing + angleDiff(root.rotation.y - 1.425, -facing) * (1 - ease(0.293, 0.891, up))
        mole.walk(t, -0.982, 1.949 * soar)
        mole.arms.forEach((arm, i) => {
          arm.rotation.z += (i ? 1 : -1) * 0.818 * soar
        })
      } else {
        const distance = Math.min(
          ...Object.values(w.layout.wells).map((o) => Math.hypot(o.x - pos.x, o.z - pos.z))
        )
        mole.root.position.y = ground + 0.107 * (1 - ease(0.48, 0.88, distance))
      }
      const actor = mole.root.position
      shadow.position.set(actor.x, ground + 0.021, actor.z)
      const yaw = w.yaw,
        forward = v(sin(yaw), 0, -cos(yaw)),
        right = v(cos(yaw), 0, sin(yaw))
      const portrait = clamp((1.46 - cam.aspect) / 0.9, 0, 1)
      const pitch = w.pitch - 0.06
      const focus = follow.clone().add(v(0, 1.139 + 0.347 * soar, 0))
      const company = w.together ? portrait : 0
      const dist = (3.62 + 0.55 * portrait + 0.667 * company) * cos(pitch)
      let safe = w.layout.cameraRange(follow, focus.y, -forward.x, -forward.z, Math.tan(pitch), dist)
      const upstairs = !this.lake && onStair(pos.x, pos.z)
      const byLane =
        !this.lake &&
        pos.z > stair.inside - 0.4 &&
        pos.z < stair.rail + 2.42 &&
        pos.x > stair.foot - 3.7 &&
        pos.x < stair.edge + 0.47
      // Descend with the camera raised above the stair at its actual location.
      // Walkers turning away from the moon window switch to first person while
      // the window jamb would lie between the player's head and the lens.
      if (upstairs && forward.x < -0.08) safe = Math.min(safe, Math.max(0, (pos.x + 9.51) / forward.x))
      const shift =
        (this.lake ? 1.021 - 0.245 * portrait : 0.829 - 0.69 * portrait) *
        ease(0.94, 2.97, safe) *
        (byLane ? 0.074 : 1)
      const eye = focus
        .clone()
        .addScaledVector(forward, -safe)
        .addScaledVector(right, shift * 0.67)
      eye.y = max(ground + 0.39, focus.y + 0.083 + Math.tan(pitch) * safe)
      if (!this.lake && onStair(eye.x, eye.z)) {
        eye.y = max(eye.y, treadHeight(eye.x) + 1.34)
      }
      if (upstairs) eye.y = Math.min(eye.y, stair.rise + 2.22)
      if (!this.lake) this.clearBridge(eye, follow)
      focus.addScaledVector(right, shift + 0.173 * company).addScaledVector(forward, 0.69)
      cam.position.copy(eye)
      cam.fov = 46 + portrait * 12 + company * 5.6
      cam.lookAt(focus)
      mole.root.visible = safe > (upstairs ? 1.76 : 0.94) && !dip
      this.optics.focus = mole.root.visible ? safe : 2.63
      if (climb) {
        const blend = ease(0.019, 0.937, up)
        const end = cam.quaternion.clone(),
          fov = cam.fov
        this.closeCamera(1)
        cam.position.lerp(eye, blend)
        cam.position.y += 0.196 * sin(pi * blend)
        cam.position.addScaledVector(right, -0.243 * sin(pi * blend))
        cam.quaternion.slerp(end, blend)
        cam.fov = lerp(cam.fov, fov, blend) + 8.74 * sin(pi * blend)
        this.optics.focus = lerp(this.optics.focus, safe, blend)
      }
    }

    const phase = climb ? up : mode === 'walk' ? 1 + w.time : 0
    this.feline(t, wide, phase, opening)
    this.foot.update(t, cast.pivot.getWorldPosition(v()), mole.contact, mode === 'walk', w.speed)
    this.colour(wide, opening, t)
    if (mode === 'walk' && w.tracking) this.onRiver(t)
    const openingWindow = w.atPane ? (gentle ? 1 : ease(0.017, 0.761, w.time - w.openedAt)) : 0
    ;(view.district as Quay).shutters(openingWindow)
    if (mode === 'walk' && w.atPane) {
      mole.root.visible = shadow.visible = false
      const az = 0.748 + w.pan,
        el = 0.404 + w.tilt
      cam.position.set(-8.207, 4.83, 33.41)
      cam.lookAt(cam.position.clone().add(v(sin(az) * cos(el), -sin(el), -cos(az) * cos(el))))
      cam.fov = 65.4 + clamp((1.42 - cam.aspect) * 25, 0, 24)
      this.optics.focus = lerp(1.76, 7.12, openingWindow)
      this.optics.blur = lerp(3.21, 1.85, openingWindow)
    }
    this.mailBeat(mode)
    // A letter insert replaces the walk camera. Pick the coat density only
    // after settling on the actual lens, irrespective of the walker position.
    const distance = cast.pivot.getWorldPosition(v()).distanceTo(cam.position)
    const insert = w.shot === 'handoff'
    const full = insert || w.tracking ? 1 : 1 - 0.94 * ease(3.6, 11, distance)
    thin(cast.fur, full * (stage.low ? (insert ? 0.64 : 0.58) : 1))
    cast.cat.visible &&= distance < 52
    if (near && w.well === 'A') {
      const target = cast.kitten.head.localToWorld(v(-0.136, 0.021, 0.087))
      const follow = !w.invited
        ? 0
        : w.shot === 'accept'
          ? (0.24 + 0.76 * ease(0.016, 0.22, w.shotTime)) * (1 - ease(1.36, 1.936, w.shotTime))
          : 0.13 + 0.29 * ease(0.3, 0.82, 0.5 + 0.5 * sin(t * 2.42))
      // 'paper' remains in the scene's world coordinates while it slips below
      // the rim. Do not track stale stationery during the return to the well.
      if (follow > 0) target.lerp(this.letter.position, follow)
      cast.raise.attend(target, 0.88 * opening, 0.18 * opening - 0.19 * follow)
      const look = cast.raise.head.localToWorld(v(0.297, -0.012, 0))
      if (this.letter.visible) look.lerp(this.letter.position, follow * 0.71)
      const passing = w.shot === 'accept'
      const blink = passing ? ease(1.239, 1.483, w.shotTime) * (1 - ease(1.582, 1.831, w.shotTime)) : 0
      cast.kitten.features.attend(look, opening, 0.117 * opening + 0.18 * blink - 0.226 * follow, blink)
    } else if (mode === 'walk' && !w.shot && mole.root.visible && distance < 11) {
      const look = mole.eyeLine()
      const close = 1 - ease(1.83, 4.55, look.distanceTo(cast.kitten.head.getWorldPosition(v())))
      cast.kitten.features.attend(look, 0.82 * close, 0.137 * close)
    }
    this.lastMode = mode
    this.step++
  }
  capture(r: T.WebGLRenderer, c: T.PerspectiveCamera) {
    const t = this.view.clock
    const moving =
      c.position.distanceToSquared(this.lastEye) > 0.00001 ||
      this.lastDir.angleTo(c.quaternion) > 0.0005 ||
      this.lastAspect !== c.aspect ||
      this.lastZoom !== c.zoom
    if (moving || t - this.lastMirror > 0.067 || t < this.lastMirror) {
      this.view.mirror.capture(r, c)
      this.lastMirror = t
      this.lastEye.copy(c.position)
      this.lastDir.copy(c.quaternion)
      this.lastAspect = c.aspect
      this.lastZoom = c.zoom
    }
    r.shadowMap.needsUpdate = moving || this.step % 2 === 0
  }
  dispose() {
    if (this.cast.root.parent === this.view.scene) this.cast.root.removeFromParent()
    this.sun.shadow.dispose()
  }
}
