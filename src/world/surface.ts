import { bridgeClearance, bridgeRange } from './architecture/framing'
import { streetCasting } from './architecture/casting'
import { skylineLight } from './architecture/sky'
import * as T from 'three'
import { Kit, pi, tau, mesh, v, group, random } from './kit'
import { Mirror } from './wet'
import { District } from './cityArt'
import { skyline } from './skyline'
import { Stories } from './stories'
import { parisBird, Promenade } from './streetLife'
import { clamp, lerp } from '../game/travel'
import { type Walker, distance2 } from '../game/street'
import type { City, Well } from '../game/network'
import type { Stage, SetPiece } from './stage'
import type { Strollers } from './film/passers'
import { lakeWater } from './film/afterglow'
import { Quay } from './film/quay'
import { Wharf } from './film/wharf'
import { flowingWater } from './film/water'
export type SurfaceMode = 'peek' | 'rise' | 'look' | 'climb' | 'walk' | 'sink'
const unit = (n: number) => clamp(n, 0, 1)
const ease = (n: number) => unit(n) ** 2 * (3 - 2 * unit(n))

function manhole(k: Kit, parent: T.Scene, x: number, z: number, station: City, letter: Well, wear: T.Texture) {
  const p = group(parent, x, 0.011, z)
  const black = k.own(new T.MeshBasicMaterial({ color: 0x080e14 })),
    rim = k.mat(0x63524c, 0.31, 0.62)
  k.cyl(p, black, 0.783, 0.81, 0.036, 0, -0.016, 0, 50)
  k.ring(p, rim, 0.813, 0.049, 0, 0, 0, 68).rotation.x = -pi / 2
  k.ring(p, k.lit(0xffbd53, 1.73), 0.858, 0.009, 0, 0.022, 0, 64).rotation.x = -pi / 2
  const cap = group(p, -0.75, 0.018, 0),
    center = group(cap, 0.75, 0, 0)
  const b = k.mat(0x34434a, 0.37, 0.78)
  k.cyl(center, b, 0.767, 0.77, 0.052, 0, 0, 0, 64)
  const shanghai = station.name === '上海'
  const m = streetCasting(k, letter, wear, station)
  const disk = k.own(new T.CircleGeometry(0.757, 64))
  mesh(center, disk, m, 0, 0.031, 0).rotation.x = -pi / 2
  if (shanghai) {
    const bolt = k.mat(0xba8954, 0.386, 0.75)
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * tau) / 12
      k.cyl(center, bolt, 0.014, 0.017, 0.012, Math.sin(a) * 0.736, 0.036, Math.cos(a) * 0.736, 6)
    }
  }
  const inner = mesh(center, disk, m, 0, -0.036, 0)
  inner.rotation.x = pi / 2
  inner.rotation.z = -pi / 2
  k.ring(center, rim, 0.685, 0.031, 0, -0.04, 0, 40).rotation.x = pi / 2
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    k.bar(
      center,
      b,
      0.014,
      v(0.496 * Math.sin(a), -0.057, 0.496 * Math.cos(a)),
      v(0.66 * Math.sin(a), -0.067, 0.66 * Math.cos(a))
    )
  }
  k.batch(center)
  return cap
}
export class Surface implements SetPiece {
  k = new Kit()
  scene = new T.Scene()
  wharf?: Wharf
  get optics() {
    return this.wharf?.optics
  }
  district: District | Quay
  mirror: Mirror
  story: Stories
  private bird?: ReturnType<typeof parisBird>
  private locals: Promenade | Strollers
  lids: Record<Well, T.Group>
  shadow: T.Mesh
  clock = 0
  retractFrom = 1.35
  hero = new T.PointLight(0xffd3a3, 6.75, 8)
  rim = new T.PointLight(0x80caff, 5.4, 6)
  firstPerson = new T.Group()
  private routeArrows: T.Group[] = []
  private guideLamp: T.PointLight
  private weather?: (t: number) => void
  constructor(
    public stage: Stage,
    public walker: Walker,
    count: number
  ) {
    const { k, scene } = this,
      { layout: l } = walker
    const town = l.city.name
    const live = town === '苏州' || town === '杭州'
    const warm = l.city.style === 'sun' || town === '洛杉矶' || town === '孟买',
      winter = town === '莫斯科',
      dusk = ['上海', '东京', '莫斯科', '墨西哥城', '新加坡'].includes(town)
    const fog = (scene.fog = new T.FogExp2(
      winter ? 0x7b8eb4 : dusk ? 0x405888 : warm ? 0xe5baa2 : l.canal ? 0x95adb9 : 0x809db0,
      dusk ? 0.0051 : l.city.style === 'stone' ? 0.0047 : l.canal ? 0.0095 : 0.0059
    ))
    scene.background = stage.sources.evening
    scene.backgroundBlurriness = 0
    scene.backgroundRotation.y = winter
      ? -2.13
      : town === '苏州' || town === '巴黎'
        ? 0.18
        : town === '上海' || town === '东京'
          ? 0.55
          : town === '杭州'
            ? 0.325
            : ((l.city.i * 19) % 41) / 6.52
    scene.backgroundIntensity = winter
      ? 0.42
      : dusk
        ? 0.65
        : town === '纽约'
          ? 0.83
          : town === '开普敦'
            ? 1.39
            : 1.07
    scene.environmentIntensity = dusk ? 0.22 : 0.36
    const sun = new T.DirectionalLight(0xffd3a3, dusk ? 1.35 : 2.29)
    sun.position.set(4, 5, -4)
    const sky = new T.HemisphereLight(dusk ? 0x93b3ff : 0xdeeeff, 0x895638, dusk ? 0.83 : 1.21)
    scene.add(sun, sky, this.hero, this.rim)
    this.guideLamp = new T.PointLight(0xffab51, 9, 6)
    scene.add(this.guideLamp)
    if (!live) skylineLight(k, stage, scene, l, sun, sky)
    this.mirror = new Mirror(k, stage, scene, -0.11)
    const paving = this.mirror.material(
      1,
      winter ? '#cfeaff' : town === '上海' ? '#bbb5ad' : dusk ? '#8588a2' : warm ? '#ffddbb' : '#cad6e1',
      fog.color,
      fog.density
    )
    const canal = this.mirror.material(2, warm ? '#51838a' : '#145561', fog.color, fog.density)
    const sheet = (w: number, d: number, x: number, y: number, mat: T.Material) => {
      const m = k.plane(scene, mat, w, d, x, y, 0)
      m.rotation.x = -pi / 2
      this.mirror.special.push(m)
    }
    sheet(91, 164, -45.45, 0, paving)
    const farPaving = town === '苏州' ? this.mirror.material(1, '#8992b3', fog.color, fog.density) : paving
    if (l.canal) sheet(77, 164, 52.46, 0, farPaving)
    sheet(250, 278, 42, -0.454, canal)
    this.district = live ? stage.quay(l.city).attach(scene) : new District(k, stage, scene, l)
    if (!live) skyline(k, scene, l, stage)
    this.story = new Stories(k, scene, walker, count)
    if (this.district instanceof Quay && this.story.paperBoat)
      flowingWater(canal, this.district.ferry, this.story.paperBoat.position, this.story.wake)
    if (town === '杭州' && this.district instanceof Quay) lakeWater(canal, this.district.ferry)
    if (l.city.name === '巴黎') this.bird = parisBird(k, scene, walker)
    this.locals = this.district instanceof Quay ? this.district.walkers : new Promenade(k, scene, walker)
    const { A, B } = l.wells
    this.lids = {
      A: manhole(k, scene, A.x, A.z, l.city, 'A', stage.sources.steel),
      B: manhole(k, scene, B.x, B.z, l.city, 'B', stage.sources.steel)
    }
    for (const id of ['A', 'B'] as const) this.lids[id].parent!.rotation.y = -l.yaw(id)
    this.shadow = k.shadow(scene, 2.22, 1.64, 0, 0.028, 0, 0.93)
    this.mirror.special.push(this.shadow, ...stage.mole.skip)
    if (!live) this.viewHands()
    this.ambient()
    // Small chevrons lie on the walking surface. They never steer the player.
    for (let i = 0; i < 6; i++) {
      const arrow = group(scene)
      const mat = k.lit(i === 0 ? 0xffcb67 : 0x57e5d9, 1.47)
      for (const sign of [-1, 1]) {
        k.beam(arrow, mat, 0.069, 0.034, v(0.24 * sign, 0, 0.18), v(0, 0, -0.046))
      }
      arrow.visible = false
      k.batch(arrow)
      this.routeArrows.push(arrow)
    }
    scene.add(this.firstPerson)
    this.mirror.special.push(this.firstPerson)
    this.district.update(v(0, 2, 28))
    if (live) this.wharf = new Wharf(this, paving, farPaving, sun, sky, this.guideLamp)
  }
  private viewHands() {
    const { firstPerson: g, k } = this
    const iron = k.mat(0x2b3a41, 0.57, 0.51)
    const brass = k.mat(0xbb8547, 0.38, 0.55)
    k.cyl(g, iron, 0.42, 0.42, 0.038, 0, 0.234, -0.22, 48).scale.z *= 0.58
    k.cyl(g, brass, 0.418, 0.418, 0.008, 0, 0.224, -0.22, 48).scale.z *= 0.58
    k.cyl(g, iron, 0.48, 0.48, 0.069, 0, -0.241, -0.362, 48).scale.z *= 0.19
    k.cyl(g, brass, 0.477, 0.477, 0.009, 0, -0.216, -0.361, 48).scale.z *= 0.19
    for (const sign of [-1, 1]) {
      const hand = group(g, 0.158 * sign, -0.186, -0.365)
      hand.rotation.z = -sign * 0.21
      k.ball(hand, 0xa15922, 0.074, 0.035, 0.053, 0, -0.011, 0.021, 18)
      k.ball(hand, 0xd09341, 0.027, 0.026, 0.042, -sign * 0.052, -0.019, 0.021, 18).rotation.y = -sign * 0.54
      for (let i = -1; i <= 1; i++) {
        const x = i * 0.039 * sign,
          y = 0.009 - Math.abs(i - 0.16) * 0.005
        k.ball(hand, 0xd6882f, 0.022, 0.035, 0.037, x, y, 0, 18)
        k.ball(hand, 0xd09341, 0.021, 0.025, 0.026, x, y - 0.013, 0.029, 14)
      }
    }
    k.batch(g)
  }
  private directions(w: Walker, active: boolean) {
    const route = active && w.find ? w.goal.route : []
    let from = w.pos,
      offset = 1.15 + (this.stage.settings.gentle ? 0.28 : (this.clock * 0.72) % 1) * 0.83,
      index = 0
    for (const arrow of this.routeArrows) {
      arrow.visible = false
      while (index < route.length) {
        const to = route[index],
          length = distance2(from, to)
        if (offset > length || length < 0.001) {
          offset -= length
          index++
          from = to
          continue
        }
        const x = lerp(from.x, to.x, offset / length),
          z = lerp(from.z, to.z, offset / length)
        arrow.position.set(x, w.layout.height(x, z) + 0.092, z)
        arrow.rotation.set(0, Math.atan2(from.x - to.x, from.z - to.z), 0)
        arrow.visible = true
        offset += 1.41
        break
      }
    }
  }
  private ambient() {
    const { k, scene } = this
    if (this.walker.layout.city.name === '莫斯科') {
      const flakes = 1100,
        rng = random(2291)
      const geo = k.own(new T.BufferGeometry())
      const xyz = new T.BufferAttribute(new Float32Array(flakes * 3), 3)
      const seeds = Array.from({ length: flakes }, () => [
        rng() * 40 - 20,
        rng() * 13,
        rng() * 44 - 22,
        rng() * 0.62 + 0.76
      ])
      geo.setAttribute('position', xyz)
      const snow = new T.Points(
        geo,
        k.own(
          new T.PointsMaterial({
            size: 0.155,
            color: 0xeff8ff,
            opacity: 0.89,
            depthWrite: false,
            transparent: true,
            map: k.softMap()
          })
        )
      )
      snow.frustumCulled = false
      scene.add(snow)
      this.weather = (t) => {
        const { pos } = this.walker
        for (let i = 0; i < flakes; i++) {
          const [x, y, z, r] = seeds[i]
          xyz.setXYZ(
            i,
            x + 40 * Math.round((pos.x - x) / 40) + 0.57 * Math.sin(t * r + i),
            12 - ((t * r + y) % 12),
            z + 44 * Math.round((pos.z - z) / 44) + 0.24 * Math.sin(t * 0.83 + i)
          )
        }
        xyz.needsUpdate = true
      }
      return
    }
    const arr = new Float32Array(160 * 3),
      rng = random(5444)
    for (let i = 0; i < 160; i++) arr.set([rng() * 20 - 10, rng() * 8, rng() * 115 - 57], i * 3)
    const geo = k.own(new T.BufferGeometry())
    geo.setAttribute('position', new T.BufferAttribute(arr, 3))
    const dots = k.own(
      new T.PointsMaterial({
        transparent: true,
        depthWrite: false,
        size: 0.043,
        opacity: 0.75,
        color: 0xffc468,
        map: k.softMap(),
        blending: T.AdditiveBlending
      })
    )
    scene.add(new T.Points(geo, dots))
  }
  update(dt: number, mode: SurfaceMode, stamp: number) {
    this.clock += dt
    const time = this.clock,
      { walker: w, stage } = this
    const { yaw, pos, layout: l, well } = w,
      { camera, mole } = stage
    const anchor = l.wells[well],
      h = l.height(pos.x, pos.z) + 0.055 * unit((1 - distance2(pos, l.wells[w.nearest])) * 4)
    const portrait = clamp((1.45 - camera.aspect) / 0.89, 0, 1)
    const lid = this.lids[well]
    const target = v(pos.x, h, pos.z)
    this.story.run(time, w)
    this.weather?.(time)
    this.directions(w, mode === 'walk' && !w.shot)
    this.mirror.params.now.value = time
    this.district.update(target, time)
    this.firstPerson.visible = mode === 'look'
    mole.root.visible = !this.firstPerson.visible
    this.shadow.visible = mode === 'walk' || mode === 'climb'
    const forward = v(Math.sin(yaw), 0, -Math.cos(yaw)),
      right = v(Math.cos(yaw), 0, Math.sin(yaw))
    mole.root.scale.setScalar(1)
    lid.visible = mode !== 'look'
    if (mode === 'rise' || mode === 'peek' || mode === 'sink' || mode === 'look') {
      const secs = stage.settings.gentle
        ? 2
        : mode === 'sink'
          ? this.retractFrom * (1 - unit(stamp / 0.55))
          : mode === 'rise'
            ? stamp
            : 2
      const u = ease((secs - 0.24) / 0.76),
        bob = secs < 0.4 ? 0.065 * Math.abs(Math.sin(secs * 18)) * (1 - u) : 0
      const bounce =
        !stage.settings.gentle && secs > 0.83
          ? Math.sin((secs - 0.83) * 14) * 0.105 * Math.exp(-(secs - 0.83) * 4.1)
          : 0
      lid.rotation.z = 0.934 * u + bob + bounce
      lid.position.y = 0.018 + 0.131 * u
      mole.root.position.set(anchor.x, -1.59 + u * 0.7 + bounce, anchor.z)
      mole.root.rotation.y = pi - l.yaw(well)
      mole.peek(time, 0.38 * Math.sin(time * 2.6), u, lid.rotation.z, lid.position.y + 0.011)
      if (mode !== 'look') {
        const gaze = l.yaw(well)
        const fp = v(Math.sin(gaze), 0, -Math.cos(gaze)),
          rt = v(Math.cos(gaze), 0, Math.sin(gaze))
        const bird = !!this.bird && well === 'A'
        const extra = bird ? 0.88 : 0
        camera.position
          .set(anchor.x, (bird ? 0.68 : 0.418) - 0.091 * u, anchor.z)
          .addScaledVector(fp, -(2.41 - 0.69 * u + 0.59 * portrait + extra))
          .addScaledVector(rt, 0.33 * (1 - portrait))
        camera.fov = 48 + portrait * 17
        camera.lookAt(
          v(anchor.x, 0.294 + u * 0.133 + extra * 0.52, anchor.z).addScaledVector(rt, 0.36 * (1 - portrait))
        )
        // Alternate a glance across the city with eye contact at the lip of the well.
        const contact = 0.5 + 0.5 * Math.cos(time * 2.6 + 1.61)
        mole.attend(camera.position, 0.327 + 0.55 * contact, 0.17 * contact)
      } else {
        camera.position.set(anchor.x, 0.594, anchor.z)
        camera.fov = 65 + portrait * 12
        camera.lookAt(
          camera.position
            .clone()
            .addScaledVector(forward, 1)
            .add(v(0, -Math.tan(w.pitch), 0))
        )
        this.firstPerson.position.copy(camera.position)
        this.firstPerson.quaternion.copy(camera.quaternion)
        const size = Math.tan((camera.fov * pi) / 360) / 0.55
        this.firstPerson.scale.set(camera.aspect * size, size, 1)
      }
    } else {
      lid.visible = true
      const u = mode === 'climb' ? ease(stamp / 1.14) : 1
      const jump = Math.sin(pi * unit((u - 0.07) / 0.78))
      const up = ease(u * 2.1)
      lid.rotation.z = mode === 'walk' ? 0 : 1.03 * (1 - ease((u - 0.5) / 0.5)) + 0.32 * jump
      lid.position.y = 0.018
      mole.root.position.set(pos.x, h - 0.79 * (1 - up) + 0.27 * jump, pos.z)
      mole.root.rotation.y = -w.facing + (1 - u) * pi
      mole.walk(time, w.step, w.speed)
      if (mode === 'climb') for (const arm of mole.arms) arm.rotation.z *= 1 + 4 * jump
      const cy = 0.93,
        dist = (3.58 + portrait * 0.87) * Math.cos(w.pitch),
        pitch = Math.tan(w.pitch)
      const range = l.cameraRange(pos, cy + h, -forward.x, -forward.z, pitch, dist)
      const safe = this.district instanceof Quay ? range : bridgeRange(l, pos, -forward.x, -forward.z, range)
      const focus = target.clone().add(v(0, cy, 0))
      const offset = (1 - portrait) * 0.46 * clamp((safe - 1) / 2, 0, 1)
      camera.position.copy(focus).addScaledVector(forward, -safe).addScaledVector(right, offset)
      camera.position.y = Math.max(h + 0.41, focus.y + pitch * safe + 0.217)
      if (!(this.district instanceof Quay)) camera.position.y += bridgeClearance(l, focus, camera.position)
      camera.fov = 53 + portrait * 9
      if (mode === 'climb') {
        const c = target.clone().addScaledVector(forward, -2.04)
        c.y = 0.47
        camera.position.lerp(c, 1 - u)
        focus.y -= 0.46 * (1 - u)
      }
      camera.lookAt(
        focus
          .clone()
          .addScaledVector(right, offset)
          .add(v(0, 0.081, 0))
      )
      mole.root.visible = safe > 0.95
      this.shadow.position.copy(target)
      // The target already follows the height of the casting. Keep the
      // contact patch above its edge as the last foot steps off.
      const nearLid = Math.min(distance2(w.pos, w.layout.wells.A), distance2(w.pos, w.layout.wells.B))
      this.shadow.position.y = Math.max(h + 0.024, 0.079 * (1 - ease((nearLid - 0.91) / 0.31)))
      if (
        !stage.settings.gentle &&
        mode === 'walk' &&
        w.jumpAt >= 0 &&
        w.time - w.jumpAt < 0.83 &&
        well === 'A'
      ) {
        this.lids.B.position.y = 0.018 + 0.082 * Math.abs(Math.sin(((w.time - w.jumpAt) * pi * 2) / 0.83))
      } else if (well !== 'B' || mode === 'walk') this.lids.B.position.y = 0.018
    }
    this.bird?.(time, mode, stamp, this.lids.A, dt)
    this.hero.position.copy(camera.position).add(v(-1.34, 1.37, 0))
    this.rim.position
      .copy(target)
      .addScaledVector(forward, 1.5)
      .add(v(1.42, 2.19, 0))
    this.guideLamp.position.copy(target).add(v(-4.45, 2.05, 1))
    this.wharf?.update(mode, stamp)
    this.locals.update(time, w, camera)
  }
  reflective(r: T.WebGLRenderer, c: T.PerspectiveCamera) {
    if (this.wharf) this.wharf.capture(r, c)
    else this.mirror.capture(r, c)
  }
  dispose() {
    this.wharf?.dispose()
    this.k.dispose()
    this.scene.clear()
  }
}
