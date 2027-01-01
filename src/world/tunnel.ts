import * as T from 'three'
import { Line } from './line'
import { wallFinish } from './film/strata'
import { liner, flood } from './film/millrace'
import { castings, foundry, destination, spill } from './film/works'
import { shaftLight } from './film/shaftLight'
import { Conduit } from './film/conduit'
import { inspectionPose, inspect, type Inspection } from './maintenance/inspection'
import { aqueduct } from './film/aqueduct'
import { bifurcation, bell } from './interiors/junction'
import { engravings, schoolTexture, sturgeon } from './accents'
import { grotto } from './interiors/grotto'
import { millHouse } from './interiors/lock'
import { arches } from './interiors/arches'
import { roomBays } from './interiors/visibility'
import { waterOrgan } from './interiors/organ'
import { oculus } from './interiors/oculus'
import { shipyard } from './interiors/shipyard'
import { pumpHall } from './interiors/pumphouse'
import { dial, fastLane } from './interiors/controls'
import { rapids } from './interiors/tide'
import { reaches } from './interiors/reaches'
import { roughRadius } from './interiors/formations'
import { hall } from './interiors/cistern'
import { vortex } from './interiors/spiral'
import { portals, inspectionGallery } from './chambers'
import type { Stage, SetPiece } from './stage'
import {
  Kit,
  v,
  pi,
  tau,
  group,
  mesh,
  random,
  color,
  triangles,
  drawTex,
  ramp,
  type Obj,
  type Paint
} from './kit'
import { Mirror } from './wet'
import { Travel, type Marker, clamp, lerp } from '../game/travel'
import { localName, type City, type Node, type Fault } from '../game/network'
import type { RecordBook } from '../game/save'

const shell = `
 varying vec2 st;
 varying vec3 P,N;
 void main(){
  st=uv;
  P=(modelMatrix*vec4(position,1.)).xyz;
  N=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
const rad = 4.72,
  mid = 3.19
function sign(
  k: Kit,
  parent: Obj,
  text: string,
  info: string,
  direction: number = 1,
  done = false,
  w = 3.45,
  back = false
) {
  const h = w * 0.363,
    tex = k.own(
      drawTex(1024, 384, (g) => {
        const rng = random(860)
        g.fillStyle = ramp(g, 0, 384, done ? ['#0d6d61', '#004236'] : ['#134653', '#0d3338', '#031d24'])
        g.fillRect(0, 0, 1024, 384)
        ;[
          [12, 12, '#cfb083'],
          [32, 3, '#b5e8de']
        ].forEach(([p, l, col]) => {
          g.lineWidth = Number(l)
          g.strokeStyle = String(col)
          g.beginPath()
          g.roundRect(+p, +p, 1024 - 2 * +p, 384 - 2 * +p, 36)
          g.stroke()
        })
        for (let i = 0; i < 2800; i++) {
          g.fillStyle = i % 2 ? '#10080055' : '#d68b463f'
          g.fillRect(1024 * rng(), 384 * rng(), rng() * 5, rng() * 4)
        }
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.shadowColor = '#000d'
        g.shadowBlur = 8
        g.fillStyle = '#fff4d4'
        g.font =
          '800 ' +
          Math.min(160, Math.floor(690 / Math.max(2, text.length))) +
          'px "PingFang SC","Microsoft YaHei",sans-serif'
        const cx = direction < 0 ? 603 : 423
        g.fillText(text, cx, 166, 642)
        g.font = '650 47px "DIN Alternate","PingFang SC",sans-serif'
        g.fillStyle = '#b0ece6'
        g.fillText(info, cx, 290, 640)
        g.translate(direction < 0 ? 179 : 845, 190)
        g.rotate(direction === 0 ? -pi / 2 : direction < 0 ? -2.32 : -0.82)
        g.strokeStyle = '#ffda76'
        g.lineWidth = 25
        g.beginPath()
        g.moveTo(-80, 0)
        g.lineTo(84, 0)
        g.moveTo(5, -75)
        g.lineTo(80, 0)
        g.lineTo(5, 75)
        g.stroke()
      })
    )
  const box = group(parent)
  if (back) {
    k.plane(box, k.own(new T.MeshBasicMaterial({ map: tex, toneMapped: false })), w, h, 0, 0, 0.052)
    return box
  }
  const frame = k.mat(0x917652, 0.4, 0.73)
  k.box(box, frame, w + 0.05, h + 0.05, 0.09, 0, 0, 0, 0.05)
  k.plane(box, k.own(new T.MeshBasicMaterial({ map: tex, toneMapped: false })), w, h, 0, 0, 0.051)
  for (const s of [-1, 1]) {
    k.cyl(box, frame, 0.033, 0.033, 1.58, 0.32 * w * s, 0.69, 0)
    for (const y of [-1, 1]) k.ball(box, frame, 0.043, 0.043, 0.043, s * w * 0.455, h * 0.362 * y, 0.067, 8)
  }
  return box
}

export class Tunnel implements SetPiece {
  scene = new T.Scene()
  k = new Kit()
  mirror: Mirror
  fog = new T.FogExp2(0x1a445a, 0.036)
  track: Line
  readonly conduit: Conduit
  private lake?: ReturnType<typeof aqueduct>
  private works?: ReturnType<typeof castings>
  get optics() {
    return this.conduit.optics
  }
  lamp = new T.PointLight(0xffb34a, 13, 7)
  rim = new T.PointLight(0x6fdfff, 14.2, 8)
  fill = new T.PointLight(0xffa97b, 8.5, 7)
  glints: T.Sprite[] = []
  drops: (ReturnType<typeof spill> & { gate: Marker })[] = []
  shafts: T.Group[] = []
  private faults = new Map<
    Fault,
    {
      lamp: T.MeshBasicMaterial
      handle: T.MeshStandardMaterial
      water?: T.Points
      meter: ReturnType<typeof dial>
    }
  >()
  markRepaired(fault: Fault) {
    const parts = this.faults.get(fault)
    if (!parts) return
    parts.lamp.color.setHex(0x81ffe2).multiplyScalar(2.3)
    parts.handle.color.setHex(0x147565)
    if (parts.water) {
      if (this.bed && this.ride.ochre) this.bed.uniforms.flow.value = Math.min(1, ++this.repaired / 2)
      this.scene.remove(parts.water)
      this.drops = this.drops.filter((drop) => drop.p !== parts.water)
      parts.water = undefined
    }
  }
  private shellMat: T.ShaderMaterial
  private stone: T.Material
  private bronze: T.Material
  private iron: T.Material
  private tubes: T.Material
  private heroShadow: T.Mesh
  motion = 0
  private clock = { value: 0 }
  private bed!: T.ShaderMaterial
  private repaired = 0
  get wetness() {
    return this.ride.ochre ? Math.min(1, this.repaired / 2) : 1
  }
  private belt?: ReturnType<typeof fastLane>
  private reaches?: ReturnType<typeof reaches>
  private seals?: ReturnType<typeof engravings>
  private fork?: ReturnType<typeof bifurcation>
  private room?: ReturnType<typeof roomBays>
  private organ?: ReturnType<typeof waterOrgan>
  private yard?: ReturnType<typeof shipyard>
  private pump?: ReturnType<typeof pumpHall>
  private mill?: ReturnType<typeof millHouse>
  private scout?: ReturnType<typeof inspectionGallery>
  private time = 0
  private turnDir = 1
  private distanceChanged = -1e4
  constructor(
    public stage: Stage,
    public ride: Travel,
    book: RecordBook,
    endBook?: RecordBook
  ) {
    const { scene, k, fog } = this
    this.track = new Line(ride)
    this.repaired = (ride.to.name === '马拉喀什' ? (endBook ?? book) : book).best.filter(Boolean).length
    fog.color.setHex(this.track.art.color)
    fog.density = 0.024
    scene.background = fog.color
    scene.fog = fog
    scene.environmentIntensity = 0.245
    const sun = new T.DirectionalLight(0xffdeb2, 2.08)
    sun.position.set(1, 6, 2)
    scene.add(sun, new T.HemisphereLight(0xc4f8ff, 0xae6c41, 0.74), this.lamp, this.rim, this.fill)
    this.mirror = new Mirror(k, stage, scene)
    this.mirror.special.push(...stage.mole.skip)
    this.shellMat = k.own(
      new T.ShaderMaterial({
        vertexShader: shell,
        fragmentShader: wallFinish(this.track, ride.ochre, ride.school, liner),
        side: T.DoubleSide,
        uniforms: {
          steel: { value: stage.sources.steel },
          brick: { value: stage.sources.bluestone },
          weathering: { value: stage.weathering },
          headOrigin: { value: stage.mole.projector },
          headDirection: { value: stage.mole.beam },
          flared: { value: ride.kind === 'junction' ? 1 : 0 },
          service: { value: 0 },
          time: this.clock,
          regional: { value: this.track.art.legacy ? 0 : 1 },
          glowing: { value: color(this.track.art.slow ? 0xffcb7c : this.track.art.a.glow) },
          white: { value: color(this.track.art.swift ? 0x6de6ff : this.track.art.b.glow) },
          giant: { value: ride.school ? sturgeon(k) : stage.sources.steel },
          shoal: { value: ride.school ? schoolTexture(k) : stage.sources.steel },
          limit: { value: ride.length || 1 },
          mist: { value: fog.color },
          fogPower: { value: fog.density },
          tint: { value: color(this.track.art.a.sky) },
          nextTint: { value: color(this.track.art.b.sky) },
          oldA: { value: this.track.art.a.rock },
          oldB: { value: this.track.art.b.rock },
          lamp: { value: this.lamp.position }
        }
      })
    )
    this.stone = foundry(k, 0x476072, stage.weathering)
    this.conduit = new Conduit(this, this.clock)
    const art = this.track.art
    this.iron = foundry(k, art.legacy ? 0x868991 : art.a.metal, stage.weathering)
    this.bronze = foundry(k, 0xda8757, stage.weathering)
    this.tubes = foundry(k, 0x636770, stage.weathering)
    if (!ride.ochre) this.works = castings(this)
    sun.intensity = 1.674
    this.architecture()
    if (this.track.type !== 'standard') portals(this)
    const opening = scene.children.length
    if (this.track.type === 'vortex') vortex(this, this.clock)
    if (this.track.type === 'organ') this.organ = waterOrgan(this, this.clock)
    if (this.track.type === 'oculus') oculus(this, this.clock)
    if (this.track.type === 'shipyard') this.yard = shipyard(this, this.clock)
    if (this.track.type === 'pump') this.pump = pumpHall(this, this.clock)
    if (this.track.type === 'lock') this.mill = millHouse(this, this.clock)
    if (this.track.type === 'hall') hall(this, this.clock)
    if (this.track.type === 'arcade' || this.track.type === 'quarry') arches(this, this.clock)
    if (this.track.type === 'glacier' || this.track.type === 'grove') grotto(this, this.clock)
    if (this.track.type === 'gallery') this.scout = inspectionGallery(this)
    // Only basin rooms have a straight central axis and fixed instance matrices.
    // The rotor hall and the helical shaft supply their own visibility.
    if (this.track.basin) this.room = roomBays(scene.children.slice(opening))
    rapids(this, this.clock)
    this.reaches = reaches(this, this.clock)
    if (ride.markers.length) this.belt = fastLane(this, this.clock)
    this.props(book)
    this.heroShadow = k.shadow(scene, 1.87, 2.14, 0, 0.019, 0, 0.72)
    this.mirror.special.push(this.heroShadow)
  }

  private architecture() {
    const { k, track, scene, ride, mirror } = this
    const fork = ride.kind === 'junction'
    const begin = -36,
      last = ride.kind === 'junction' ? ride.length + 7.16 : ride.length + 72
    const floor = (this.bed = mirror.material(0, '#77a3bc', this.fog.color, this.fog.density))
    flood(floor, track, ride, this.stage.weathering)
    floor.uniforms.headOrigin = this.shellMat.uniforms.headOrigin
    floor.uniforms.headDirection = this.shellMat.uniforms.headDirection
    if (ride.ochre) floor.uniforms.flow.value = Math.min(1, this.repaired / 2)
    const historic = ride.stone || ride.ochre || ride.school
    if (ride.stone && ride.kind === 'link') this.seals = engravings(this)
    const highRing = k.mat(0x644338, 0.21, 0.64)
    const steel = k.mat(0x44627c, 0.4, 0.66)
    const pipes: [number, number, T.Material][] = [
      [-1.35, 0.22, this.bronze],
      [-1.255, 0.115, this.tubes],
      [-1.167, 0.081, this.iron],
      [1.495, 0.22, this.iron],
      [1.595, 0.093, this.bronze],
      [1.65, 0.061, this.tubes],
      [1.69, 0.052, this.tubes],
      [1.745, 0.069, this.bronze],
      [0.58, 0.27, this.tubes],
      [0.71, 0.137, steel],
      [-0.67, 0.151, this.iron],
      [-0.58, 0.095, this.iron]
    ]
    const assembly = group(scene)
    const lit = k.lit(track.art.legacy ? 0x92edff : track.art.a.sky, 2.95),
      bulb = k.lit(0xffc271, 4.76)
    const path = (x: number, y: number, start = begin, end = last) =>
      Array.from({ length: Math.ceil((end - start) / 2) + 1 }, (_, i) => track.basis(start + i * 2).xy(x, y))
    if (historic) pipes.length = 0
    const dryWall = (s: number) =>
      ['stone', 'garden', 'sun', 'canal', 'alpine', 'lake'].includes(track.art.reach(s).family)
    if (!fork && !track.art.legacy && dryWall(0) && dryWall(ride.length)) {
      if (ride.rapid || ride.calm) pipes.splice(1, 6)
      else pipes.length = 0
    }
    this.shellMat.uniforms.service.value = pipes.length === 12 ? 1 : 0
    for (const [a, r, mat] of pipes) {
      const R = rad - 0.21 - r
      const intervals = fork
        ? [[begin, 4]]
        : track.lake
          ? [
              [begin, track.inlet],
              [track.outlet, last]
            ]
          : track.type === 'standard'
            ? [[begin, last]]
            : [
                [begin, track.opens],
                [track.closes, last]
              ]
      for (const [start, end] of intervals) {
        k.tube(
          assembly,
          mat,
          r,
          path(R * Math.sin(a), mid + R * Math.cos(a), start, end),
          10,
          Math.ceil((end - start) / 2)
        )
      }
    }
    const points: number[] = [],
      uv: number[] = [],
      idx: number[] = [],
      panes: number[] = [],
      fn: number[] = [],
      fuv: number[] = [],
      fi: number[] = []
    const carved = ride.ochre && !fork
    const step = carved ? 0.5 : 2
    const sections = Math.ceil((last - begin) / step)
    const n = carved ? 82 : 44,
      angle = Math.acos(-mid / rad)
    for (let i = 0; i <= sections; i++) {
      const s = begin + step * i,
        f = track.basis(s)
      for (let j = 0; j <= n; j++) {
        const r = fork ? bell(s) : rad,
          a = (fork ? Math.acos(-mid / r) : angle) * ((2 * j) / n - 1),
          radius = carved ? roughRadius(s, a, track.art.route, 0.534) : r,
          p = f.xy(radius * Math.sin(a), mid + radius * Math.cos(a))
        points.push(...p.toArray())
        uv.push(a, s)
        const c = i * (n + 1) + j,
          d = c + n + 1
        if (i < sections && j < n && !track.inside(s + step * 0.5)) {
          const ids = track.glass(s) && j >= 3 && j < n - 3 ? panes : idx
          ids.push(c, d, c + 1, c + 1, d, d + 1)
        }
      }
      for (let j = 0; j < 2; j++) {
        const width = fork
          ? Math.sqrt(bell(s) ** 2 - mid ** 2) + 0.24
          : track.basin && track.inside(s)
            ? track.type === 'hall'
              ? 44.5
              : 23.5
            : 3.71
        const x = (j ? 1 : -1) * width
        fn.push(...f.xy(x, 0).toArray())
        fuv.push(x, s)
      }
      const c = 2 * i
      if (i < sections) fi.push(c, c + 1, c + 2, c + 1, c + 3, c + 2)
    }
    mesh(scene, k.own(triangles(points, uv, idx)), this.shellMat)
    if (track.lake) this.lake = aqueduct(this, this.clock, k.own(triangles(points, uv, panes)))
    mirror.special.push(mesh(scene, k.own(triangles(fn, fuv, fi)), floor))
    const kerbs = fork
      ? [[begin, 4]]
      : track.type === 'hall'
        ? [
            [begin, track.opens],
            [track.closes, last]
          ]
        : [[begin, last]]
    if (!ride.ochre)
      for (const [start, end] of kerbs)
        for (const side of [-1, 1]) {
          const n = Math.ceil((end - start) / 2)
          k.tube(assembly, this.iron, 0.124, path(3.4 * side, 0.112, start, end), 9, n)
          k.tube(assembly, this.bronze, 0.027, path(3.22 * side, 0.058, start, end), 6, n)
          k.tube(assembly, this.tubes, 0.062, path(3.345 * side, 0.253, start, end), 7, n)
        }
    const quarter = k.shape('race-ring', () => new T.TorusGeometry(rad - 0.059, 0.079, 9, 64, angle * 2))
    for (let s = begin; s < last; s += 6) {
      if (track.inside(s) || (fork && s > 4)) continue
      if (ride.ochre) {
        if (s % 12 === 0) this.grate(assembly, s + 2)
        continue
      }
      const glass = track.glass(s)
      if ((historic || glass) && s % 12 !== 0) continue
      if (track.art.arched(s) && s % 12 === 0) {
        if (ride.school && s % 24 !== 0) continue
        if (!ride.school && s % 24 === 0) this.grate(assembly, s + 2)
        for (const side of [-1, 1]) {
          const p = track.basis(s).xy(side * 3.59, 3.224)
          const glow = k.glow(scene, ride.school ? '#2adcff' : '#ffb259', p.x, p.y, p.z, 3.87, 3.871, 0.64)
          glow.userData.s = s
          this.glints.push(glow)
        }
        continue
      }
      const seg = group(assembly)
      track.put(seg, s, 0, 0)
      const ring = mesh(seg, quarter, highRing, 0, mid, 0)
      ring.rotation.z = pi / 2 - angle
      for (let side of [-1, 1]) {
        const cc = group(seg, side * 4.09, 3.52, 0)
        k.box(cc, this.bronze, 0.31, 0.079, 0.14, -side * 0.02, 0.27)
        k.cyl(cc, this.iron, 0.162, 0.162, 0.102, 0, 0.14, 0, 10)
        k.cyl(cc, bulb, 0.119, 0.104, 0.29, 0, -0.045, 0, 12)
        k.cyl(cc, this.bronze, 0.14, 0.136, 0.081, 0, -0.218, 0, 10)
        for (let x of [-1, 1]) k.cyl(cc, this.bronze, 0.012, 0.012, 0.331, x * 0.084, -0.055, 0.096, 5)
        const p = track.basis(s).xy(side * 3.92, 3.46)
        const aura = k.glow(scene, '#ff8f33', p.x, p.y, p.z, 2.34, 2.38, 0.658)
        aura.userData.s = s
        this.glints.push(aura)
        if (!glass)
          for (let [a, r] of pipes)
            if (Math.sign(a) === side && (r > 0.11 || s % 12 === 0)) {
              const R = rad - 0.21 - r
              k.cyl(
                seg,
                this.iron,
                r + 0.049,
                r + 0.049,
                0.164,
                R * Math.sin(a),
                mid + R * Math.cos(a),
                0,
                12
              ).rotation.x = pi / 2
            }
      }
      if (!historic && !track.inside(s - 3) && !track.glass(s - 3) && (s / 6) % 2 === 0) {
        const f = track.basis(s - 3)
        const c = group(assembly)
        track.put(c, s - 3, 0, mid + rad - 0.27)
        k.box(c, this.iron, 2.55, 0.12, 0.554)
        k.box(c, lit, 2.24, 0.083, 0.36, 0, -0.085)
        for (const h of [-1, 1]) k.box(c, this.bronze, 0.089, 0.25, 0.59, h * 1.02, -0.03)
        const p = f.xy(0, mid + rad - 0.49)
        const aura = k.glow(scene, '#6ed9ff', p.x, p.y, p.z, 5.3, 2, 0.85)
        aura.userData.s = s - 3
        this.glints.push(aura)
      }
      if (!ride.school && !glass && !track.inside(s + 2) && s % 24 === 0) this.grate(assembly, s + 2)
    }
    k.batch(assembly)
  }
  private grate(assembly: T.Group, s: number) {
    const { k, scene, track } = this
    if (track.inside(s)) return
    const man = group(assembly)
    track.put(man, s, 0, mid + rad - 0.25)
    k.cyl(man, this.iron, 1.08, 0.98, 0.31, 0, 0, 0, 24)
    const warm = this.ride.ochre || this.ride.stone || track.art.reach(s).family === 'sun'
    k.cyl(man, k.lit(warm ? 0xffc45a : 0xbeeaff, 3.8), 0.91, 0.91, 0.03, 0, -0.168, 0, 28)
    for (let i = -4; i <= 4; i++)
      k.box(man, this.tubes, 0.048, 0.075, Math.sqrt(0.84 - i * i * 0.0324) * 2, i * 0.18, -0.201)
    shaftLight(this, s, this.clock)
    const p = track.basis(s).xy(0, 7.092)
    const aura = k.glow(scene, warm ? '#ff9a32' : '#82d4ff', p.x, p.y, p.z, 4.836, 2.41, 0.814)
    aura.userData.s = s
    this.glints.push(aura)
  }
  private props(book: RecordBook) {
    const { k, scene, track, ride } = this
    const g = group(scene)
    if (ride.kind === 'junction') {
      this.fork = bifurcation(this, g, ride.branches, this.clock, (parent, c, info, dir) =>
        sign(k, parent, c.name, info, dir, false, 5.21)
      )
    } else {
      for (let heading of [1, -1]) {
        const city = heading === 1 ? ride.to : ride.from
        const node = heading === 1 ? ride.end : ride.start
        const lab = ride.kind === 'link' ? city.name : localName(city, node)
        const info =
          ride.kind === 'link'
            ? city.country + '   /   ' + city.en
            : typeof node === 'number'
              ? city.name + '   /   0' + (node + 1)
              : city.en
        const saved = typeof node === 'number' && book.best[node] > 0
        const gap = ride.kind === 'local' ? 47 : 38
        for (let i = 0; i < Math.max(1, Math.floor(ride.length / gap)); i++) {
          const at = ride.kind === 'link' ? i * gap + 12 + [0, 0, 4, 10, 7, -1, 1, 5, 0][i % 9] : i * gap + 12
          if (track.inside(at) || (track.glass(at) && i % 2 === 0)) continue
          if (ride.kind === 'link') {
            if (heading === 1) destination(this, g, at, lab, heading, track.dir(at + 16).x - track.dir(at).x)
            continue
          }
          const signboard = sign(
            k,
            g,
            lab,
            info,
            Math.sign(track.dir(at + 17 * heading).x - track.dir(at).x),
            saved,
            3.45,
            heading < 0
          )
          track.put(signboard, at, 0.452, 4.18, heading)
        }
        this.station(g, heading === 1 ? ride.length : 0, node, city, heading, saved)
      }
    }
    for (const gate of ride.markers) {
      if (gate.kind === 'pad') this.belt!.mount(g, gate.s, gate.x, this.stone)
      else this.jet(g, gate)
    }
    k.batch(g)
  }

  private station(g: Obj, s: number, node: Node, city: City, heading: number, done: boolean) {
    const { k, track } = this
    const dock = group(g)
    track.put(dock, s, 0, 0, heading)
    const lamp = k.own(
      new T.MeshBasicMaterial({
        color: color(typeof node === 'number' ? (done ? 0x81ffe2 : 0xff733d) : 0x72f8ff).multiplyScalar(2.3)
      })
    )
    if (typeof node === 'number') {
      const valve = group(dock, 2.34, 1.36, -1.61)
      k.cyl(valve, this.iron, 0.515, 0.515, 3.64, 0.99, 0, 0, 20).rotation.x = pi / 2
      for (const d of [-1, 1]) {
        k.tube(
          valve,
          this.iron,
          0.511,
          [v(0.99, 0, d * 1.77), v(1.076, 0, d * 2.187), v(1.57, 0, d * 2.46), v(2.24, 0, d * 2.46)],
          16,
          11
        )
        k.cyl(valve, this.bronze, 0.597, 0.597, 0.119, 0.99, 0, d * 1.74, 20).rotation.x = pi / 2
        k.cyl(valve, this.bronze, 0.614, 0.614, 0.134, 1.87, 0, d * 2.46, 20).rotation.z = pi / 2
      }
      const wheel = group(valve, 0.026, 0, 0.253)
      wheel.rotation.y = 0.593
      for (const z of [-0.79, 0.79]) {
        k.cyl(valve, this.bronze, 0.635, 0.635, 0.12, 0.99, 0, z, 24).rotation.x = pi / 2
        k.ring(valve, lamp, 0.592, 0.039, 0.99, 0, z + 0.077)
      }
      // The stem, packing nut and casting share the handwheel axis. Each rib
      // sits perpendicular to the curved rim, with the hub washers inset.
      const handle = foundry(k, done ? 0x147565 : 0xff4422, this.stage.weathering, 1.71, 0.196)
      const bright = foundry(k, 0xd4c9b0, this.stage.weathering, 1.8, 0.267)
      const graphite = k.mat(0x161e20, 0.64, 0.16)
      const hub = (mat: T.Material, r: number, d: number, x: number, n = 28, r1 = r) =>
        (k.cyl(wheel, mat, r, r1, d, x, 0, 0, n).rotation.z = pi / 2)
      hub(this.iron, 0.255, 0.429, 0.597, 28, 0.373)
      hub(this.bronze, 0.295, 0.075, 0.369)
      hub(graphite, 0.232, 0.089, 0.306)
      hub(bright, 0.186, 0.075, 0.264, 8)
      hub(this.bronze, 0.093, 0.228, 0.162, 20)
      for (let i = 0; i < 6; i++) hub(bright, 0.098, 0.011, 0.101 + i * 0.023, 18)
      k.ring(wheel, handle, 0.621, 0.089, 0, 0, 0, 64).rotation.y = pi / 2
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5
        k.bar(
          wheel,
          handle,
          0.069,
          v(0.034, Math.sin(a) * 0.126, Math.cos(a) * 0.126),
          v(0, Math.sin(a) * 0.596, Math.cos(a) * 0.596),
          12,
          0.043
        )
        const lug = group(wheel, 0, 0.616 * Math.sin(a), 0.616 * Math.cos(a))
        for (const [m, rad, len, x, n] of [
          [graphite, 0.046, 0.019, -0.081, 16],
          [bright, 0.033, 0.031, -0.096, 6]
        ] as const)
          k.cyl(lug, m, rad, rad, len, x, 0, 0, n).rotation.z = pi / 2
        for (let j = -2; j <= 2; j++) {
          const b = a + pi / 5 + j * 0.059
          k.ring(wheel, handle, 0.0865, 0.0117, 0, 0.621 * Math.sin(b), 0.621 * Math.cos(b), 14).rotation.x =
            -pi / 2 - b
        }
      }
      hub(handle, 0.213, 0.131, 0)
      hub(this.bronze, 0.194, 0.051, -0.073)
      hub(graphite, 0.163, 0.036, -0.097)
      hub(bright, 0.135, 0.048, -0.117, 6)
      hub(graphite, 0.088, 0.017, -0.139, 16)
      hub(lamp, 0.063, 0.012, -0.149, 18)
      // Decorative shutoff leak, not a hazard marker. It falls beside the
      // gauge so the pointer and wheel remain legible in the insert shot.
      const water = done ? undefined : this.jet(g, { s: s + 4.26 * heading, x: 0.94 * heading, kind: 'jet' })
      const meter = dial(this, valve, '0' + (node + 1), lamp, done)
      this.faults.set(node, { lamp, handle, water, meter })
    } else {
      const arch = k.ring(dock, this.iron, 4.214, 0.202, 0, mid, -3.15, 48)
      k.ring(dock, lamp, 4.04, 0.045, 0, mid, arch.position.z + 0.095, 48)
      for (const x of [-0.53, 0.53]) k.cyl(dock, this.bronze, 0.071, 0.071, 7.34, x, 3.68, -3.4)
      for (let i = 0; i < 16; i++)
        k.cyl(dock, this.iron, 0.054, 0.054, 1.21, 0, i * 0.445 + 0.41, -3.4).rotation.z = pi / 2
      const plate = sign(k, dock, city.name, city.lids[node] + '  ·  ' + node, 0, true, 3.16)
      plate.position.set(0, 3.84, -3.2)
    }
  }
  private jet(g: Obj, gate: Marker) {
    const { k, track } = this
    const dir = Math.sign(gate.x) || 1
    const p = group(g)
    track.put(p, gate.s, dir * 3.89, 2.91)
    k.cyl(p, this.iron, 0.344, 0.304, 1.03, 0, 0, 0, 18).rotation.z = dir * 1.24
    k.cyl(p, this.bronze, 0.411, 0.411, 0.126, -dir * 0.44, 0.135, 0, 18).rotation.z = dir * 1.24
    const collar = group(p, -dir * 0.434, 0.147, 0)
    collar.rotation.z = dir * 1.24
    for (let i = 0; i < 10; i++) {
      const a = (tau * i) / 10
      k.cyl(collar, this.iron, 0.029, 0.032, 0.204, 0.376 * Math.sin(a), 0, 0.376 * Math.cos(a), 6)
    }
    k.ring(collar, this.iron, 0.298, 0.05, 0, 0.093, 0, 20).rotation.x = pi / 2
    const open = track.inside(gate.s) || track.glass(gate.s)
    if (open) {
      k.box(p, this.iron, 1.23, 0.553, 0.791, dir * 0.072, -2.964, 0)
      for (let j = 0; j < 5; j++) {
        const y = -0.719 - j * 0.392
        k.cyl(p, j % 2 ? this.bronze : this.tubes, 0.31, 0.31, 0.109, dir * 0.45, y, 0, 12)
      }
      // The jet's riser stays attached to the kerb when the round shell opens up.
      k.cyl(p, this.iron, 0.295, 0.295, 3.07, dir * 0.45, -1.416, 0, 14)
      k.cyl(p, this.bronze, 0.386, 0.386, 0.21, dir * 0.45, -2.83, 0, 16)
      for (const y of [-0.46, -2.29]) k.cyl(p, this.bronze, 0.329, 0.329, 0.13, dir * 0.45, y, 0, 16)
    }
    // Embed the outlet in the lining. The free-standing variation has a
    // riser instead of a wall, so it only needs the heel of the elbow.
    k.ball(p, this.iron, 0.302, 0.303, 0.304, dir * 0.427, -0.139, 0, 16)
    if (!open) {
      const coupling = group(p, dir * 0.642, -0.219, 0)
      coupling.rotation.z = dir * 1.24
      k.cyl(coupling, this.iron, 0.33, 0.348, 0.887, 0, -0.112, 0, 20)
      k.cyl(coupling, this.iron, 0.526, 0.541, 0.283, 0, -0.102, 0, 24)
      k.cyl(coupling, this.bronze, 0.472, 0.48, 0.075, 0, 0.059, 0, 24)
      for (let i = 0; i < 10; i++) {
        const a = ((i + 0.5) * tau) / 10
        k.cyl(coupling, this.iron, 0.035, 0.038, 0.112, 0.411 * Math.sin(a), 0.098, 0.411 * Math.cos(a), 6)
      }
    }
    const obj = spill(this, gate)
    this.drops.push({ ...obj, gate })
    return obj.p
  }

  update(dt: number, inspection?: Inspection) {
    this.time += dt
    const t = (this.clock.value = this.time),
      { stage, track, ride } = this
    const { mole, settings } = stage
    const s = ride.s,
      h = ride.heading,
      dx = ride.offset
    this.reaches?.(s, h)
    for (const { meter, water } of this.faults.values()) meter(t, dt, !water)
    this.belt?.set(h)
    this.seals?.(t)
    this.fork?.(ride.selection)
    this.pump?.(s, t)
    this.mill?.(t)
    this.yard?.(t)
    this.organ?.(s)
    this.scout?.(s, t, h, ride.speed)
    const basis = track.basis(s)
    const yaw = Math.atan2(-basis.forward.x * h, -basis.forward.z * h)
    this.motion = clamp((ride.speed - 9) / 15, 0, 1)
    const lean = clamp(ride.lateral * 0.11 * h + (track.dir(s + 6 * h).x - basis.forward.x) * h * 1.4, -1, 1)
    const pos = basis.xy(dx, 0)
    const open = track.daylight(s),
      swirl = track.type === 'vortex' ? open : 0
    const large = track.basin ? open : 0
    this.fog.density = 0.024 - 0.0055 * large - 0.012 * swirl
    this.bed.uniforms.fogPower.value = this.fog.density
    this.shellMat.uniforms.fogPower.value = this.fog.density
    this.mirror.planeY = pos.y
    mole.root.position.copy(pos)
    const turning = settings.gentle ? 0 : ride.turn / 0.48
    mole.root.rotation.set(0, yaw + turning * pi, 0, 'YXZ')
    if (swirl > 0) mole.root.rotation.x = Math.asin(basis.forward.y * h)
    mole.carry(ride.carrying)
    const pose = inspection && inspectionPose(inspection, settings.gentle)
    if (pose) mole.acknowledgeRepair(t, pose)
    else mole.skate(t, ride.speed, lean, ride.braked)
    this.heroShadow.position.copy(pos)
    this.heroShadow.position.y += 0.02
    this.heroShadow.rotation.set(-pi / 2 + Math.asin(basis.forward.y * h), yaw, 0, 'YXZ')
    {
      this.conduit.update(t, lean)
      if (inspection && pose) inspect(this, inspection, pose)
      this.works?.(s, h)
      this.lake?.(s, h, t)
      const uniforms = this.bed.uniforms
      const [a, b, c] = mole.contact
      uniforms.shoeA.value.set(a.x, a.z)
      uniforms.shoeB.value.set(b.x, b.z)
      uniforms.paw.value.set(c.x, c.z)
      uniforms.power.value = clamp(ride.speed / 11, 0, 1)
    }
    this.mirror.params.now.value = t
    this.mirror.params.hero.value.set(pos.x, pos.z)
    this.shellMat.uniforms.lamp.value.copy(this.lamp.position)
    const turningView = ride.turn > 0 && !settings.gentle
    const dir = turningView ? 0 : h
    this.room?.(pos.z, dir)
    if (Math.abs(this.distanceChanged - s) > 1 || dir !== this.turnDir) {
      this.distanceChanged = s
      this.turnDir = dir
      for (const obj of [...this.glints, ...this.shafts]) {
        const d = (obj.userData.s - s) * h
        obj.visible = d > (turningView ? -68 : -6) && d < 68
      }
    }
    for (const { gate, p, foam } of this.drops) {
      p.visible = (gate.s - s) * h > (turningView ? -43 : -5) && (gate.s - s) * h < 43
      foam.scale.setScalar(clamp(0.53 + 0.284 * (gate.s - s) * h, 0.02, 1))
      p.material.uniforms.time.value = t
    }
  }
  private primed?: boolean
  reflective(r: T.WebGLRenderer, c: T.PerspectiveCamera) {
    this.mirror.capture(r, c)
    // Compile hidden jets, speed ribbons and instanced bays under the same
    // colour transform as the actual render. Otherwise a first plume can
    // force the shader linker to block exactly as the player reaches it.
    const linear = this.stage.settings.quality !== 'low' && r.extensions.has('EXT_color_buffer_float')
    if (linear === this.primed) return
    const target = r.getRenderTarget()
    try {
      if (linear) r.setRenderTarget(this.mirror.target)
      r.compile(this.scene, c)
      this.primed = linear
    } finally {
      r.setRenderTarget(target)
    }
  }
  dispose() {
    this.k.dispose()
    this.scene.clear()
  }
}
