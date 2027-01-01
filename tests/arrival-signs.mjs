// Use real controls in a fresh browser. Watch uploads to the visible game's WebGL
// context, not the globe / photo renderers or merely the final HUD. At the point
// where the iris starts opening, the landing must already have replaced Shanghai.
import assert from 'node:assert/strict'
import { session } from './session.mjs'
import { readFile } from 'node:fs/promises'
const rows = JSON.parse(await readFile('src/data/stations.json', 'utf8'))
const touch = process.argv.includes('mobile')
const gentle = process.argv.includes('gentle')
const title = 'first-well' + (touch ? '-phone' : '') + (gentle ? '-gentle' : '')
await session(
  title,
  async ({ page, enter, act, mode, shot, save }) => {
    await page.addInitScript(() => {
      const signs = new WeakMap()
      const fill = CanvasRenderingContext2D.prototype.fillText
      CanvasRenderingContext2D.prototype.fillText = function (...args) {
        const { width: w, height: h } = this.canvas
        if ((w === 768 && h === 384) || (w === 1024 && h === 316)) {
          const lines = signs.get(this.canvas) || []
          lines.push(args[0])
          signs.set(this.canvas, lines)
        }
        return fill.apply(this, args)
      }
      window.plates = { uploads: [], openings: [] }
      for (const k of ['texImage2D', 'texSubImage2D']) {
        const send = WebGL2RenderingContext.prototype[k]
        WebGL2RenderingContext.prototype[k] = function (...args) {
          const ret = send.apply(this, args)
          if (this.canvas.id === 'scene') {
            const lines = signs.get(args.at(-1))
            if (lines) window.plates.uploads.push([...lines])
          }
          return ret
        }
      }
      const animate = Element.prototype.animate
      Element.prototype.animate = function (frames, ...params) {
        if (this.parentElement?.matches('#iris.dive') && frames?.[0]?.width === '0vmax') {
          window.plates.openings.push({
            city: document.querySelector('.city-name span')?.textContent,
            latest: window.plates.uploads.slice(-3),
            image: !!document.querySelector('#backdrop .film')
          })
        }
        return animate.call(this, frames, ...params)
      }
    })
    // Reuse the shape of a 0.12.1 journal with an unrelated Suzhou pin.
    const origin = rows.find((r) => r[1] === '上海')[0]
    const pin = rows.find((r) => r[1] === '苏州')[0]
    await page.addInitScript(
      ({ origin, pin }) => {
        localStorage.setItem(
          'manhole:travel:1',
          JSON.stringify({
            version: 1,
            cities: { [origin]: { best: [60, 50, 0] } },
            last: { city: origin, well: 'A' },
            waypoint: pin
          })
        )
      },
      { origin, pin }
    )
    await enter()
    page.setDefaultTimeout(25000)
    await page.waitForSelector('.or-home[data-ready][data-still=true]')
    if (!gentle) await page.waitForFunction(() => window.plates.uploads.length >= 2)
    for (const id of (process.env.ONLY || 'S12-11,S16-17,S14-01').split(',')) {
      const [, name, en] = rows.find((r) => r[0] === id)
      await act('all')
      await page.fill('#query', id)
      await act('choose:' + id)
      await page.waitForSelector('.or-map[data-ready][data-still=true]')
      await act('start')
      await mode('dock', 30000)
      await page.waitForSelector('#iris.dive, #backdrop .film', { state: 'detached', timeout: 30000 })
      await shot(id)
      const { uploads, openings } = await page.evaluate(() => window.plates)
      const plaque = en.toUpperCase() + '   /   A'
      const opening = openings.at(-1)
      const directionNames = await page
        .locator('#screen .pipe-sign')
        .evaluateAll((els) => els.map((el) => el.title.slice(2)))
      const wanted = [name, ...directionNames]
      const check = (entries) => {
        const words = entries.flat().map((s) => s.replaceAll(' ', ''))
        return entries.flat().includes(plaque) && wanted.every((n) => words.includes(n))
      }
      console.log(id, name, JSON.stringify({ opening, final: uploads.slice(-3) }))
      assert.equal((await save()).last.city, id)
      assert.equal(await page.locator('.city-name span').textContent(), name)
      assert.equal(directionNames.length, 2)
      const known = {
        'S12-11': ['圣迭戈', '长滩'],
        'S16-17': ['瓦加杜古', '科纳克里'],
        'S14-01': ['普埃布拉', '瓜纳华托']
      }
      if (known[id]) assert.deepEqual(directionNames, known[id])
      assert.deepEqual((await save()).cities[origin].best, [60, 50, 0])
      assert(check(uploads.slice(-3)), name + ' wrong final plaque')
      if (!gentle) {
        assert.equal(opening?.city, name)
        assert(!opening.image && check(opening.latest), name + ' was not drawn before the iris opened')
      }
      await act('pause')
      await act('home')
      await page.waitForSelector('.or-home[data-ready]')
    }
  },
  { touch, gentle }
)
