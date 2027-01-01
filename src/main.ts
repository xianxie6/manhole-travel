import './ui/base.css'
import './ui/atlas.css'
import './ui/play.css'
import './ui/exchange.css'
import './ui/viewfinder.css'
import './ui/post.css'
import * as post from './ui/post'
import { Keepsake } from './ui/keepsake'
import { atLake, inBag, bellCount, retell, ring, shotLength, step, type Shot } from './game/letter'
import { $, art, btn, verticalArt } from './ui/controls'
import { nextTour } from './game/tours'
import { toursMenu, catalogue, results, choiceSet, plot } from './ui/atlas'
import { atlas, departure } from './atlas/menu'
import { Navigator } from './atlas/navigator'
import './atlas/orbit.css'
import './atlas/opening.css'
import * as ui from './ui/play'
import { workbench, refreshBench } from './ui/repairs'
import { byId, byName, exits, start, TRIO, type City, type Node, type Well, type Fault } from './game/network'
import { Journal, award, unlocked, fixed, type Settings } from './game/save'
import { Travel, closestWell, closestFault, adjacent, clamp, INSCRIPTIONS } from './game/travel'
import { Repair } from './game/repair'
import { finishTool, guideTool, repairKey, useTool } from './game/tools'
import { Walker, Layout, type StreetGoal } from './game/street'
import { Controls } from './game/input'
import { Soundscape } from './game/audio'
import { acoustics } from './game/acoustics'
import { circuitDuration } from './game/boat'
import type { Stage, Surface, Tunnel, Landing, Exchange, Arrival, Viewfinder, RepairBay } from './world/client'

type Engine = typeof import('./world/client')
type Reaction = import('./world/maintenance/inspection').Reaction
type Layer = NonNullable<ui.Overlay>
const element = (selector: string) => $(selector)
const screen = element('#screen'),
  hud = element('#hud'),
  panel = element('#dialog'),
  pad = element('#steering'),
  bg = element('#backdrop'),
  iris = element('#iris')
const nonMenu = ['dock', 'fault', 'reward']
const pushSeconds = 0.42
function accessibleStorage() {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}
const archive = new Journal(accessibleStorage(), matchMedia('(prefers-reduced-motion: reduce)').matches)
const audio = new Soundscape(archive.data.settings)
const keepsake = new Keepsake(accessibleStorage())
const inactive = () => document.visibilityState === 'hidden'
let toastVersion = 0
function toast(text: string, ms = 2500) {
  const el = $('#toast'),
    rev = ++toastVersion
  el.textContent = text
  el.classList.toggle('on', !!text)
  if (text)
    setTimeout(() => {
      if (rev === toastVersion) el.classList.remove('on')
    }, ms)
}
const failedArt = new Set<string>()
function warm(image: string) {
  if (!image) return
  const img = new Image()
  img.onerror = () => failedArt.add(image)
  img.onload = () => failedArt.delete(image)
  img.src = art((matchMedia('(max-aspect-ratio:4/5)').matches && verticalArt[image]) || image)
}
class Game {
  private navigation = new Navigator(
    archive,
    (action) => this.act(action),
    () => this.warmHall()
  )
  city = start
  active: ui.Mode = 'home'
  stack: Layer[] = ['atlas']
  selected = start
  candidates = choiceSet(start)
  target = start
  region = -1
  query = ''
  savedScroll = [0, 0]
  node: Node = 'A'
  arrived = false
  route?: Travel
  job?: Repair
  private bench?: RepairBay
  result?: ReturnType<typeof award> & { reaction: Reaction }
  engine?: Engine
  stage?: Stage
  passage?: Tunnel
  landing?: Landing | Exchange
  private rollingIn = false
  private hallSkip = false
  private flying = false
  upcoming?: Arrival
  viewfinder?: Viewfinder
  surface?: Surface
  walker?: Walker
  controls: Controls
  modeAge = 0
  queued?: () => void
  tickTime = performance.now()
  lastNav = 0
  doneAt = 0
  contextLost = false
  loadTask?: Promise<void>
  retry?: () => void
  transition = false
  storageWarned = false
  get book() {
    return archive.book(this.city)
  }
  get prefs() {
    return archive.data.settings
  }
  get way() {
    // The courier's signed departure takes priority at Suzhou A. A pin stays
    // in the journal, but cannot override only one of the signs or controls.
    if (this.canDepart && this.city === byName.苏州 && this.letter.chapter === 'sealed') return undefined
    return archive.waypointAt(this.city)
  }
  get layer() {
    return this.stack.at(-1) ?? null
  }
  get well(): Well {
    return typeof this.node === 'string' ? this.node : closestWell(this.node)
  }
  get canDepart() {
    return this.active === 'dock' && this.well === 'A'
  }
  get inGame() {
    return this.active !== 'home'
  }
  get closeUp() {
    return this.city === byName.苏州 || this.city === byName.杭州
  }
  get letter() {
    return archive.data.letter
  }
  get lakeQuest() {
    return this.city === byName.杭州 && atLake(this.letter)
  }
  get canFrame() {
    return (
      this.inGame &&
      !this.contextLost &&
      this.active !== 'repair' &&
      !!this.stage?.sceneSet?.optics &&
      !bg.childElementCount
    )
  }
  get hasPhoto() {
    return !!this.city.art && this.node === 'A' && !failedArt.has(this.city.art)
  }
  constructor() {
    this.controls = new Controls(
      () => (this.layer || this.transition || this.walker?.shot ? false : this.active),
      (code) => this.key(code),
      (dx, dy) => this.look(dx, dy),
      (x, y, init) => this.patch(x, y, init),
      () => this.job?.release(),
      () => audio.unlock()
    )
    document.body.classList.toggle('gentle', this.prefs.gentle)
    // A long press on the accelerator can outlive its DOM node on arrival.
    // Don't let the browser's synthesized click activate the city underneath.
    let touched: Element | null | undefined
    document.addEventListener(
      'pointerdown',
      (evt) => {
        if (this.flying && evt.isPrimary && evt.button === 0) {
          this.hallSkip = true
          this.navigation.skip()
          evt.preventDefault()
          return
        }
        if (evt.isPrimary)
          touched = evt.pointerType === 'touch' ? (evt.target as Element).closest('[data-act]') : undefined
      },
      true
    )
    document.addEventListener('click', (evt) => {
      const started = touched
      touched = undefined
      const b = (evt.target as HTMLElement).closest<HTMLElement>('[data-act]')
      if (!b || b.matches(':disabled') || (evt.detail > 0 && started !== undefined && started !== b)) return
      const action = b.dataset.act!
      if (b instanceof HTMLButtonElement) b.blur()
      this.act(action)
    })
    document.addEventListener('keydown', (e) => {
      if (
        (e.code === 'Space' || e.code === 'Enter') &&
        document.activeElement?.matches('[role=button][data-act]')
      ) {
        e.preventDefault()
        this.act((document.activeElement as HTMLElement).dataset.act!)
      }
    })
    document.addEventListener('input', (e) => {
      const el = e.target as HTMLInputElement
      if (el.id === 'query') {
        this.query = el.value
        this.findCity()
      }
      if (el.id === 'quality') {
        this.prefs.quality = el.value as Settings['quality']
        archive.commit()
        this.stage?.resize()
        this.drawFrame(0)
      }
    })
    document.addEventListener('change', (e) => {
      const input = e.target
      if (input instanceof HTMLInputElement && input.id === 'import-file') {
        const file = input.files?.[0]
        if (file) void this.importRecord(file)
        input.value = ''
      }
    })
    document.addEventListener('fullscreenchange', () => this.renderPanel())
    window.addEventListener('resize', () => {
      this.stage?.resize()
      this.drawFrame(0)
      this.viewfinder?.draw()
    })
    window.addEventListener(
      'wheel',
      (e) => {
        if (!this.layer && this.active === 'peek' && this.closeUp && !e.ctrlKey) {
          this.surface?.wharf?.magnify(e.deltaY)
          e.preventDefault()
        }
      },
      { passive: false }
    )
    window.addEventListener('blur', () => this.blur())
    document.addEventListener('visibilitychange', () => {
      if (inactive()) this.blur()
      this.tickTime = performance.now()
    })
    window.addEventListener('pagehide', () => audio.setPaused(true))
    window.addEventListener('pageshow', () => {
      if (!this.inGame) audio.setPaused(false)
    })
    window.addEventListener('focus', () => {
      if (!this.inGame) audio.setPaused(false)
    })
    document.addEventListener(
      'error',
      (e) => {
        const el = e.target
        if (el instanceof HTMLImageElement && el.closest('#backdrop')) {
          if (this.active === 'peek') {
            const portrait = el.closest('picture')?.querySelector('source')
            if (portrait) {
              portrait.remove()
              return
            }
            failedArt.add(this.city.art)
            this.setMode('look')
            toast('照片加载失败，仍可拖动环视。')
          } else if (this.active === 'dock') bg.classList.add('fallback')
        }
      },
      true
    )
    $('#scene').addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      this.contextLost = true
      this.blur()
      toast('渲染暂时中断，恢复后可继续旅行。', 5000)
    })
    $('#scene').addEventListener('webglcontextrestored', () => {
      requestAnimationFrame(() => {
        this.stage?.relight()
        this.contextLost = false
        this.drawFrame(0)
        this.viewfinder?.draw()
        toast('画面已恢复，进度已保留。')
      })
    })
    // A bookmark for the character opens the same viewfinder without
    // travelling to a city or changing the player's checkpoint.
    const showTraveller = () => {
      if (location.hash !== '#portrait' || this.inGame || this.layer !== 'atlas' || this.transition)
        return false
      void this.prepared(() => this.open('framing'), '正在整理送信员的装备…')
      return true
    }
    window.addEventListener('hashchange', () => {
      if (!this.inGame && this.layer === 'framing' && location.hash !== '#portrait') this.back()
      else showTraveller()
    })
    if (!showTraveller()) this.renderPanel()
    $('#boot').remove()
    window.setTimeout(() => audio.prepare(), 0)
    this.storage()
    warm(start.shaft)
    requestAnimationFrame(this.frame)
  }
  private storage() {
    if (archive.volatile && !this.storageWarned) {
      this.storageWarned = true
      toast('这次旅行只能在当前页面保留。', 5400)
    }
  }
  private blur() {
    this.controls.clear(true)
    if (this.inGame && !this.layer) this.open('pause')
    else if (this.inGame && !this.stack.includes('pause')) this.stack.unshift('pause')
    audio.setPaused(true)
  }
  private safe(w: Well, ground = false, via?: City) {
    archive.safe(this.city, w, ground, via)
    this.storage()
  }
  private async loadWorld() {
    if (this.loadTask) return this.loadTask
    this.loadTask = (async () => {
      this.engine ??= await import('./world/client')
      this.stage ??= new this.engine.Stage($<HTMLCanvasElement>('#scene'), this.prefs)
      await this.stage.load()
    })()
    try {
      await this.loadTask
    } catch (err) {
      this.loadTask = undefined
      throw err
    }
  }
  private warmHall() {
    if (this.inGame || this.prefs.gentle || this.contextLost || this.stage?.sceneSet) return
    void this.loadWorld()
      .then(() => {
        const stage = this.stage
        if (
          !stage ||
          !this.engine ||
          this.inGame ||
          (this.transition && !this.flying) ||
          this.contextLost ||
          stage.sceneSet ||
          this.layer !== 'atlas'
        )
          return
        const set = new this.engine.Exchange(stage, this.way)
        stage.switchTo(set)
        set.begin(false, this.way)
        return stage.prime(set)
      })
      .catch(() => {
        // Speculative only. The regular entrance retries when the player chooses it.
      })
  }
  private async prepared(fn: () => void, departure?: string) {
    if (this.transition) return
    this.transition = true
    const showHint = () => {
      const lid = document.createElement('div')
      lid.className = 'shine-lid'
      iris.replaceChildren(lid, departure ?? '正在打开井口…')
      iris.className = departure ? 'loading departing' : 'loading'
    }
    const hint = departure ? undefined : setTimeout(showHint, 225)
    if (departure) showHint()
    try {
      await this.loadWorld()
      fn()
      this.tickTime = performance.now()
    } catch (e) {
      console.error(e)
      this.retry = () => void this.prepared(fn, departure)
      if (this.layer !== 'error') this.open('error')
    } finally {
      clearTimeout(hint)
      iris.className = ''
      iris.replaceChildren()
      this.transition = false
      if (inactive() && this.inGame) this.blur()
    }
  }
  private open(layer: Layer) {
    if (this.layer !== layer) this.stack.push(layer)
    this.controls.clear()
    toast('')
    this.renderPanel()
  }
  private back() {
    if (!this.layer) return
    if (this.stack.length === 1 && !this.inGame) return
    if (this.layer === 'album' && this.inGame) {
      this.home()
      return
    }
    if (this.layer === 'note') {
      this.readNote()
      return
    }
    if (this.layer === 'framing' && !this.inGame && location.hash === '#portrait') {
      const path = new URL(location.href)
      path.hash = ''
      try {
        history.replaceState(history.state, '', path.href)
      } catch {
        /* Some local file viewers disallow history changes. */
      }
    }
    this.stack.pop()
    this.renderPanel()
  }
  private leaveMenus() {
    this.stack = []
    this.renderPanel()
  }
  private renderPanel() {
    const layer = this.layer
    if (layer !== 'atlas' && layer !== 'pick') {
      this.navigation.hide()
      this.navigation.release()
    }
    const menuOpen = !!layer && this.inGame
    if (menuOpen) document.body.classList.remove('scenic')
    audio.setPaused(menuOpen && layer !== 'album' && layer !== 'note')
    panel.dataset.panel = layer ?? ''
    panel.inert = !layer
    screen.inert = !!layer
    hud.inert = !!layer
    pad.inert = !!layer
    document.body.classList.toggle('overlay', menuOpen)
    this.tickTime = performance.now()
    document.body.classList.toggle('photographing', layer === 'framing')
    if (layer === 'framing') {
      if (!this.viewfinder) {
        const route = this.route
        const caption =
          route?.kind === 'link'
            ? route.origin.name + ' → ' + route.destination.name
            : this.city.name +
              ' · ' +
              (this.passage ? '管道巡行' : this.active === 'walk' ? '沿河漫游' : this.city.lids[this.well])
        this.viewfinder = new this.engine!.Viewfinder(
          panel,
          this.stage!,
          this.active,
          caption,
          this.walker,
          toast
        )
      }
      return
    }
    this.viewfinder?.dispose()
    this.viewfinder = undefined
    if (!layer) {
      panel.replaceChildren()
      return
    }
    const travel = this.inGame ? this.city : undefined
    if (layer === 'atlas') {
      panel.innerHTML = atlas(
        archive,
        travel,
        this.route?.kind === 'junction' ? this.route.branches : travel && exits(travel, this.way)
      )
      this.navigation.show(panel, travel)
    } else if (layer === 'tours') panel.innerHTML = toursMenu(archive)
    else if (layer === 'pick') {
      panel.innerHTML = departure(this.candidates, this.selected, archive)
      this.navigation.show(panel, undefined, this.selected)
    } else if (layer === 'plot') panel.innerHTML = plot(this.target, this.city, archive, this.canDepart)
    else if (layer === 'list') {
      panel.innerHTML = catalogue(archive, this.region, this.query, travel)
      $<HTMLInputElement>('#query').value = this.query
      $('.regions [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      $('.list-scroll').scrollTop = this.savedScroll[0]
      if (this.savedScroll[1]) $('.regions').scrollLeft = this.savedScroll[1]
      if (innerWidth > 820 && document.body.dataset.input !== 'touch')
        $<HTMLInputElement>('#query').focus({ preventScroll: true })
    } else if (layer === 'localmap')
      panel.innerHTML = ui.ringMap(
        this.city,
        this.node,
        archive,
        this.active,
        this.way,
        this.walker,
        this.route
      )
    else if (layer === 'note') panel.innerHTML = post.paper(this.letter.chapter === 'signed')
    else if (layer === 'album') {
      panel.innerHTML = post.postmark(!travel, !!keepsake.current)
      if (keepsake.current) $<HTMLImageElement>('.postcard').src = keepsake.current
    } else if (layer === 'guide') panel.innerHTML = ui.guide(!travel)
    else if (layer === 'error') {
      panel.innerHTML =
        '<section class="veil"><div class="pause-pane"><h1>街区还没准备好</h1><p>请确认网络正常，浏览器已启用 WebGL 2。已完成的维修会保留。</p><div class="continue">' +
        btn('reloadWorld', 'turn', '重试', 'primary') +
        btn('back', 'left', '返回') +
        btn('home', 'globe', '回到首页') +
        '</div></div></section>'
    } else panel.innerHTML = ui.pauseMenu(archive, !travel, this.canFrame)
  }
  private findCity() {
    $('#city-list').innerHTML = results(archive, this.region, this.query, this.inGame ? this.city : undefined)
    $('.list-scroll').scrollTop = 0
    document
      .querySelectorAll('.regions button')
      .forEach((b, i) => b.setAttribute('aria-pressed', String(!this.query && i - 1 === this.region)))
  }
  private setMode(next: ui.Mode, keepLook = false) {
    if (this.bench) {
      this.bench.dispose()
      this.bench = undefined
    }
    if (!keepLook) this.controls.clear()
    document.body.classList.remove('scenic')
    this.active = next
    this.modeAge = 0
    this.lastNav = performance.now()
    this.render()
  }
  private render() {
    const c = this.city,
      b = this.book,
      mode = this.active,
      well = this.well
    document.body.dataset.mode = mode
    document.body.toggleAttribute('data-inspecting', mode === 'repair' && this.enteringBay)
    const hub = mode === 'dock' && this.landing && 'align' in this.landing ? this.landing : undefined
    document.body.toggleAttribute('data-exchange', !!hub)
    document.body.toggleAttribute('data-shaft-pending', mode === 'dock' && !this.landing)
    document.body.toggleAttribute('data-arriving', !!hub?.entering)
    const still = mode === 'dock' && !this.landing ? c.shaft : mode === 'peek' && !this.closeUp ? c.art : ''
    bg.className = ''
    bg.innerHTML = still ? ui.photo(still, c) : ''
    hud.innerHTML = ''
    screen.innerHTML = ''
    pad.innerHTML = ''
    if (mode === 'home') return
    const w = this.walker
    document.body.dataset.letter = this.letter.chapter
    if (w?.shot) {
      screen.innerHTML = post.sceneCaption(w.shot)
      return
    }
    hud.innerHTML = ui.header(c, b, mode, this.route, hub?.city.lids.A)
    const m = this.letter
    if (mode === 'peek' && w?.invited && m.chapter === 'waiting') {
      screen.innerHTML = post.offer()
      return
    }
    switch (mode) {
      case 'dock':
        if (hub) {
          screen.innerHTML = ui.exchange(c, b, this.way, this.arrived)
          hub.destinations(this.way)
          hub.align(screen.querySelectorAll('.hall-sign'))
          break
        }
        const shaft = this.landing && 'directions' in this.landing ? this.landing : undefined
        shaft?.directions(exits(c, this.way))
        screen.innerHTML = ui.dock(
          c,
          well,
          b,
          this.arrived,
          this.way,
          m.chapter === 'sealed' && c === byName.苏州 && well === 'A',
          !!shaft
        )
        if (this.lakeQuest)
          $('.dock-copy p').textContent = unlocked(b)
            ? m.chapter === 'reply'
              ? '小白还在等你。掀盖上街，去敲响剩下的铜铃。'
              : '小白在湖边等你。掀盖上街，跟着箭头走。'
            : '小白就在湖堤井边。修好杭州任意两处管道，就能上街送信。'
        if (m.chapter === 'sealed' && c === byName.苏州 && well === 'A') {
          $('.dock-copy p').textContent = '橘子的信在背包里，带它去杭州吧。'
        }
        break
      case 'ride':
        screen.innerHTML = ui.rideHUD(this.route!, b)
        if (this.route!.silkRoute && this.route!.carrying)
          $('.location').insertAdjacentHTML('beforeend', '<span class="post-route">小白收</span>')
        pad.innerHTML = ui.drivingControls()
        ui.driving(this.route!)
        break
      case 'junction':
        screen.innerHTML = ui.branch(this.route!)
        break
      case 'fault':
        screen.innerHTML = ui.faultPanel(c, this.node as Fault, b)
        break
      case 'repair':
        screen.innerHTML = workbench(this.job!)
        refreshBench(this.job!)
        break
      case 'reward':
        screen.innerHTML = ui.receipt(c, this.node as Fault, b, this.result!, this.lakeQuest)
        break
      case 'rise':
      case 'peek':
      case 'look':
        screen.innerHTML = ui.peeking(
          c,
          well,
          b,
          mode === 'peek',
          this.hasPhoto || this.closeUp,
          mode !== 'rise',
          this.closeUp
        )
        if (mode === 'peek' && c === byName.苏州 && well === 'A' && m.chapter === 'waiting')
          screen.insertAdjacentHTML('beforeend', btn('ask', 'envelope', '橘子有封信', 'outline post-ask'))
        if (mode === 'peek' && this.lakeQuest && well === 'A') {
          $('.peek-copy p').textContent = '杭州 · 小白'
          $('.peek-copy strong').textContent = unlocked(b)
            ? m.chapter === 'reply'
              ? '“我们去敲铃吧，橘子还在等呢。”'
              : '“橘子来信了？跟我到柳树下吧。”'
            : '“下面还在漏水。修好' + (2 - fixed(b)) + '处，就能上来啦。”'
        }
        break
      case 'walk':
        screen.innerHTML = ui.walking()
        if (w && this.lakeQuest) hud.insertAdjacentHTML('beforeend', post.guide(w))
        pad.innerHTML = ui.walkingControls()
        ui.nearby(this.walker!)
        break
    }
  }

  private async dive(city: City) {
    if (this.prefs.gentle || !iris.animate) {
      this.dock(city)
      return
    }
    this.transition = true
    this.flying = city === start
    this.hallSkip = false
    if (!this.flying) audio.cue('drop')
    const ready = this.loadWorld().catch(() => {
      /* dock retries in case of missing art */
    })
    const film = await this.navigation.dive(city, (beat) => audio.approach(beat))
    this.flying = false
    if (film) {
      try {
        // The shaft itself occludes the scene join. No second closing iris.
        await ready
        this.rollingIn = !this.hallSkip
        this.dock(city)
      } finally {
        this.rollingIn = false
        this.transition = false
        this.tickTime = performance.now()
        if (inactive()) this.blur()
      }
      return
    }
    const disc = document.createElement('div')
    iris.replaceChildren(disc)
    iris.className = 'dive'
    audio.cue('down')
    const wide = { width: '154vmax', height: '154vmax' }
    const shut = { width: '0vmax', height: '0vmax' }
    const close = disc.animate([wide, shut], {
      duration: 310,
      easing: 'cubic-bezier(.65,.05,.9,.48)',
      fill: 'forwards'
    })
    try {
      await close.finished
      // Keep the aperture closed until the selected shaft has replaced the
      // speculative Shanghai hall. The ordinary RAF is paused during a dive.
      await ready
      this.dock(city)
      await disc.animate([shut, wide], {
        duration: 352,
        easing: 'cubic-bezier(.14,.65,.36,1)',
        fill: 'forwards'
      }).finished
    } finally {
      this.transition = false
      iris.className = ''
      iris.replaceChildren()
      this.tickTime = performance.now()
    }
  }
  private showLanding(well: Well) {
    if (!this.engine || !this.stage?.ready || this.landing || this.contextLost) return
    if (this.city === start && well === 'A') {
      const hall =
        this.stage.sceneSet instanceof this.engine.Exchange
          ? this.stage.sceneSet
          : new this.engine.Exchange(this.stage, this.way, this.city)
      this.stage.switchTo(hall)
      this.stage.mole.carry(inBag(this.letter))
      hall.begin(this.rollingIn, this.way)
      this.landing = hall
      return
    }
    const landing = this.upcoming?.arrive() ?? this.engine.Landing.create(this.stage, well, this.city)
    this.stage.switchTo(landing)
    this.stage.mole.carry(inBag(this.letter))
    this.landing = landing
  }
  private cancelArrival() {
    this.upcoming?.dispose()
    this.upcoming = undefined
  }
  private dock(c: City, well: Well = 'A', welcome = false, through = false) {
    const via = this.route?.kind === 'link' && this.route.destination === c ? this.city : undefined
    if (this.upcoming?.city !== c || well !== 'A' || through) this.cancelArrival()
    const preheated =
      this.engine &&
      this.stage?.sceneSet instanceof this.engine.Exchange &&
      c === start &&
      well === 'A' &&
      !through
    if (!preheated) this.stage?.leave()
    this.landing = undefined
    this.route = undefined
    this.passage = undefined
    this.surface = undefined
    this.walker = undefined
    this.job = undefined
    this.queued = undefined
    this.arrived = welcome
    this.city = c
    this.node = well
    this.safe(well, false, via)
    const live = !through
    if (live) {
      if (this.closeUp) this.stage?.warmTown(c)
      this.showLanding(well)
    }
    if (!this.closeUp) {
      this.stage?.releaseTown()
      warm(c.art)
    }
    this.setMode('dock')
    // Leaving a menu (including resume and reduced motion) exposes #scene.
    // Switching Three scenes alone leaves the previous frame in the canvas.
    // In-game arrivals are already drawn at the end of this same frame.
    if (this.layer && this.landing) this.drawFrame(0)
    this.leaveMenus()
    if (welcome) audio.cue('arrive')
    if (!this.engine || (live && !this.landing))
      void this.loadWorld()
        .then(() => {
          if (!live || this.active !== 'dock' || this.city !== c || this.well !== well || this.landing) return
          if (this.closeUp) this.stage?.warmTown(c)
          this.showLanding(well)
          if (this.landing) {
            this.render()
            this.drawFrame(0)
            bg.replaceChildren()
            bg.className = ''
            this.tickTime = performance.now()
          }
        })
        .catch(() => {
          /* A pending trip can retry on demand. */
        })
  }
  private home() {
    this.navigation.resetHub()
    this.cancelArrival()
    this.stage?.leave()
    this.stage?.releaseTown()
    this.landing = undefined
    this.route = undefined
    this.surface = undefined
    this.passage = undefined
    this.walker = undefined
    this.job = undefined
    this.queued = undefined
    this.setMode('home')
    this.stack = ['atlas']
    this.renderPanel()
    toast('')
  }
  private mount(t: Travel) {
    const departure = !this.inGame
      ? t.kind === 'junction'
        ? t.from.name + ' · 进入岔口'
        : t.from.name + '　→　' + t.to.name
      : undefined
    if (departure) audio.cue('down')
    void this.prepared(() => {
      // A direct tour starts in motion. Keep the map underneath the loading
      // veil until the stage is ready instead of briefly opening a dock.
      if (departure) {
        this.city = t.from
        this.node = 'A'
        this.arrived = false
        this.safe('A')
      }
      this.cancelArrival()
      t.carrying = inBag(this.letter)
      const passage = new this.engine!.Tunnel(this.stage!, t, this.book, archive.book(t.to))
      this.stage!.switchTo(passage)
      this.passage = passage
      this.landing = undefined
      this.surface = undefined
      this.walker = undefined
      this.job = undefined
      t.marks = archive.data.marks
      this.route = t
      if (t.to === byName.苏州 || t.to === byName.杭州) {
        this.stage!.warmTown(t.to)
        if (t.silkRoute || (t.kind === 'link' && t.from === byName.上海 && t.to === byName.苏州))
          this.upcoming = new this.engine!.Arrival(this.stage!, fixed(archive.book(t.to)), t.to)
      } else {
        warm(t.to.shaft)
        warm(t.to.art)
      }
      this.setMode('ride')
      this.leaveMenus()
      this.drawFrame(0)
    }, departure)
  }
  private navigate(n: Node, guided = true) {
    if (n === this.node) {
      this.leaveMenus()
      if (typeof n === 'number') this.repair()
      else this.rise()
      return
    }
    this.mount(Travel.local(this.city, this.node, n, guided))
  }
  private next() {
    if (fixed(this.book) === 3) {
      this.open('localmap')
      return
    }
    this.navigate(closestFault(this.node, this.book))
  }
  private travelTo(c: City) {
    if (c === this.city || this.well !== 'A') return
    this.mount(Travel.link(this.city, c))
  }
  private departSide(i: number) {
    if (this.route?.kind === 'junction') this.travelTo(this.route.branches[i < 0 ? 0 : 1])
  }
  private reached() {
    const t = this.route!
    if (t.kind === 'link') {
      if (t.from === byName.苏州 && t.destination === byName.杭州 && t.carrying) step(this.letter, 'landed')
      this.dock(t.destination, 'A', t.destination !== this.city)
      return
    }
    if (t.kind === 'junction') {
      if (t.heading < 0) this.dock(this.city)
      else if (t.selection !== 0) this.departSide(t.selection)
      else this.setMode('junction')
      return
    }
    const n = (this.node = t.target)
    if (typeof n === 'string') {
      this.dock(this.city, n)
      return
    }
    if (t.passThrough) {
      const following = Travel.local(this.city, n, t.nextNode)
      following.speed = t.speed
      following.offset = t.offset * t.heading
      this.mount(following)
      return
    }
    this.safe(closestWell(n))
    if (t.service === 'fix') this.repair()
    else this.setMode('fault')
    audio.cue('select')
  }
  private get enteringBay() {
    const m = this.job
    return !!(
      m &&
      this.passage &&
      !this.prefs.gentle &&
      this.modeAge < pushSeconds &&
      !m.done &&
      !m.misses &&
      !m.attempts &&
      !m.turns &&
      !m.degrees
    )
  }
  private repair() {
    if (typeof this.node !== 'number') return
    this.job = new Repair(this.node, this.city.i, this.city.name === '巴黎' && this.node === 0)
    this.doneAt = 0
    this.setMode('repair')
    if (!this.prefs.gentle) audio.cue('access')
  }
  private patch(x: number, y: number, start: boolean) {
    if (!this.job || this.active !== 'repair' || this.layer) return
    guideTool(this.job, x, y, start, audio)
    this.checkJob()
  }
  private checkJob() {
    const task = this.job
    if (!task || this.active !== 'repair') return
    refreshBench(task)
    if (!task.done || this.doneAt > 0) return
    const earned = award(this.book, task.kind, task.precise)
    this.result = {
      ...earned,
      reaction: earned.opened ? 'open' : !earned.first || fixed(this.book) === 3 ? 'nod' : 'wave'
    }
    archive.commit()
    this.storage()
    this.passage?.markRepaired(task.kind)
    finishTool(task, audio)
    this.doneAt = this.modeAge + (this.prefs.gentle ? 0.68 : 1.14)
    audio.cue(this.result.opened ? 'unlock' : 'repair')
  }
  private rise(resume = false, invited = false) {
    const w = this.well
    if (failedArt.has(this.city.art)) warm(this.city.art)
    void this.prepared(() => {
      const count = fixed(this.book)
      const early = this.upcoming?.takeStreet(count)
      this.cancelArrival()
      const walker = early?.walker ?? new Walker(new Layout(this.city), w)
      walker.letter = this.letter
      walker.invited = invited
      walker.pitch = resume ? 0.11 : -0.06
      const reprise = resume && this.city === byName.杭州 && this.letter.chapter === 'echo'
      if (this.lakeQuest || reprise) {
        walker.find = walker.mailGoal ?? null
        if (resume) walker.resumeLetter()
      }
      const view = early ?? new this.engine!.Surface(this.stage!, walker, count)
      this.stage!.switchTo(view)
      this.walker = walker
      this.landing = undefined
      this.surface = view
      this.passage = undefined
      this.route = undefined
      this.leaveMenus()
      if (!resume) audio.cue('cover')
      this.setMode(resume ? 'walk' : 'rise')
      if (resume) this.safe(w, true)
      if (reprise) this.startShot('send')
      if (resume && this.lakeQuest && this.letter.chapter === 'reading') this.open('note')
      this.drawFrame(0)
    })
  }
  private markPeek() {
    const w = this.well
    if (!this.book.seen.includes(w)) {
      this.book.seen.push(w)
      archive.commit()
    }
    this.setMode(this.closeUp || this.hasPhoto ? 'peek' : 'look')
    if (this.walker?.invited || (this.lakeQuest && w === 'A')) audio.cue('cat')
  }
  private look(dx: number, dy: number) {
    if (this.layer || !this.walker || this.walker.shot) return
    if (this.active === 'peek' && this.closeUp) {
      this.surface?.wharf?.orbit(dx, dy)
      return
    }
    if (this.active === 'peek') this.setMode('look', true)
    if (this.active === 'look' || this.active === 'walk') {
      this.walker.look(dx, dy)
      if (this.active === 'look') this.walker.pitch = clamp(this.walker.pitch, -0.54, 0.48)
    }
  }
  private sink(next?: () => void, well = this.well) {
    if (!['look', 'peek', 'rise', 'walk'].includes(this.active)) return
    this.queued = next
    this.node = well
    if (this.active === 'walk') this.surface?.wharf?.prepareDescent()
    this.walker!.well = well
    this.walker!.pos = { ...this.walker!.layout.wells[well] }
    if (this.surface) this.surface.retractFrom = this.active === 'rise' ? Math.min(1.35, this.modeAge) : 1.35
    this.setMode('sink')
    audio.cue('down')
  }
  /** Enter through the atlas, or continue from the last irreversible story beat. */
  private chapter() {
    if (this.inGame) return
    const m = this.letter
    if (m.chapter === 'signed') {
      this.open('album')
    } else if (m.chapter === 'echo') {
      // Replay the brief call as well as its answer. A reload must still
      // expose both sides of the postcard, at the player's actual last bell.
      const last = archive.data.last
      this.dock(byName.杭州, last?.city === byName.杭州.id ? last.well : 'A', false, true)
      this.rise(true)
    } else if (m.chapter === 'sealed') {
      this.mount(Travel.link(byName.苏州, byName.杭州))
    } else if (atLake(m)) {
      const resume = m.chapter !== 'landed' && unlocked(archive.book(byName.杭州))
      this.dock(byName.杭州, 'A', !resume, resume)
      if (resume) this.rise(true)
    } else {
      this.dock(byName.苏州, 'A', false, true)
      this.rise(false, true)
    }
  }
  private startShot(shot: Shot) {
    const w = this.walker!
    if (shot === 'send') keepsake.begin()
    w.shot = shot
    w.shotTime = 0
    if (shot === 'send') w.accompany(0)
    w.speed = 0
    this.controls.clear(true)
    toast('')
    this.render()
  }
  private answer() {
    // Keep the player's Hangzhou checkpoint while the camera cuts back to Suzhou.
    void this.prepared(() => {
      this.cancelArrival()
      this.stage!.leave()
      this.city = byName.苏州
      this.node = 'A'
      const w = (this.walker = new Walker(new Layout(this.city), 'A'))
      w.letter = this.letter
      this.surface = new this.engine!.Surface(this.stage!, w, fixed(this.book))
      this.stage!.switchTo(this.surface)
      this.setMode('peek')
      this.leaveMenus()
      this.startShot('answer')
      this.drawFrame(0)
    }, '苏州　·　桥头井')
  }
  private finishShot() {
    const w = this.walker
    if (!w?.shot) return
    const shot = w.shot
    if (!keepsake.has(shot) && this.stage && !this.contextLost) {
      this.drawFrame(0)
      keepsake.expose(shot, w.shotTime, this.stage.canvas, true)
    }
    w.shot = undefined
    this.controls.clear(true)
    if (shot === 'accept') {
      w.invited = false
      this.sink(() => this.travelTo(byName.杭州), 'A')
    } else if (shot === 'handoff') {
      step(this.letter, 'reading')
      this.safe(w.nearest, true)
      w.find = null
      w.facing = w.yaw = 0.045
      w.pitch = 0.123
      this.render()
      audio.cue('paper')
      this.open('note')
    } else if (shot === 'send') {
      this.answer()
    } else {
      step(this.letter, 'signed')
      archive.commit()
      keepsake.bind()
      this.render()
      this.open('album')
    }
  }
  private readNote() {
    if (this.layer !== 'note') return
    this.stack.pop()
    this.renderPanel()
    if (this.letter.chapter === 'signed') return
    step(this.letter, 'reply')
    archive.commit()
    const w = this.walker!
    w.find = w.mailGoal ?? null
    this.render()
    audio.cue('paper')
    if (!this.layer) toast('沿湖走近铜铃，逐一敲响。', 2900)
  }
  private postAction(id: string) {
    const w = this.walker
    const m = this.letter
    switch (id) {
      case 'letter':
        this.chapter()
        return true
      case 'read':
        this.readNote()
        return true
      case 'keepsake':
        if (this.layer === 'album') keepsake.download()
        return true
      case 'reread':
        if (this.layer === 'album') this.open('note')
        return true
      case 'retell':
        if (!this.inGame && this.layer === 'album' && retell(m)) {
          archive.commit()
          this.chapter()
        }
        return true
      case 'backLake':
        if (this.layer === 'album' && unlocked(archive.book(byName.杭州))) {
          this.dock(byName.杭州, 'A', false, true)
          this.rise(true)
        }
        return true
    }
    if (!w || this.layer) return false
    if (w.shot) {
      if (id === 'finishShot') this.finishShot()
      return id !== 'pause' && id !== 'framing'
    }
    if (this.active === 'peek' && this.city === byName.苏州 && w.well === 'A' && m.chapter === 'waiting') {
      if (id === 'ask' || id === 'decline') {
        w.invited = id === 'ask'
        if (w.invited) audio.cue('cat')
        this.render()
        return true
      }
      if (id === 'accept' && w.invited && step(m, 'sealed')) {
        archive.commit()
        this.startShot('accept')
        return true
      }
    }
    if (this.active !== 'walk' || !this.lakeQuest) return false
    if (id === 'guideLetter') {
      if (m.chapter === 'reading') this.open('note')
      else if (w.mailGoal) this.find(w.mailGoal)
      return true
    }
    if (id === 'handoff' && w.canHandOver) {
      w.find = null
      // Block both actors on their marks for the insert, clear of the willow and the water.
      w.receiveHere()
      w.facing = w.yaw = 1.97
      this.startShot('handoff')
      return true
    }
    return false
  }
  private tickShot(w: Walker, dt: number) {
    const shot = w.shot!
    const at = (seconds: number) => w.shotTime < seconds && w.shotTime + dt >= seconds
    if (shot === 'accept' || shot === 'handoff') {
      if (at(shot === 'accept' ? 0.72 : 1.26)) audio.cue('paper')
      if (at(shot === 'accept' ? 1.57 : 2.59)) audio.cue('cat')
    }
    if (shot === 'send' || shot === 'answer') {
      for (let i = 0; i < 3; i++) {
        if (at(0.65 + 0.78 * i)) audio.signal(i, shot === 'answer')
      }
      if (shot === 'answer') {
        if (at(3.02)) {
          const el = $('.letter-scene strong')
          if (el) el.textContent = '“一声、两声、三声……”'
          audio.cue('cat')
        }
        if (at(4.37)) {
          const el = $('.letter-scene strong')
          if (el) el.textContent = '“嗯，听到了。”'
          audio.chime()
        }
      }
    }
    if (shot === 'send') {
      w.flash = Math.max(0, w.flash - dt)
      w.accompany(dt)
    }
    w.shotTime += dt
    if (w.shotTime >= shotLength[shot]) this.finishShot()
    audio.update('street', 0, this.city.i, 0, 1, shot === 'answer' || shot === 'send' ? 'echo' : 'paper')
  }
  private storyAction(i: number) {
    const w = this.walker
    if (!w || i < 0 || this.active !== 'walk' || this.layer) return
    if (Number.isFinite(w.boardingAt)) {
      w.tracking = !w.tracking
      if (w.tracking) w.find = null
      toast('')
      ui.nearby(w)
      return
    }
    const was = w.pressed.has(i)
    w.pressed.add(i)
    w.ringing = i
    w.flash = 2
    if (this.city.name === '苏州') {
      audio.cue('cat')
      if (fixed(this.book) === 3) {
        w.boardingAt = Math.max(w.time, w.well === 'A' ? 3.92 : 0)
        toast('纸船要出发了，可以跟拍橘猫过桥。')
      } else toast('喵！再修一处，它就敢跳上纸船了。')
    } else if (this.city.name === '杭州') {
      if (this.letter.chapter === 'reply') {
        audio.signal(i)
        if (!ring(this.letter, i)) {
          toast('这只铃响过了。沿着箭头去下一只。')
          return
        }
        this.book.story = true
        this.safe(w.nearest, true)
        if (bellCount(this.letter) === 3) {
          this.startShot('send')
          return
        }
        w.find = w.mailGoal ?? null
        this.render()
        toast(bellCount(this.letter) === 1 ? '第一声，穿过柳梢。' : '第二声，贴着水面传开。')
        return
      }
      if (this.lakeQuest) {
        audio.bell(3 + i * 2)
        w.find = 'white'
        toast('先把信交给柳树下的小白吧。')
        return
      }
      if (fixed(this.book) === 3) {
        audio.chime()
        toast('湖边的铜铃合奏起来了。')
      } else {
        audio.bell(3 + i * 2)
        toast('再修一处，听完整的一段旋律。')
      }
    } else {
      if (!was || w.flash > 0) {
        audio.bell(2 + 2 * i)
      }
      if (w.pressed.size === 3 && fixed(this.book) === 3) {
        if (!was) audio.chime()
        toast('水拱门升起来了！')
      } else if (!was)
        toast(fixed(this.book) < 3 ? '再修一处可以打开水拱门。' : '已点亮 ' + w.pressed.size + ' / 3 块石板。')
    }
    if (!this.book.story) {
      this.book.story = true
      archive.commit()
    }
  }
  private find(well?: StreetGoal) {
    if (!this.walker || this.active !== 'walk') return
    this.walker.tracking = this.walker.atPane = false
    const here = this.walker.nearLid
    this.walker.find = well ?? (here ? (here === 'A' ? 'B' : 'A') : this.walker.nearest)
    const name = this.walker.guideName
    if (this.walker.here(this.walker.find)) {
      this.walker.find = null
      this.leaveMenus()
      toast('已经在' + name + '了。')
      return
    }
    toast('跟着箭头去' + name + '。')
    this.leaveMenus()
  }
  private async importRecord(file: File) {
    const before = this.book.best.slice()
    try {
      if (file.size > 1_000_000 || !archive.importFile(await file.text())) throw new Error('Invalid journal')
    } catch {
      toast('无法读取这份存档，请选择游戏导出的 JSON 文件。')
      return
    }
    this.renderPanel()
    const changed = before.filter(Boolean).length !== fixed(this.book)
    if (changed && this.surface && this.stage && this.walker && this.engine) {
      const view = new this.engine.Surface(this.stage, this.walker, fixed(this.book))
      view.clock = this.surface.clock
      view.retractFrom = this.surface.retractFrom
      this.stage.switchTo(view)
      this.surface = view
      this.drawFrame(0)
    }
    if (changed && this.passage) {
      for (const i of [0, 1, 2] as const) if (!before[i] && this.book.best[i]) this.passage.markRepaired(i)
    }
    if (this.inGame && this.active !== 'repair') this.render()
    toast('存档已合并，每处维修都保留最高分。')
    this.storage()
  }
  private overlayAction(id: string, value: string): boolean {
    const layer = this.layer
    switch (id) {
      case 'export': {
        if (!archive.data.last) {
          toast('选一座城市下井后，就可以导出存档。')
          return true
        }
        const link = document.createElement('a')
        link.href = URL.createObjectURL(new Blob([JSON.stringify(archive.data)], { type: 'application/json' }))
        link.download = '井盖旅行社-' + new Date().toISOString().slice(0, 10) + '.json'
        document.body.append(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(link.href), 10000)
        return true
      }
      case 'import':
        $('#import-file')?.click()
        return true
      case 'sound':
      case 'setting': {
        const k = id === 'sound' ? 'mute' : value
        if (k === 'slow' || k === 'music' || k === 'mute' || k === 'gentle') {
          this.prefs[k] = !this.prefs[k]
          document.body.classList.toggle('gentle', this.prefs.gentle)
          audio.unlock()
          audio.refresh()
          archive.commit()
          if (id === 'sound') this.renderPanel()
          else $('[data-act="setting:' + k + '"]').setAttribute('aria-checked', String(this.prefs[k]))
        }
        return true
      }
      case 'framing':
        if (this.canFrame && (!layer || layer === 'pause')) this.open('framing')
        return true
      case 'picture':
        this.viewfinder?.action(value)
        return true
      case 'guide':
      case 'settings':
      case 'pause':
        this.open(id)
        return true
      case 'back':
        this.back()
        return true
      case 'home':
        this.home()
        return true
      case 'atlas':
        if (!this.inGame) {
          this.stack = ['atlas']
          this.renderPanel()
        } else this.open('atlas')
        return true
      case 'full':
        void (
          document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
        ).catch(() => toast('当前浏览器无法全屏。'))
        return true
      case 'reloadWorld':
        this.back()
        this.retry?.()
        return true
      case 'localmap':
        if (!this.inGame) return true
        if (this.layer) {
          this.stack = ['localmap']
          this.renderPanel()
        } else this.open('localmap')
        return true
      case 'tours':
        if (!this.inGame) this.open('tours')
        return true
      case 'tour': {
        const tour = nextTour(value)
        if (!tour || this.inGame) return true
        this.mount(
          tour.to ? Travel.link(tour.from, tour.to) : Travel.junction(tour.from, undefined, tour.branches)
        )
        return true
      }
      case 'express': {
        const line = this.navigation.itinerary
        if (layer && !this.inGame && line) this.mount(Travel.link(line.a, line.b))
        return true
      }
      case 'lens':
        if ((value === 'cut' || value === 'reveal') && !this.prefs.gentle) audio.cue('unseal')
        this.navigation.action(value)
        return true
      case 'area':
      case 'all':
        this.query = ''
        this.region = id === 'all' ? -1 : Number(value)
        this.savedScroll = [0, 0]
        this.open('list')
        return true
      case 'region':
        this.region = Number(value)
        this.query = ''
        $<HTMLInputElement>('#query').value = ''
        this.findCity()
        return true
      case 'choose': {
        const selected = byId[value]
        if (!selected) return true
        if (layer === 'list') this.savedScroll = [$('.list-scroll').scrollTop, $('.regions').scrollLeft]
        if (this.inGame) {
          this.target = selected
          this.open('plot')
        } else {
          this.navigation.refocus()
          this.selected = selected
          this.candidates = choiceSet(this.selected)
          warm(this.selected.shaft)
          this.open('pick')
        }
        return true
      }
      case 'pick':
        if (layer !== 'pick' || !this.candidates.includes(byId[value])) return true
        this.navigation.refocus()
        this.selected = byId[value]
        warm(this.selected.shaft)
        this.renderPanel()
        return true
      case 'board': {
        const city = byId[value]
        if (!city || this.inGame || layer !== 'atlas') return true
        this.selected = city
        this.candidates = choiceSet(city)
        warm(city.shaft)
        void this.dive(city)
        return true
      }
      case 'start':
        if (layer === 'pick' && !this.inGame) void this.dive(this.selected)
        return true
      case 'resume': {
        // Continue where the menu says, even with an unfinished letter in
        // another city. rise(true) replays the call at the Hangzhou checkpoint.
        const last = archive.data.last
        if (last) {
          this.dock(byId[last.city], last.well, false, last.ground)
          if (last.ground && unlocked(this.book)) this.rise(true)
        }
        return true
      }
      case 'plot': {
        const city = byId[value]
        if (!city || city !== this.target || layer !== 'plot' || !this.inGame || city === this.city) return true
        archive.pin(this.city, city)
        if (this.canDepart) this.travelTo(city)
        else {
          this.leaveMenus()
          toast('已标记' + city.name + '，回到主井 A 后出发。')
        }
        return true
      }
      case 'guidewell':
        this.find(value as StreetGoal)
        return true
      case 'peekHere':
        this.leaveMenus()
        this.rise()
        return true
      case 'retryRepair':
        this.leaveMenus()
        this.repair()
        return true
      case 'goto':
        if (nonMenu.includes(this.active))
          this.navigate(value === 'A' || value === 'B' ? value : (Number(value) as Fault))
        return true
      default:
        return false
    }
  }

  private act(command: string) {
    if (this.transition) return
    const [id, value] = command.split(':')
    if (id === 'scenic') {
      // A live, reversible view. Opening a menu or arriving always restores
      // controls, even if the transition was caused by an automatic stop.
      if (!this.layer && this.active === 'ride' && this.route?.kind === 'link')
        document.body.classList.toggle('scenic')
      return
    }
    if (!['elbow', 'lock', 'story', 'assist'].includes(id)) audio.cue('tap')
    if (this.postAction(id)) return
    if (this.overlayAction(id, value)) return
    if (this.layer) return
    const m = this.active,
      t = this.route
    switch (id) {
      case 'peek':
        if (m === 'dock') this.rise()
        break
      case 'sign':
      case 'ride': {
        const city = byId[value]
        if (city && (this.canDepart || (t?.kind === 'junction' && t.branches.includes(city))))
          this.travelTo(city)
        break
      }
      case 'junction':
        if (this.canDepart) this.mount(Travel.junction(this.city, this.way))
        break
      case 'returnfork':
        if (t?.kind === 'junction') {
          t.reached = false
          t.reverse()
          this.setMode('ride')
        }
        break
      case 'record':
        if (m === 'ride' && t && t.carving >= 0 && !t.marks.includes(t.carving)) {
          const i = t.carving
          t.marks.push(i)
          t.marks.sort()
          archive.commit()
          this.storage()
          audio.cue(t.marks.length === 3 ? 'unlock' : 'click')
          toast(
            t.marks.length === 3
              ? '悉尼的三枚石匠刻痕都找到了！'
              : '收集到「' + INSCRIPTIONS[i] + '」形刻痕　' + t.marks.length + ' / 3'
          )
          ui.driving(t)
        }
        break
      case 'bookRepair':
      case 'skipFault':
        if (m === 'ride' && t?.offer) {
          t.service = id === 'bookRepair' ? 'fix' : 'skip'
          ui.driving(t)
        }
        break
      case 'forward':
        this.navigate(adjacent(this.node, 1), false)
        break
      case 'nearest':
        this.navigate(this.lakeQuest && unlocked(this.book) ? 'A' : closestWell(this.node))
        break
      case 'next':
        if (m === 'peek' || m === 'look') this.sink(() => this.next())
        else this.next()
        break
      case 'brake':
      case 'accelerate':
        if (!t || m !== 'ride') break
        t.braked = id === 'brake' ? !t.braked : false
        if (t.braked) audio.cue('turn')
        break
      case 'turn':
        if (t?.reverse()) {
          audio.cue('turn')
          this.render()
        }
        break
      case 'fix':
        if (m === 'fault') this.repair()
        break
      case 'abandon':
        if (!this.job?.done) {
          this.job = undefined
          this.setMode('fault')
        }
        break
      case 'lock':
      case 'assist':
      case 'patch':
      case 'elbow':
        if (m === 'repair' && this.job && !this.job.done) {
          useTool(this.job, command, audio)
          this.checkJob()
        }
        break
      case 'closepeek':
        this.sink()
        break
      case 'climb':
        if (unlocked(this.book) && ['peek', 'look'].includes(m)) {
          this.walker!.pitch = clamp(this.walker!.pitch, 0.095, 0.27)
          audio.cue('turn')
          this.setMode('climb')
        }
        break
      case 'look':
        if (m === 'peek') this.setMode('look')
        break
      case 'center':
        if (this.walker) {
          this.walker.yaw = this.walker.layout.yaw(this.well)
          this.walker.pitch = -0.055
        }
        break
      case 'photo':
        if (m === 'look' && (this.closeUp || this.hasPhoto)) this.setMode('peek')
        break
      case 'find':
        this.find(this.layer ? this.walker?.nearest : undefined)
        break
      case 'enter':
        if (m === 'walk' && this.walker?.nearLid === value) this.sink(undefined, value as Well)
        break
      case 'panorama':
        if (m === 'walk' && this.walker?.windowNear) {
          this.walker.windowView()
          if (this.walker.atPane) audio.cue('hinge')
          ui.nearby(this.walker)
        }
        break
      case 'story':
        this.storyAction(Number(value))
        break
    }
  }
  private key(code: string) {
    if (this.flying && ['Space', 'Escape', 'Enter'].includes(code)) {
      this.hallSkip = true
      this.navigation.skip()
      return
    }
    if (this.transition) return
    if (
      this.landing &&
      'align' in this.landing &&
      this.landing.entering &&
      ['Space', 'Escape', 'Enter'].includes(code)
    ) {
      this.landing.skip()
      return
    }
    const m = this.active,
      k = this.layer,
      forward = ['KeyW', 'ArrowUp'].includes(code),
      left = ['KeyA', 'ArrowLeft'].includes(code),
      right = ['KeyD', 'ArrowRight'].includes(code)
    if ((k === 'atlas' || k === 'pick') && this.navigation.key(code)) return
    if (k === 'framing') {
      if (code === 'Escape' || code === 'KeyC' || code === 'KeyP') this.back()
      if (code === 'KeyH' || code === 'Space') this.viewfinder?.action('hide')
      if (code === 'KeyR') this.viewfinder?.action('reset')
      if (code === 'Enter') this.viewfinder?.action('save')
      return
    }
    if (code === 'KeyC' && (!k || k === 'pause') && this.canFrame) {
      this.act('framing')
      return
    }
    if (!k && this.walker?.shot) {
      if (code === 'Escape' || code === 'KeyP') this.act('pause')
      if (code === 'Enter' || code === 'KeyE') this.act('finishShot')
      return
    }
    if (code === 'Escape') {
      if ((k === 'atlas' || k === 'pick') && this.navigation.exitPlan()) return
      if (k) {
        this.back()
        return
      }
      if (m === 'peek' && this.walker?.invited) this.act('decline')
      else if (m === 'walk' && this.walker?.atPane) this.act('panorama')
      else if (m === 'walk' && this.walker?.tracking) this.storyAction(0)
      else if (m === 'repair') this.act('abandon')
      else if (['peek', 'rise', 'look'].includes(m)) this.act('closepeek')
      else this.act('pause')
      return
    }
    if (k) {
      if ((k === 'note' || k === 'album') && ['KeyE', 'Enter'].includes(code))
        this.act(k === 'note' ? 'read' : 'backLake')
      if ((k === 'atlas' || k === 'pick') && code === 'Enter' && this.navigation.overview)
        this.act(this.navigation.itinerary ? 'express' : 'all')
      else if (k === 'pick') {
        if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(code)) {
          const i = this.candidates.indexOf(this.selected)
          this.act('pick:' + this.candidates[(i + (forward ? 2 : 1)) % 3].id)
        } else if (['Enter', 'KeyE'].includes(code)) this.act('start')
      } else if (k === 'atlas' && code === 'Enter')
        this.act(this.inGame ? 'all' : archive.data.last ? 'resume' : 'lens:depart')
      else if (code === 'KeyM' && k === 'localmap') this.back()
      else if (k === 'pause' && ['Space', 'KeyP'].includes(code)) this.back()
      return
    }
    if (code === 'KeyM') {
      this.act('localmap')
      return
    }
    if (code === 'KeyP') {
      this.act('pause')
      return
    }
    if (m === 'repair') {
      const cmd = this.job && repairKey(this.job, code)
      if (cmd) this.act(cmd)
      return
    }
    if (m === 'ride') {
      if (code === 'KeyH') this.act('scenic')
      if (code === 'KeyR') this.act('turn')
      if (code === 'KeyS' || code === 'ArrowDown') this.act('brake')
      if (forward) this.act('accelerate')
      if (this.route?.kind === 'junction' && code === 'KeyE') this.act('forward')
      else if (this.route?.offer && code === 'KeyE') this.act('bookRepair')
      else if (this.route?.stone && code === 'KeyE') this.act('record')
      return
    }
    if (m === 'junction') {
      if (left || right) this.departSide(left ? -1 : 1)
      if (code === 'KeyR') this.act('returnfork')
      if (code === 'KeyE') this.act('forward')
      return
    }
    if (this.canDepart && (left || right)) {
      this.travelTo(exits(this.city, this.way)[left ? 0 : 1])
      return
    }
    if (m === 'dock' && forward) {
      this.act(this.well === 'A' ? 'junction' : 'forward')
      return
    }
    if (m === 'fault' && forward) {
      this.act('forward')
      return
    }
    if (m === 'walk' && code === 'KeyF') {
      this.find()
      return
    }
    if (code !== 'KeyE' && code !== 'Enter') return
    if (m === 'dock') this.act('peek')
    if (m === 'fault') this.act('fix')
    if (m === 'reward') this.act(unlocked(this.book) ? 'nearest' : 'next')
    if (m === 'peek' && this.walker?.invited && this.letter.chapter === 'waiting') this.act('accept')
    else if (m === 'peek' || m === 'look') this.act(unlocked(this.book) ? 'climb' : 'next')
    const w = this.walker
    if (m === 'walk' && w) {
      if (w.canHandOver) this.act('handoff')
      else if (w.nearLid) this.act('enter:' + w.nearLid)
      else if (w.windowNear) this.act('panorama')
      else if (w.site >= 0) this.storyAction(w.site)
    }
  }
  private drawFrame(dt: number) {
    if (!this.stage || !this.inGame || this.contextLost) return
    if (this.active === 'repair' && this.job && this.engine) {
      const target = $<SVGSVGElement>('#mechanism')
      if (target) {
        this.bench ??= new this.engine.RepairBay(this.stage, this.job)
        if (this.enteringBay && this.passage) {
          this.passage.update(dt, { shot: 'insert', age: this.modeAge / pushSeconds })
          this.stage.frame()
        } else {
          this.bench.draw(dt, target)
          document.body.removeAttribute('data-inspecting')
        }
      }
      return
    }
    if (this.landing && this.active === 'dock') {
      this.landing.update(dt)
      if ('align' in this.landing) {
        this.landing.align(screen.querySelectorAll('.hall-sign'))
        document.body.toggleAttribute('data-arriving', this.landing.entering)
      }
    } else if (this.passage && ['ride', 'junction', 'reward', 'fault'].includes(this.active)) {
      const shot = this.active
      this.passage.update(
        dt,
        shot === 'reward' || shot === 'fault'
          ? { shot, age: this.modeAge, reaction: this.result?.reaction }
          : undefined
      )
    } else if (this.surface && ['rise', 'peek', 'look', 'climb', 'walk', 'sink'].includes(this.active)) {
      if (this.active === 'peek' && !this.closeUp) return
      this.surface.update(dt, this.active as 'rise' | 'peek' | 'look' | 'walk' | 'climb' | 'sink', this.modeAge)
    } else return
    this.stage.frame()
    if (this.active === 'dock' && this.landing && 'project' in this.landing)
      this.landing.project(screen.querySelectorAll('.pipe-sign'))
    const w = this.walker
    if (w?.shot) keepsake.expose(w.shot, w.shotTime, this.stage.canvas)
  }
  private simulate(dt: number) {
    const m = this.active,
      ctrl = this.controls,
      t = this.route,
      w = this.walker
    this.modeAge += dt
    if (w?.shot) {
      this.tickShot(w, dt)
      return
    }
    if (m === 'ride' && t) {
      if (t.braked && ctrl.dy > 0.55) t.braked = false
      if (!t.braked && ctrl.dy < -0.58) t.braked = true
      const cues = t.tick(dt, { steer: ctrl.horizontal, boost: ctrl.boosting }, this.prefs.slow)
      for (const c of cues) {
        if (c === 'arrive' || c === 'select') {
          this.reached()
          return
        }
        if (c === 'approach') {
          if (t.kind === 'link') audio.cue('whistle')
          if (t.kind === 'local' && typeof t.target === 'number' && !this.book.best[t.target])
            audio.cue('water')
        } else audio.cue(c)
      }
      ui.driving(t)
    } else if (m === 'repair' && this.job) {
      if (!this.enteringBay) this.job.tick(dt)
      if (this.doneAt > 0 && this.modeAge >= this.doneAt) {
        this.setMode('reward')
        if (this.result?.opened && TRIO.includes(this.city.name) && archive.trio().open === TRIO.length)
          toast('江南三城的街区全部开放了！', 3600)
        return
      }
      if (!this.job.done) refreshBench(this.job)
    } else if (m === 'rise' && this.modeAge > (this.prefs.gentle ? 0.38 : 1.64)) this.markPeek()
    else if (m === 'sink' && this.modeAge > (this.prefs.gentle ? 0.21 : 0.575)) {
      const action = this.queued
      this.dock(this.city, this.well, false, !!action)
      action?.()
    } else if (m === 'climb' && w && this.modeAge > 1.16) {
      if (!this.book.walked.includes(w.well)) this.book.walked.push(w.well)
      this.safe(w.well, true)
      w.facing = w.yaw
      this.surface?.wharf?.land()
      this.setMode('walk')
      if (this.lakeQuest && this.letter.chapter === 'reading') this.open('note')
      audio.cue('down')
    } else if (m === 'walk' && w) {
      const site = w.tick(dt, ctrl.horizontal, ctrl.vertical, ctrl.running)
      // Restore the story guide if a running player overshoots an interaction.
      if (!w.find && w.mailGoal && !w.here(w.mailGoal)) w.find = w.mailGoal
      if (this.city === byName.苏州) {
        if (w.tracking || (w.pos.x > -4.83 && w.pos.x < 18.831) || w.atPane) {
          const lap = (w.time - w.boardingAt) % circuitDuration
          if (lap >= 1.6 && lap - dt < 1.6) audio.cue('paper')
          if ((w.time + 1.64) % 3.717 < dt) audio.cue('oar')
        }
      } else if (site >= 0 && !this.lakeQuest) this.storyAction(site)
      if (archive.data.last?.well !== w.nearest && w.nearLid) {
        this.safe(w.nearest, true)
        if (w.nearLid === 'B') audio.cue('cover')
      }
      ui.nearby(w)
    } else if (m === 'look' || m === 'peek') {
      if (ctrl.horizontal || ctrl.vertical) this.look(ctrl.horizontal * dt * 1.81, -ctrl.vertical * dt)
    }
    const scene =
      m === 'home'
        ? 'menu'
        : m === 'repair'
          ? 'repair'
          : m === 'dock' || m === 'ride' || m === 'junction' || m === 'fault' || m === 'reward'
            ? 'tunnel'
            : 'street'
    const opening =
      m === 'rise'
        ? clamp((this.modeAge - 0.2) / 0.82, 0, 1)
        : m === 'sink'
          ? clamp(1 - this.modeAge / 0.51, 0, 1)
          : m === 'repair' && this.job
            ? this.job.leakLevel
            : 1
    const part =
      m === 'ride' && t?.silkRoute && this.passage?.track.glass(t.s)
        ? 'glass'
        : scene === 'street' && this.city === byName.杭州
          ? 'shore'
          : w?.invited
            ? 'paper'
            : 'normal'
    audio.update(
      scene,
      m === 'ride' ? (t?.speed ?? 0) : 0,
      this.city.i,
      m === 'walk' ? w?.speed : 0,
      opening,
      part,
      m === 'ride' && t?.kind === 'link' && this.passage ? acoustics(t, this.passage.track) : undefined
    )
  }
  frame = (time: number) => {
    requestAnimationFrame(this.frame)
    const dt = clamp((time - this.tickTime) * 0.001, 0, 0.12)
    this.tickTime = time
    if (inactive() || this.contextLost || this.transition) return
    if (this.layer === 'note' || this.layer === 'album') {
      audio.update('street', 0, this.city.i, 0, 0.8, 'paper')
      return
    }
    if (this.layer && this.inGame) return
    if (this.layer) {
      audio.update('menu', 0, this.selected.i)
      return
    }
    this.simulate(dt)
    if (this.transition) return
    if (this.modeAge > 1 && (this.landing || ['ride', 'walk', 'look', 'peek'].includes(this.active)))
      this.stage?.measure(dt)
    this.drawFrame(dt)
  }
}
const practice = location.hash === '#workshop'
if (practice) {
  void import('./world/maintenance/practice')
    .then(({ workshop }) => workshop(archive.data.settings, audio))
    .catch((error) => {
      console.error(error)
      $('#boot').innerHTML = '<span>无法打开检修间，请检查 WebGL 是否可用。</span><a href="#">返回游戏</a>'
    })
} else new Game()
window.addEventListener('hashchange', () => {
  if ((location.hash === '#workshop') !== practice) location.reload()
})
