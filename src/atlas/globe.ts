import * as T from 'three'
import { Cartography, shell, sky, daylight, chart } from './shell'
import { DISTANCE, RAD, limit, onShell, smooth } from './geo'
import { works } from './works'
import { vault } from './vault'
import { relay } from './relay'
import { trunks, boreR, boreY } from './gantry'
import { start, type City } from '../game/network'

export type Pose = {
  lon: number
  pitch: number
  tilt: number
  opening: number
  menu?: boolean
  exposed?: number
  plan?: boolean
  zoom?: number
}
export type Windowing = { w: number; h: number; x: number; y: number; radius: number; density: number }

export function framing(w: number, h: number, zoom = 1, density = 1): Windowing {
  const tall = w / h < 0.96
  const radius = (tall ? Math.min(w * 0.47, h * 0.325) : Math.min(w * 0.315, h * 0.475)) * zoom
  const x = tall ? w * 0.5 : Math.min(w * 0.647, w - Math.min(w * 0.315, h * 0.475) - Math.max(28, w * 0.04))
  return { w, h, x, y: tall ? h * 0.444 : h * 0.483, radius, density }
}

export class Globe {
  scene = new T.Scene()
  camera = new T.PerspectiveCamera(32, 1, 0.25, 12)
  disk = new T.Vector4()
  clock = { value: 0 }
  open = { value: 1 }
  scanner = daylight()
  routes = relay(this.clock, this.open)
  section = vault(this.scanner, this.clock, this.open)
  unveiled = { value: 0 }
  cover?: T.Group
  map?: T.Mesh
  background = sky(this.scanner, this.disk, this.clock)
  plane = false
  atlas = new T.Group()
  world = new Cartography()
  renderer: T.WebGLRenderer
  machine: ReturnType<typeof works>
  ready: Promise<void>
  active = true
  private indexed?: City
  private current?: Windowing
  private scratch = new T.Vector3()
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance'
    })
    this.renderer.setClearColor(0x030711)
    this.camera.position.z = DISTANCE
    this.camera.updateMatrixWorld()
    this.scene.add(this.background, this.atlas)
    this.machine = works(this.scanner, this.clock, this.open)
    this.atlas.add(
      this.machine.group,
      this.routes.group,
      this.section.interior.group,
      this.section.motor.group,
      this.section.wet.group
    )
    this.ready = this.world.ready.then(() => {
      if (!this.active) return
      this.cover = shell(this.world, this.scanner, this.clock, this.open, this.unveiled)
      this.map = chart(this.world, this.scanner, this.clock)
      this.atlas.add(this.cover, this.map)
      this.map.visible = false
    })
  }
  // One physical bore is reused at every station. Its sign, longitude,
  // descent line and hit target must all change together, before render.
  indexStation(city: City) {
    if (city === this.indexed) return
    this.machine.sign.set(city)
    this.machine.rotor.group.rotation.y = (city.lng - start.lng) * RAD
    this.routes.lead(city)
    this.indexed = city
  }
  fit(f: Windowing) {
    const { w, h, density } = f
    if (!this.current || w !== this.current.w || h !== this.current.h || density !== this.current.density) {
      this.renderer.setPixelRatio(density)
      this.renderer.setSize(w, h, false)
    }
    this.current = f
  }
  position(f: Windowing, pose: Pose, t: number) {
    this.fit(f)
    const { w, h, x, y, radius, density } = f
    this.disk.set(x * density, (h - y) * density, radius * density, density)
    this.camera.aspect = w / h
    this.camera.fov = (2 * Math.atan(h / (2 * radius * Math.sqrt(DISTANCE ** 2 - 1)))) / RAD
    this.camera.updateProjectionMatrix()
    this.camera.projectionMatrix.elements[8] = 1 - (2 * x) / w
    this.camera.projectionMatrix.elements[9] = (2 * y) / h - 1
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert()
    this.plane = !!pose.plan
    if (this.cover) this.cover.visible = !this.plane
    this.background.visible = !this.plane
    if (this.map) this.map.visible = this.plane
    this.routes.screen.set(w * density, h * density)
    this.routes.unit.value = density
    this.routes.mag.value = pose.zoom ?? 1
    this.routes.descent.visible = !this.plane && !pose.menu && pose.opening > 0.83
    this.routes.cables.visible = !pose.menu
    this.routes.active.visible = !pose.menu
    this.unveiled.value = pose.exposed ?? 0
    this.routes.asPlan.value = this.plane ? 1 : 0
    if (this.plane) this.atlas.rotation.set(0, 0, 0, 'ZXY')
    else this.atlas.rotation.set(pose.pitch * RAD, -pose.lon * RAD, pose.tilt * RAD, 'ZXY')
    this.open.value = limit(pose.opening, 0, 1)
    const retraction = 0.001 * (1 - 0.103 * (1 - smooth((this.open.value - 0.38) / 0.62)))
    this.machine.group.scale.set(retraction, 0.001, retraction)
    this.machine.group.visible = !this.plane && !pose.menu && this.open.value > 0.013
    const { interior, motor, wet } = this.section
    interior.group.visible = motor.group.visible = !!pose.menu && this.open.value > 0.013
    interior.group.scale.set(retraction, 0.001, retraction)
    wet.group.visible = interior.group.visible && this.unveiled.value > 0.008
    wet.group.scale.copy(interior.group.scale)
    motor.group.scale.copy(interior.group.scale)
    motor.group.rotation.y = 1.43 + (t % 162) * 0.0388
    wet.lampSize.value =
      motor.lampSize.value =
      interior.lampSize.value =
        0.001 * radius * Math.sqrt(DISTANCE ** 2 - 1) * density
    this.machine.lampSize.value = 0.001 * radius * Math.sqrt(DISTANCE ** 2 - 1) * density
    this.machine.rotor.lampSize.value = this.machine.lampSize.value
    this.machine.motor.group.rotation.y = 1.71 + t * 0.137
    this.machine.motor.lampSize.value = this.machine.lampSize.value
    this.clock.value = t
    this.atlas.updateMatrixWorld()
  }
  render() {
    this.renderer.render(this.scene, this.camera)
  }
  project(lng: number, lat: number) {
    const v = this.plane
      ? this.scratch.set(lng * RAD, lat * RAD, 0)
      : this.scratch.set(...onShell(lng, lat, this.open.value)).applyMatrix4(this.atlas.matrixWorld)
    const z = this.plane ? 1 : v.z
    v.project(this.camera)
    return { x: (1 + v.x) * this.current!.w * 0.5, y: (1 - v.y) * this.current!.h * 0.5, z }
  }
  // Positions are projected from the same local frames as the physical flanges.
  // Restrict to the indexed gateway while choosing a custom station.
  gates(indexed: boolean) {
    if (!this.machine.group.visible) return []
    if (this.plane || !this.current || this.open.value < 0.82) return []
    const f = this.current
    const gates = []
    const v = this.scratch
    for (const c of trunks) {
      if (indexed && (c !== start || !this.indexed)) continue
      v.set(Math.sin(c.lng * RAD) * 992, boreY(c), Math.cos(c.lng * RAD) * 992)
      v.applyMatrix4(this.machine.rotor.group.matrixWorld)
      if (v.z < 0.46) continue
      const z = v.z
      v.project(this.camera)
      const r = (boreR(c) * 0.001 * f.radius * Math.sqrt(DISTANCE ** 2 - 1)) / (DISTANCE - z)
      gates.push({ x: ((1 + v.x) * f.w) / 2, y: ((1 - v.y) * f.h) / 2, r, c: indexed ? this.indexed! : c })
    }
    return gates
  }
  dispose() {
    this.active = false
    const mats = new Set<T.Material>()
    const tex = new Set<T.Texture>()
    this.scene.traverse((n) => {
      if (n instanceof T.Mesh || n instanceof T.Points || n instanceof T.Line) {
        n.geometry.dispose()
        if (n instanceof T.InstancedMesh) n.dispose()
        mats.add(n.material)
      }
    })
    for (const m of mats) {
      if (m instanceof T.ShaderMaterial)
        for (const v of Object.values(m.uniforms)) if (v.value instanceof T.Texture) tex.add(v.value)
      m.dispose()
    }
    for (const t of tex) t.dispose()
    this.world.dispose()
    this.renderer.dispose()
  }
}
