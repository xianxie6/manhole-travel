import { localTexture } from './upload'
import { programsReady } from './preheat'
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Grade } from './grade'
import { Lens } from './film/lens'
import { Cast, finish } from './film/cast'
import StrandWorker from './film/strand-worker.js?worker&inline'
import { Mole } from './mole'
import { Kit, v, pi } from './kit'
import { art } from '../ui/controls'
import type { Settings } from '../game/save'
import { clamp } from '../game/travel'
import { Quay } from './film/quay'
import { Layout } from '../game/street'
import type { City } from '../game/network'

type TravellerBuild = {
  bank: Map<string, unknown>
  coatings: Map<string, { paint: ImageData; height: Uint8Array }>
}

export interface SetPiece {
  scene: T.Scene
  motion?: number
  optics?: { focus: number; blur: number; exposure: number; shadows: boolean; occlusion?: number }
  dispose(): void
  reflective?: (renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) => void
}
export class Stage {
  renderer: T.WebGLRenderer
  grade = new Grade()
  private lens?: Lens
  camera = new T.PerspectiveCamera(60, 1, 0.048, 345)
  private heroKit = new Kit()
  private wardrobe?: ReturnType<typeof finish>
  private company?: Cast
  get paint() {
    return (this.wardrobe ??= finish(this.heroKit))
  }
  private district?: Quay
  quay(city: City) {
    if (this.district && this.district.city !== city) {
      this.district.dispose()
      this.district = undefined
    }
    return (this.district ??= new Quay(this, new Layout(city)))
  }
  warmTown(city: City) {
    if (!this.ready) return
    this.warmActors()
    this.quay(city).warm()
  }
  releaseTown() {
    this.district?.dispose()
    this.district = undefined
    this.helper?.terminate()
    this.helper = undefined
    this.geometry = undefined
    this.company?.dispose()
    this.company = undefined
  }
  private helper?: Worker
  private geometry?: Map<string, unknown>
  get cast() {
    if (!this.company) {
      this.helper?.terminate()
      this.helper = undefined
      this.company = new Cast(this.paint, this.geometry)
      this.geometry = undefined
    }
    return this.company
  }
  get preparedActors() {
    return !!(this.company || this.geometry)
  }
  warmActors() {
    if (
      this.helper ||
      this.preparedActors ||
      typeof Worker === 'undefined' ||
      typeof OffscreenCanvas === 'undefined'
    )
      return
    try {
      const helper = (this.helper = new StrandWorker())
      helper.onmessage = ({ data }) => {
        if (helper === this.helper && data instanceof Map && !this.company) this.geometry = data
        if (helper === this.helper) this.helper = undefined
        helper.terminate()
      }
      const stop = () => {
        if (helper === this.helper) this.helper = undefined
        helper.terminate()
      }
      helper.onerror = (event) => {
        event.preventDefault()
        stop()
      }
      helper.onmessageerror = stop
      helper.postMessage('cast')
    } catch {
      // Workers can be disabled for local files. The regular factory still works.
      this.helper?.terminate()
      this.helper = undefined
    }
  }
  private traveller?: Mole
  private loadingPlayer?: Promise<void>
  private cancelPlayer?: () => void
  private disposed = false
  get mole() {
    return (this.traveller ??= new Mole(this.paint))
  }

  // Let material generation and the surface net run alongside texture decoding.
  // A sync consumer (or a browser without offscreen canvases) still has access
  // to exactly the same meshes and seeded brushwork through the getter.
  private async warmTraveller() {
    if (this.traveller || this.disposed) return
    const build = await new Promise<TravellerBuild | undefined>((resolve) => {
      if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return resolve(undefined)
      let helper: Worker | undefined
      let timer: number | undefined
      const done = (value?: TravellerBuild) => {
        clearTimeout(timer)
        helper?.terminate()
        this.cancelPlayer = undefined
        resolve(value)
      }
      try {
        this.cancelPlayer = () => done()
        helper = new StrandWorker()
        helper.onmessage = ({ data }) => {
          const valid =
            data?.bank instanceof Map &&
            data.bank.size > 0 &&
            data?.coatings instanceof Map &&
            ['iron', 'leather', 'skin', 'yellow'].every((key) => data.coatings.has(key))
          done(valid ? data : undefined)
        }
        helper.onerror = (event) => {
          event.preventDefault()
          done()
        }
        helper.onmessageerror = () => done()
        timer = window.setTimeout(() => done(), 3500)
        helper.postMessage('traveller')
      } catch {
        done()
      }
    })
    if (this.traveller || this.disposed) return
    this.wardrobe ??= finish(this.heroKit, build?.coatings)
    this.traveller = new Mole(this.wardrobe, build?.bank)
  }
  sceneSet?: SetPiece
  private probe!: T.WebGLRenderTarget
  get studio() {
    return this.probe.texture
  }
  sources: Record<string, T.Texture> = {}
  auto = 1
  scale = 1
  stamp = ''
  frames: number[] = []
  constructor(
    public canvas: HTMLCanvasElement,
    public settings: Settings
  ) {
    const r = (this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false
    }))
    r.outputColorSpace = T.SRGBColorSpace
    r.toneMapping = T.ACESFilmicToneMapping
    r.toneMappingExposure = 1.15
    this.relight()
    this.resize()
  }
  relight() {
    const pmrem = new T.PMREMGenerator(this.renderer)
    const room = new RoomEnvironment()
    this.probe?.dispose()
    this.probe = pmrem.fromScene(room, 0.035)
    room.dispose()
    pmrem.dispose()
    if (this.sceneSet) this.sceneSet.scene.environment = this.studio
  }
  ready = false
  async load() {
    await Promise.all([
      (this.loadingPlayer ??= this.warmTraveller()),
      ...[
        'bluestone',
        'steel',
        'weathering',
        'evening',
        'courses',
        'rooms',
        'arcade',
        'curtain',
        'bund-air'
      ].map(async (name) => {
        if (this.sources[name]) return
        const texture = await localTexture(art(name)).catch((error) => {
          if (['bluestone', 'steel', 'evening'].includes(name)) throw error
          // An older cache may lack the additional city surfaces.
          return undefined
        })
        if (!texture) return
        if (this.disposed) return texture.dispose()
        texture.colorSpace = name === 'weathering' ? T.NoColorSpace : T.SRGBColorSpace
        texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy())
        texture.wrapS = texture.wrapT = T.RepeatWrapping
        this.sources[name] = texture
        this.renderer.initTexture(texture)
      })
    ])
    if (this.disposed) return
    this.sources.evening.mapping = T.EquirectangularReflectionMapping
    this.ready = true
  }
  // Older locally saved sites may not have the packed material map yet.
  get weathering() {
    return this.sources.weathering ?? this.sources.steel
  }
  get low() {
    return this.settings.quality === 'low' || (this.settings.quality === 'auto' && this.auto <= 0.73)
  }
  get mobile() {
    return window.matchMedia('(pointer:coarse)').matches || innerWidth < 720
  }
  resize() {
    const w = Math.max(innerWidth, 1),
      h = Math.max(innerHeight, 1),
      limit = this.mobile ? 1.72 : 2.42
    const auto =
      Math.min(Math.sqrt((limit * 1e6) / (w * h)), devicePixelRatio, this.mobile ? 1.75 : 1.6) * this.auto
    const px =
      this.settings.quality === 'auto'
        ? auto
        : this.low
          ? Math.min(1, Math.sqrt(960000 / (w * h)))
          : Math.min(2, devicePixelRatio)
    const stamp = [w, h, px].join()
    if (this.stamp === stamp) return
    this.stamp = stamp
    this.scale = px
    this.camera.aspect = w / h
    this.renderer.setPixelRatio(px)
    this.renderer.setSize(w, h, false)
    this.camera.updateProjectionMatrix()
  }
  measure(dt: number) {
    if (this.settings.quality !== 'auto' || dt <= 0 || dt > 0.14) return
    this.frames.push(dt)
    if (this.frames.length < 100) return
    const p70 = this.frames.sort((a, b) => a - b)[70]
    this.frames = []
    const scale = this.auto
    if (p70 > (this.mobile ? 0.036 : 0.023)) this.auto = clamp(this.auto * 0.86, 0.58, 1)
    if (p70 < 0.0176) this.auto = clamp(this.auto + 0.045, 0.58, 1)
    if (scale !== this.auto) this.resize()
  }
  // Queue shader links with the same lighting and linear render target
  // as the eventual film pass. No draw, readback or blocking uniform lookup.
  compileAhead(set: SetPiece) {
    const r = this.renderer
    if (!r.extensions.has('KHR_parallel_shader_compile')) return
    const destination = r.getRenderTarget()
    const shadows = r.shadowMap.enabled,
      mode = r.shadowMap.type
    set.scene.environment = this.studio
    try {
      if (this.lens && this.settings.quality !== 'low') r.setRenderTarget(this.lens.full)
      r.shadowMap.enabled = !!set.optics?.shadows && this.settings.quality !== 'low'
      r.shadowMap.type = T.PCFSoftShadowMap
      r.compile(set.scene, this.camera)
      // compile() also selects the destination program on each shared
      // material. Force a cache lookup on its next actual draw so the
      // tunnel cannot block on a still-linking eye or fur variant.
      const shared = r.compile(this.mole.root, this.camera, set.scene)
      for (const material of shared) material.needsUpdate = true
    } finally {
      r.setRenderTarget(destination)
      r.shadowMap.enabled = shadows
      r.shadowMap.type = mode
    }
  }
  // Warm the same framebuffer and lighting variants used on the first frame.
  // set must still own the stage after links finish. The player may already
  // have started another trip or changed the rendering quality by then.
  async prime(set: SetPiece) {
    const r = this.renderer
    if (this.sceneSet !== set || r.getContext().isContextLost()) return
    if (!r.extensions.has('KHR_parallel_shader_compile')) {
      // Older drivers must link on draw. Do so while the globe is still.
      this.frame()
      return
    }
    const current = r.getRenderTarget()
    const hdr = !!set.optics && r.extensions.has('EXT_color_buffer_float') && this.settings.quality !== 'low'
    try {
      if (hdr) {
        this.lens ??= new Lens(r)
        r.setRenderTarget(this.lens.full)
      }
      r.shadowMap.enabled = !!set.optics?.shadows && this.settings.quality !== 'low'
      r.shadowMap.autoUpdate = false
      r.shadowMap.type = T.PCFSoftShadowMap
      r.compile(set.scene, this.camera)
    } finally {
      r.setRenderTarget(current)
    }
    if (!(await programsReady(r))) return
    if (this.sceneSet === set && !r.getContext().isContextLost()) this.frame()
  }
  switchTo(set: SetPiece) {
    if (this.sceneSet === set) return
    this.leave()
    set.scene.environment = this.studio
    this.sceneSet = set
    set.scene.add(this.mole.root)
    this.mole.root.visible = true
    this.mole.carry(false)
    this.mole.root.position.set(0, 0, 0)
    this.mole.root.scale.setScalar(1)
    this.mole.root.rotation.set(0, 0, 0)
    this.camera.up.set(0, 1, 0)
    this.camera.rotation.set(0, 0, 0)
    this.resize()
  }
  leave() {
    this.traveller?.root.removeFromParent()
    this.sceneSet?.dispose()
    this.sceneSet = undefined
    this.renderer.toneMappingExposure = 1.15
    this.renderer.shadowMap.enabled = false
    this.renderer.shadowMap.autoUpdate = true
    this.frames = []
    this.renderer.renderLists.dispose()
  }
  frame(camera = this.camera, stops = 0, set = this.sceneSet) {
    if (!set) return
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const { renderer: r } = this
    const lens = set.optics
    this.traveller?.setQuality(this.low)
    if (lens) {
      r.toneMappingExposure = lens.exposure * 2 ** stops
      r.shadowMap.enabled = lens.shadows && this.settings.quality !== 'low'
      r.shadowMap.autoUpdate = false
      r.shadowMap.type = T.PCFSoftShadowMap
    }
    set.reflective?.(r, camera)
    const float = r.extensions.has('EXT_color_buffer_float')
    if (lens && float && this.settings.quality !== 'low') {
      this.lens ??= new Lens(r)
      this.lens.render(
        r,
        set.scene,
        camera,
        lens.focus,
        lens.blur,
        this.settings.gentle ? 0 : (set.motion ?? 0),
        this.low || this.mobile,
        !this.low && (!!this.traveller?.root.parent || 'actor' in set),
        lens.occlusion
      )
    } else if (this.low || !float) this.renderer.render(set.scene, camera)
    else this.grade.render(this.renderer, set.scene, camera, this.settings.gentle ? 0 : (set.motion ?? 0))
  }
  destroy() {
    this.leave()
    this.disposed = true
    this.cancelPlayer?.()
    this.traveller?.dispose()
    this.releaseTown()
    this.heroKit.dispose()
    this.probe.dispose()
    Object.values(this.sources).forEach((t) => t.dispose())
    this.grade.dispose()
    this.lens?.dispose()
    this.renderer.dispose()
  }
}
export class Diorama implements SetPiece {
  scene = new T.Scene()
  k = new Kit()
  constructor(public stage: Stage) {
    this.scene.background = new T.Color('#194253')
    this.scene.environmentIntensity = 0.42
    const key = new T.DirectionalLight(0xffdbb3, 3.75)
    key.position.set(2, 4, -3)
    this.scene.add(key)
    const rim = new T.DirectionalLight(0xffd687, 3.2)
    rim.position.set(-3, 3, 2)
    this.scene.add(rim)
    this.scene.add(new T.HemisphereLight('#c3e9ff', '#916951', 1.2))
    this.k.shadow(this.scene, 2, 2)
    this.k.plane(this.scene, 0x193748, 40, 40).rotation.x = -pi / 2
  }
  update(time: number, yaw: number) {
    const { mole, camera } = this.stage
    mole.idle(time)
    mole.root.rotation.y = yaw
    camera.fov = 37
    camera.position.set(0, 1.04, -2.89)
    camera.lookAt(v(0, 0.75, 0))
  }
  dispose() {
    this.k.dispose()
  }
}
