import assert from 'node:assert/strict'
import { session } from './session.mjs'

// The production UI is the sole control surface. Exercise the shortcut with an empty
// journal, pick up a saved visit, then verify the end of a completed itinerary.
const touch = process.argv.includes('mobile')
await session(
  touch ? 'waterway-phone' : 'waterway',
  async ({ page, act, mode, button, key, save, shot, seed }) => {
    const wait = (ms) => page.waitForTimeout(ms)
    const snap = (name) =>
      page.screenshot({ path: 'output/playwright/' + (touch ? 'touch-' : 'wide-') + name + '.png' })
    if (!touch) await page.setViewportSize({ width: 1600, height: 900 })
    const { width, height } = page.viewportSize()
    const cdp = touch ? await page.context().newCDPSession(page) : null
    const point = async (type, x, y) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 3 }]
      })
    const drag = async (dx, dy = 0) => {
      const x = width * 0.53,
        y = height * 0.47
      if (touch) {
        await point('touchStart', x, y)
        for (let i = 1; i <= 14; i++) await point('touchMove', x + (dx * i) / 14, y + (dy * i) / 14)
        await point('touchEnd')
      } else {
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(x + dx, y + dy, { steps: 16 })
        await page.mouse.up()
      }
    }
    const live = async (label) => {
      await page.waitForSelector('#backdrop:empty', { state: 'attached' })
      const ok = await page.evaluate(() => {
        const el = document.querySelector('#scene')
        return (
          getComputedStyle(document.querySelector('#backdrop')).backgroundColor === 'rgba(0, 0, 0, 0)' &&
          el.width > 330 &&
          el.height > 330 &&
          el.checkVisibility()
        )
      })
      assert(ok, label + ' was covered')
    }
    const checkButton = async (id) => {
      const found = await button(id).evaluate((el) => {
        const a = el.getBoundingClientRect()
        return (
          a.x >= 0 &&
          a.y >= 0 &&
          a.right <= innerWidth + 1 &&
          a.bottom <= innerHeight + 1 &&
          el.contains(document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2))
        )
      })
      assert(found, id + ' is clipped or obstructed')
    }
    const start = performance.now()
    await shot('atlas')
    await act('tours')
    await checkButton('tour:water-town')
    await act('tour:water-town')
    await mode('ride')
    console.log('from atlas', Math.round(performance.now() - start), 'ms')
    await live('ride')
    assert.match(await page.textContent('#hud'), /上海.*苏州/)
    if (touch) {
      const gas = await page.locator('[data-hold]').boundingBox()
      await point('touchStart', gas.x + gas.width * 0.5, gas.y + gas.height * 0.5)
    } else await page.keyboard.down('Shift')
    await page.waitForFunction(() => +document.querySelector('#km')?.textContent >= 85)
    await page.waitForFunction(
      () => parseInt(document.querySelector('#remaining')?.textContent.match(/\d+/)?.[0]) <= 249
    )
    await snap('sprint')
    await mode('dock', 42000)
    if (touch) await point('touchEnd')
    else await page.keyboard.up('Shift')
    await live('dock')
    assert.deepEqual((await save()).last, { city: 'S02-02', well: 'A', ground: false })
    assert.equal(await page.textContent('.dock h1'), '到苏州了')
    await wait(1580)
    await snap('arrival')
    const clicked = performance.now()
    await act('peek')
    await mode('rise')
    console.log('first cover', Math.round(performance.now() - clicked), 'ms')
    await mode('peek')
    await live('peek')
    await shot('hello')
    assert(!(await button('climb').isVisible()))
    await drag(-width * 0.116, height * 0.056)
    if (!touch) await page.mouse.wheel(0, -137)
    await mode('peek')
    await live('orbit')
    await shot('orbit')
    await act('look')
    await mode('look')
    await drag(-width * 0.084)
    await shot('inside')
    await act('photo')
    await mode('peek')
    await act('closepeek')
    await mode('dock')
    await live('return')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await act('lens:menu')
    await shot('saved')
    await checkButton('resume')
    await act('tours')
    await checkButton('tour:water-town')
    await key('Escape')
    await act('resume')
    await mode('dock')
    await live('resume')
    assert.deepEqual((await save()).cities['S02-02'].seen, ['A'])
    await seed('S02-02', 'B', [60, 60, 0])
    await live('B')
    await shot('teahouse')
    await act('peek')
    await mode('peek')
    await live('B rim')
    await shot('B-rim')
    await act('climb')
    await mode('walk')
    await shot('B-street')
    await act('enter:B')
    await mode('dock')
    assert.deepEqual((await save()).last, { city: 'S02-02', well: 'B', ground: false })
    await seed('S02-02', 'A', [60, 60, 60])
    await act('peek')
    await mode('peek')
    await act('climb')
    await mode('walk')
    await live('walk')
    if (touch) {
      const stick = await page.locator('[data-stick]').boundingBox()
      const x = stick.x + stick.width * 0.5,
        y = stick.y + stick.height * 0.5
      await point('touchStart', x, y)
      await point('touchMove', x + 8, y - 28)
    } else await page.keyboard.down('w')
    await wait(643)
    await snap('roam')
    await button('story:0').waitFor({ timeout: 3500 })
    if (touch) await point('touchEnd')
    else await page.keyboard.up('w')
    const angle = Math.min(942, width) / 3.9
    await drag(-0.705 * angle, -0.035 * height)
    if (touch) await act('story:0')
    else await key('e')
    await shot('greeting')
    assert.equal((await save()).cities['S02-02'].story, true)
    await page.locator('[data-act="story:0"]').filter({ hasText: '跟拍纸船' }).waitFor()
    await act('story:0')
    await wait(4270)
    await shot('sailing')
    assert.match(await button('story:0').textContent(), /回到岸边/)
    if (touch) await act('story:0')
    else await key('Escape')
    await mode('walk')
    assert.match(await button('story:0').textContent(), /跟拍纸船/)
    await act('find')
    await page.locator('.finder span').waitFor()
    console.log('✓ direct departure, live arrival, orbit, resume, both covers, movement, end encounter')
  },
  { touch }
)
