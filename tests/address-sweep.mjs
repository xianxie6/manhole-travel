// Browser audit of every single-label globe entry. Only camera placement and
// hover are staged. The pointer, live dive, gantry, landing and writes are the
// game's own. Directory mode seeds only the B checkpoint after checking the
// actual search, picker and station sign. No probes ship with the game.
import { chromium } from 'playwright'
import { build, preview } from 'vite'
import { tmpdir } from 'node:os'
import { readFile, mkdir, writeFile, appendFile, mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const touch = process.argv.includes('mobile')
const secondary = process.argv.includes('wells')
const which = process.env.ONLY?.split(',')
const source = JSON.parse(await readFile('src/data/stations.json', 'utf8'))
const list = which
  ? which.map((id) => source.find((row) => row[0] === id))
  : source.slice(Number(process.env.START || 0), Number(process.env.END || source.length))
const folder =
  process.env.STUDY || 'output/playwright/addresses' + (secondary ? '-wells' : '') + (touch ? '-phone' : '')
await mkdir(folder, { recursive: true })
const log = join(folder, 'entries.ndjson')
await writeFile(log, '')
async function install() {
  const { Navigator } = await import('/src/atlas/navigator.ts')
  const { byId, exits } = await import('/src/game/network.ts')
  const { Globe } = await import('/src/atlas/globe.ts')
  const { Stage } = await import('/src/world/stage.ts')
  let nav, record
  const show = Navigator.prototype.show
  Navigator.prototype.show = function (...args) {
    nav = this
    return show.apply(this, args)
  }
  const store = 'manhole:travel:1'
  localStorage.setItem(store, JSON.stringify({ version: 1, settings: { quality: 'low', mute: true } }))
  const ctx = CanvasRenderingContext2D.prototype,
    text = ctx.fillText
  const boards = new WeakMap(),
    textures = new WeakMap()
  ctx.fillText = function (...args) {
    if (this.canvas.width === 768 && this.canvas.height === 192 && args[0] !== 'A')
      boards.set(this.canvas, args[0])
    const { width: w, height: h } = this.canvas
    if ((w === 768 && h === 384) || (w === 1024 && h === 316)) {
      const lines = textures.get(this.canvas) ?? []
      lines.push(args[0].replaceAll(' ', ''))
      textures.set(this.canvas, lines)
    }
    if (record && w === 768 && h === 384) {
      if (args[2] === 85) [record.area, record.well] = args[0].split('  ·  ')
      if (args[2] === 218) record.cityPlate = args[0].replaceAll(' ', '')
      if (args[2] === 305) record.plaque = args[0]
    }
    return text.apply(this, args)
  }
  // The globe and the well have separate WebGL contexts. The first actual
  // draw on #scene has to belong to this entry BEFORE its aperture reopens.
  const frame = Stage.prototype.frame
  Stage.prototype.frame = function (...args) {
    const result = frame.apply(this, args)
    if (!record || document.body.dataset.mode !== 'dock' || this.canvas.id !== 'scene') return result
    const set = this.sceneSet
    const well = set?.well ?? 'A'
    const city = set?.city
    if (city?.id !== record.id || well !== (record.side ? 'B' : 'A')) {
      record.stale = [city?.id, well]
      return result
    }
    if (!record.firstDraw) {
      const signs = []
      set.scene.traverseVisible((mesh) => {
        const ink = textures.get(mesh.material?.map?.image)
        if (ink) signs.push(ink)
      })
      record.firstDraw = { city: city.id, well, signs }
      record.draws = 0
    }
    record.draws++
    return result
  }
  const animate = Element.prototype.animate
  Element.prototype.animate = function (frames, ...params) {
    if (record && this.parentElement?.matches('#iris.dive') && frames?.[0]?.width === '0vmax')
      record.reveal = record.firstDraw?.city ?? 'NO_FRAME'
    return animate.call(this, frames, ...params)
  }
  const render = Globe.prototype.render
  Globe.prototype.render = function () {
    render.call(this)
    if (!record || !nav.diveTime || !this.machine.group.visible) return
    const sign = this.machine.sign.panel.material.uniforms.board.value
    const label = boards.get(sign.image)
    const p = this.routes.descent.geometry.getAttribute('position')
    const lng = (p.getX(0) * 180) / Math.PI,
      lat = (p.getY(0) * 180) / Math.PI
    const c = byId[record.id]
    if (label !== c.name || Math.abs(lng - c.lng) > 0.00002 || Math.abs(lat - c.lat) > 0.00002)
      record.wrong = [label, lat, lng]
    record.sign = label
    record.frames++
    const gate = this.gates(true)[0]
    if (!gate) return
    if (gate.c !== c) record.wrongGate = gate.c.id
    record.gate = gate.c.id
    if (Math.hypot(gate.x - innerWidth / 2, gate.y - innerHeight / 2) < gate.r) record.aligned = true
  }
  window.frameLabel = (id) => {
    const c = byId[id]
    record = { id, frames: 0 }
    nav.action('surface')
    nav.aim = { lon: c.lng, pitch: c.lat, zoom: 1.36, tilt: 0, opening: 0 }
    nav.current = { ...nav.aim }
    nav.hover(c)
    nav.changed = true
  }
  window.checkDirectory = async (id) => {
    const c = byId[id]
    const el = (sel) => document.querySelector(sel)
    const act = (action) => el('[data-act="' + action + '"]').click()
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    act('all')
    const q = el('#query')
    const queries = []
    for (const query of [c.name, c.en, id]) {
      q.value = query
      q.dispatchEvent(new Event('input', { bubbles: true }))
      const top = el('.city-card')
      if (top?.dataset.act !== 'choose:' + id || top.querySelector('strong').textContent !== c.name)
        throw Error('Directory mismatch ' + query)
      queries.push(query)
    }
    act('choose:' + id)
    await frame()
    if (
      el('.or-city').textContent !== c.name ||
      el('.or-en').textContent !== c.en ||
      !el('.or-stop').textContent.includes(c.lids.A) ||
      el('.choice.selected').dataset.act !== 'pick:' + id
    )
      throw Error('Picker mismatch ' + id)
    const sign = boards.get(nav.globe.machine.sign.panel.material.uniforms.board.value.image)
    if (sign !== c.name) throw Error('Picker sign ' + sign + ' for ' + id)
    record = { id, sign, side: true, frames: 0, queries }
    nav.journal.safe(c, 'B')
    act('atlas')
    await frame()
    act('lens:menu')
    const ticket = el('[data-act="resume"] small').textContent
    if (ticket !== c.name + ' · ' + c.lids.B + ' B') throw Error('Ticket ' + ticket + ' for ' + id)
    record.ticket = ticket
    act('resume')
  }
  window.readAddress = () => {
    const saved = JSON.parse(localStorage.getItem(store)).last
    const c = byId[record.id]
    const dirs = exits(c)
    const buttons = [...document.querySelectorAll('#screen [data-act^="ride:"]')]
    const targets = [...document.querySelectorAll('.pipe-sign, .hall-sign')]
    const expectedArrows = record.side ? [] : dirs.map((d) => d.name)
    const markers = targets.map((el) => {
      const r = el.getBoundingClientRect()
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
      return el.contains(top) ? el.dataset.act.split(':')[1] : 'BLOCKED'
    })
    const data = {
      ...record,
      targets: markers,
      expectedArrows,
      country: c.country,
      areaCode: c.area,
      name: document.querySelector('.city-name span')?.textContent.trim(),
      checkpoint: saved,
      expectedWell: record.side ? c.lids.B : c.lids.A,
      exchange: document.body.hasAttribute('data-exchange'),
      exits: record.side ? ['goto:A', 'forward'] : dirs.map((d) => d.id),
      exitsMatch: record.side
        ? buttons.length === 0 &&
          !!document.querySelector('#screen .leave [data-act="goto:A"]') &&
          !!document.querySelector('#screen .leave [data-act="forward"]')
        : buttons.length === dirs.length &&
          dirs.every((d) =>
            buttons.some(
              (b) =>
                b.dataset.act === 'ride:' + d.id &&
                (b.textContent + ' ' + b.getAttribute('aria-label')).includes(d.name)
            )
          ),
      gl: nav.globe.renderer.getContext().getError(),
      lost: nav.globe.renderer.getContext().isContextLost()
    }
    record = undefined
    return data
  }
  await import('/src/main.ts')
}
const outDir = await mkdtemp(join(tmpdir(), 'manhole-audit-'))
let browser, page, server
const errors = []
try {
  // Use an immutable local build. A live editor or a dependency rebuild
  // must not reset the browser part-way through a worldwide run.
  await build({
    logLevel: 'error',
    build: { outDir },
    plugins: [
      {
        name: 'station-audit',
        transformIndexHtml: {
          order: 'pre',
          handler: (html) =>
            html.replace(
              '<script type="module" src="./src/main.ts"></script>',
              '<script type="module">window.auditReady=(' + install.toString() + ')()</script>'
            )
        }
      }
    ]
  })
  server = await preview({
    logLevel: 'error',
    build: { outDir },
    preview: { host: '127.0.0.1', port: touch ? 5399 : 5398, strictPort: false }
  })
  const url = server.resolvedUrls.local[0]
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  page = await browser.newPage({
    viewport: touch ? { width: 393, height: 852 } : { width: 944, height: 556 },
    isMobile: touch,
    hasTouch: touch,
    deviceScaleFactor: 1
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 320))
  })
  await page.goto(url)
  await page.evaluate(() => window.auditReady)
  if (touch) {
    // Some touch browsers leave the map after pointerup, before their
    // synthesized click. A render between those events must not replace
    // Yokohama with the default callout for this part of the world.
    await page.waitForSelector('.or-home[data-ready=true]')
    await page.evaluate(() => window.frameLabel('S04-02'))
    const pin = page.locator('.or-port[data-act="board:S04-02"]')
    await pin.waitFor()
    const survived = await pin.evaluate(async (el) => {
      const root = el.closest('.or-map')
      const box = el.getBoundingClientRect()
      const opts = {
        bubbles: true,
        pointerType: 'touch',
        isPrimary: true,
        pointerId: 12,
        clientX: box.x + 20,
        clientY: box.y + 44
      }
      el.dispatchEvent(new PointerEvent('pointerdown', opts))
      el.dispatchEvent(new PointerEvent('pointerup', opts))
      root.dispatchEvent(new PointerEvent('pointerleave', { ...opts, bubbles: false }))
      await new Promise((done) => setTimeout(done, 200))
      return { same: el.isConnected, label: root.querySelector('.or-port')?.dataset.act }
    })
    assert.deepEqual(survived, { same: true, label: 'board:S04-02' })
    console.log('✓ touch target survives pointerleave before click')
  }
  const t = Date.now()
  for (const [i, [id, name, en]] of list.entries()) {
    await page.waitForSelector('.or-home[data-ready=true]')
    if (secondary) await page.evaluate((id) => window.checkDirectory(id), id)
    else {
      if (!touch) await page.mouse.move(3, 140)
      await page.evaluate((id) => window.frameLabel(id), id)
      const label = page.locator('.or-home .or-port.current[data-act="board:' + id + '"]')
      await label.waitFor({ timeout: 6000 })
      assert.equal(await label.getAttribute('aria-label'), name)
      assert.equal(await label.locator('span').textContent(), name)
      const spot = label.locator(i % 2 ? 'circle:last-child' : 'span')
      const box = await spot.boundingBox()
      assert(box, id)
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2
      const target = await page.evaluate(
        ([x, y]) => document.elementFromPoint(x, y)?.closest('[data-act]')?.dataset.act,
        [x, y]
      )
      assert.equal(target, 'board:' + id)
      if (touch) await page.touchscreen.tap(x, y)
      else await page.mouse.click(x, y)
    }
    await page.waitForSelector('body[data-mode=dock] .city-name span', { timeout: 26000 })
    await page.waitForSelector('#iris.dive, #backdrop .film, body[data-arriving]', {
      state: 'detached',
      timeout: 20000
    })
    const data = await page.evaluate(() => window.readAddress())
    await appendFile(log, JSON.stringify(data) + '\n')
    assert.deepEqual(errors, [])
    assert.equal(data.name, name, id)
    assert.equal(data.gl, 0, id)
    assert.equal(data.lost, false, id)
    const well = secondary ? 'B' : 'A'
    assert.equal(data.exitsMatch, true, id)
    assert.deepEqual(data.checkpoint, { city: id, well, ground: false })
    assert.equal(data.exchange, !secondary && name === '上海')
    assert.equal(data.stale, undefined, JSON.stringify(data))
    assert.equal(data.firstDraw?.city, id, JSON.stringify(data))
    assert.equal(data.firstDraw?.well, well, id)
    assert.deepEqual(data.targets, secondary ? [] : data.exits, JSON.stringify(data))
    const actualArrows = data.firstDraw.signs.filter((arr) => arr.length <= 2).map((arr) => arr.at(-1))
    assert.deepEqual(actualArrows, data.expectedArrows, JSON.stringify(data))
    if (!secondary && !data.exchange) assert.equal(data.reveal, id, JSON.stringify(data))
    if (!data.exchange) {
      assert.equal(data.sign, name, id)
      if (!secondary) {
        assert.equal(data.gate, id)
        assert(!data.wrong && !data.wrongGate && data.aligned, JSON.stringify(data))
      }
      assert.equal(data.area, data.country, id)
      assert.equal(data.cityPlate, name, id)
      assert(
        data.firstDraw.signs.some(
          (lines) => lines.includes(name) && lines.includes(en.toUpperCase().replaceAll(' ', '') + '/' + well)
        ),
        JSON.stringify(data)
      )
      assert.equal(data.well, data.expectedWell, id)
      assert.equal(data.plaque, en.toUpperCase() + '   /   ' + well, id)
    }
    if (i < 3 || (i + 1) % 10 === 0 || i === list.length - 1)
      console.log(i + 1, id, name, 'frames', data.frames, Math.round((Date.now() - t) / 1000) + 's')
    if (i + 1 < list.length)
      await page.evaluate(() => {
        document.querySelector('[data-act="pause"]').click()
        document.querySelector('[data-act="home"]').click()
      })
  }
  console.log(
    secondary
      ? '✓ directory, city selector, resume ticket and well B'
      : '✓ live globe label, gantry and guide, gate, landing, exits and checkpoint',
    list.length,
    touch ? 'touch' : 'desktop'
  )
} catch (e) {
  console.error(errors)
  if (page) {
    console.error(
      (
        await page
          .locator('body')
          .innerText({ timeout: 2000 })
          .catch(() => '')
      ).slice(0, 500)
    )
    await page.screenshot({ path: join(folder, 'failure.png') }).catch(() => {})
  }
  throw e
} finally {
  await browser?.close()
  await server?.close()
  await rm(outDir, { recursive: true, force: true })
}
