import assert from 'node:assert/strict'
import { session } from './session.mjs'
import { mkdir } from 'node:fs/promises'
await mkdir('output/playwright/descent', { recursive: true })
const touch = process.argv.includes('mobile'),
  gentle = process.argv.includes('gentle')
const skip = process.argv.includes('skip'),
  early = process.argv.includes('early')
const title =
  'descent/' +
  (touch ? 'phone' : 'wide') +
  (skip ? '-skip' : '') +
  (gentle ? '-gentle' : '') +
  (early ? '-early' : '') +
  (process.argv.includes('webkit') ? '-webkit' : '')
await session(
  title,
  async ({ page, button, mode, key, act, shot, save }) => {
    page.setDefaultTimeout(25000)
    await page.evaluate(() => {
      window.logFrames = []
      window.busy = []
      if (PerformanceObserver.supportedEntryTypes.includes('longtask')) {
        new PerformanceObserver((batch) => {
          for (const e of batch.getEntries())
            window.busy.push([Math.round(e.startTime), Math.round(e.duration)])
        }).observe({ entryTypes: ['longtask'] })
      }
      document.addEventListener(
        'pointerdown',
        () => {
          window.pressTime = performance.now()
        },
        { capture: true, once: true }
      )
      const measure = (t) => {
        const atlas = document.querySelector('.or-map'),
          d = atlas?.dataset
        const place =
          d?.flight ||
          d?.plane ||
          (d ? 'earth' : document.body.dataset.arriving != null ? 'entry' : document.body.dataset.mode)
        window.logFrames.push([place, Math.round(t)])
        requestAnimationFrame(measure)
      }
      requestAnimationFrame(measure)
    })
    await page.waitForSelector('.or-map[data-ready=true]')
    if (!gentle && !early) await page.waitForSelector('.or-map[data-plane=rail][data-still=true]')
    await button('board:S02-01').waitFor()
    const cpu = process.env.PROFILE_DESCENT ? await page.context().newCDPSession(page) : undefined
    if (cpu) {
      await cpu.send('Profiler.enable')
      await cpu.send('Profiler.start')
    }
    const begin = Date.now()
    await act('board:S02-01')
    if (skip) {
      await page.waitForSelector('.or-map[data-flight]')
      if (touch) await page.touchscreen.tap(168, 480)
      else await key('Space')
    }
    await mode('dock', 30000)
    const entered = Date.now()
    if (cpu) {
      const { profile } = await cpu.send('Profiler.stop')
      const counts = new Map()
      for (const [i, id] of profile.samples.entries()) {
        counts.set(id, (counts.get(id) || 0) + profile.timeDeltas[i])
      }
      console.log(
        'Sampled CPU (ms)',
        profile.nodes
          .filter((n) => counts.get(n.id) > 4000)
          .map((n) => [
            Math.round(counts.get(n.id) * 0.001),
            n.callFrame.functionName,
            n.callFrame.url.split('/').pop(),
            n.callFrame.lineNumber + 1
          ])
          .sort((a, b) => b[0] - a[0])
          .slice(0, 19)
      )
      await cpu.detach()
    }
    console.log('Click to exchange', entered - begin)
    await page.waitForSelector('body[data-exchange]:not([data-arriving]) .hall-sign')
    const frames = await page.evaluate(() => {
      const list = window.logFrames
      const result = {}
      for (const [i, [s, t]] of list.entries()) {
        if (i === 0) continue
        const dev = (result[s] ??= { frames: 0, ms: 0, longest: 0 })
        dev.frames++
        const d = t - list[i - 1][1]
        dev.ms += d
        dev.longest = Math.max(dev.longest, d)
      }
      return result
    })
    console.log('RAF', JSON.stringify(frames))
    console.log(
      'Input, gaps >80ms and long tasks',
      await page.evaluate(() => {
        const from = window.pressTime
        const list = window.logFrames
        return {
          press: Math.round(from),
          gaps: list.flatMap(([s, t], i) => {
            const diff = t - list[i - 1]?.[1]
            return t > from && diff > 80 ? [[s, Math.round(t - from), diff]] : []
          }),
          tasks: window.busy
            .filter(([at, len]) => at + len > from)
            .map(([at, len]) => [Math.round(at - from), len])
        }
      })
    )
    if (!skip && !gentle)
      for (const phase of ['flyover', 'river', 'cover', 'shaft', 'entry'])
        assert(frames[phase], phase + ' was missing')
    if (gentle) {
      assert(!frames.flyover)
      assert(!frames.entry)
    }
    if (skip) assert(!frames.shaft)
    const signs = await page.locator('.hall-sign').evaluateAll((nodes) =>
      nodes.map((n) => {
        const { x, y, width, height } = n.getBoundingClientRect()
        return {
          name: n.innerText,
          act: n.dataset.act,
          within: x >= 0 && x + width <= innerWidth && y >= 0 && y + height < innerHeight,
          hit: document.elementFromPoint(x + width / 2, y + height / 2)?.closest('button') === n
        }
      })
    )
    console.log(signs)
    assert(signs[0].name.includes('苏州') && signs[1].name.includes('杭州'))
    assert(signs.every((s) => s.within && s.hit))
    assert.equal((await save()).last.city, 'S02-01')
    await shot('exchange')
    await act('localmap')
    await page.waitForSelector('#dialog[data-panel=localmap]')
    await key('Escape')
    await act(signs[touch ? 1 : 0].act)
    await mode('ride', 30000)
    await shot('depart')
    assert((await page.locator('.city-name').innerText()).includes(touch ? '杭州' : '苏州'))
    await key('Escape')
    await act('home')
    await page.waitForSelector('.or-map[data-ready]')
    await act('lens:menu')
    await button('resume').waitFor()
    await shot('resume-menu')
  },
  { touch, gentle }
)
