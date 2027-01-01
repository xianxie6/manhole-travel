import { Layout, Walker } from '../../game/street'
import type { City } from '../../game/network'
import type { Stage } from '../stage'
import { Surface } from '../surface'
import { Landing } from './landing'

// Own the next two scenes only during the film route. A detour, a new repair,
// or leaving the game cancels the work. Rendering never waits on this queue.
export class Arrival {
  private stop?: Landing
  private street?: Surface
  private cancel?: () => void
  private tasks: Generator<void>
  constructor(
    private stage: Stage,
    readonly count: number,
    readonly city: City
  ) {
    this.tasks = this.prepare()
    const id = setTimeout(this.queue, 1250)
    this.cancel = () => clearTimeout(id)
  }
  private *prepare() {
    const stage = this.stage
    this.stop = yield* Landing.prepare(stage, 'A', this.city)
    yield
    stage.compileAhead(this.stop)
    yield
    // Finish building the rooms and the strand buffers in the background
    // rather than forcing the synchronous path during a race.
    while (!stage.quay(this.city).ready || !stage.preparedActors) yield
    void stage.cast
    yield
    const visitor = new Walker(new Layout(this.city), 'A')
    this.street = new Surface(stage, visitor, this.count)
    yield
    stage.compileAhead(this.street)
  }
  private queue = () => {
    const slice = () => {
      this.cancel = undefined
      if (this.stage.renderer.getContext().isContextLost()) return
      try {
        if (!this.tasks.next().done) this.queue()
      } catch {
        // Failed speculative work is optional. Retry normally at the stop.
        this.dispose()
      }
    }
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(slice, { timeout: 280 })
      this.cancel = () => cancelIdleCallback(id)
    } else {
      const id = setTimeout(slice, 108)
      this.cancel = () => clearTimeout(id)
    }
  }
  arrive() {
    this.cancel?.()
    this.cancel = undefined
    this.tasks.return(undefined)
    const stop = this.stop
    this.stop = undefined
    return stop
  }
  takeStreet(count: number) {
    const street = this.street
    if (count !== this.count) return
    this.street = undefined
    return street
  }
  dispose() {
    this.arrive()?.dispose()
    this.street?.dispose()
    this.street = undefined
  }
}
