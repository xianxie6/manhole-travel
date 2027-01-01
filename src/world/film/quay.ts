import * as T from 'three'
import { v, Kit } from '../kit'
import { Strollers } from './passers'
import type { Stage } from '../stage'
import type { Layout } from '../../game/street'
import { Carpentry } from './carpentry'
import { lights, shopfront } from './shops'
import { panorama } from './horizon'
import { market } from './market'
import { teahouse } from './teahouse'
import { gardens } from './vegetation'
import { causeway } from './tower'
import { shore } from './shore'
import { canal } from './canal'

export class Quay {
  readonly group = new T.Group()
  readonly c: Carpentry
  readonly ferry = v()
  private k = new Kit()
  private leaves!: ReturnType<typeof gardens>
  private stalls!: ReturnType<typeof market>
  private blocks: T.Group[] = []
  private sparks: { obj: T.Sprite; at: T.Vector3 }[] = []
  private river!: (pos: T.Vector3, t: number) => void
  shutters!: ReturnType<typeof teahouse>
  walkers!: Strollers
  private build: Generator<void>
  private cancel?: () => void
  ready = false
  readonly city
  constructor(stage: Stage, l: Layout) {
    this.city = l.city
    this.c = new Carpentry(this.k, l, stage.sources)
    this.build = this.populate(l)
  }
  private *populate(l: Layout) {
    const { c, k, group: root } = this
    const lake = l.city.name === '杭州'
    const panes = lights(k, lake)
    yield
    for (const a of l.shops) {
      const p = shopfront(c, root, a, panes, l.markets.includes(a))
      c.pack(p)
      k.batch(p, false)
      this.blocks.push(p)
      yield
    }
    // Keep the skyline, bridge and boat builders resumable. Draining the same
    // iterators on an early peek gives the identical scene and object order.
    yield* lake ? causeway(c, root) : panorama(c, root)
    this.river = yield* lake ? shore(c, root, this.ferry) : canal(c, root, this.ferry)
    yield
    this.leaves = gardens(c, root, l)
    yield
    this.stalls = market(c, root, l)
    yield
    this.shutters = lake ? () => {} : teahouse(c, root)
    yield
    this.walkers = new Strollers(c, root, lake)
    root.updateMatrixWorld(true)
    root.traverse((obj) => {
      if (obj instanceof T.Sprite) this.sparks.push({ obj, at: obj.getWorldPosition(v()) })
    })
    this.ready = true
  }
  // One shop or piece of scenery per slice. Nobody sees an incomplete street:
  // opening the cover immediately drains any work still pending.
  warm() {
    if (this.cancel || this.ready) return
    const slice = () => {
      this.cancel = undefined
      if (!this.build.next().done) this.warm()
    }
    if (typeof requestIdleCallback === 'function') {
      const token = requestIdleCallback(slice, { timeout: 175 })
      this.cancel = () => cancelIdleCallback(token)
    } else {
      const token = window.setTimeout(slice, 77)
      this.cancel = () => clearTimeout(token)
    }
  }
  attach(scene: T.Scene) {
    this.cancel?.()
    this.cancel = undefined
    if (!this.ready)
      for (const _ of this.build) {
        /* complete remaining pieces */
      }
    scene.add(this.group)
    return this
  }
  dispose() {
    this.cancel?.()
    this.build.return(undefined)
    this.group.removeFromParent()
    this.k.dispose()
  }
  update(pos: T.Vector3, t = 0) {
    this.c.player.copy(pos)
    this.river(pos, t)
    this.leaves(pos, t)
    this.stalls(pos, t)
    for (const p of this.blocks) p.visible = p.position.distanceToSquared(pos) < 57 ** 2
    for (const { obj, at } of this.sparks) obj.visible = at.distanceToSquared(pos) < 27 ** 2
  }
}
