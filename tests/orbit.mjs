import { session } from './session.mjs'
import assert from 'node:assert/strict'

const touch = process.argv.includes('mobile')
await session(
  touch ? 'orbital-phone' : 'orbital',
  async ({ page, act, key, mode, shot, save }) => {
    const { width: w, height: h } = page.viewportSize()
    const viewport = page.locator('.or-map')
    const settle = async () => {
      await page.waitForTimeout(100)
      await page.waitForSelector('.or-map[data-ready][data-still=true]')
    }
    const ports = () => page.locator('.or-port').allTextContents()
    const position = () =>
      page.evaluate(() => {
        const p = document.querySelector('.or-port[aria-label=上海]')?.getBoundingClientRect()
        return p ? { x: p.x, y: p.y } : null
      })
    const down = async (x, y) => {
      await page.mouse.move(x, y)
      await page.mouse.down()
    }
    const checkMap = async (mode) => assert.equal(await viewport.getAttribute('data-map'), mode)
    await settle()
    await checkMap('cut')
    assert.equal(await viewport.getAttribute('data-plane'), 'rail')
    await shot('bridge')
    await act('lens:reveal')
    // The click removes data-plane immediately. Wait for the next settled
    // frame to reproject its button before reading the target coordinates.
    await page.waitForSelector('.or-home[data-still=true]:not([data-plane]) .or-port:visible')
    assert.deepEqual(await ports(), ['上海'])
    const initial = await position()
    assert(initial)
    const { x, y } = initial
    await shot('hero')
    const cdp = touch ? await page.context().newCDPSession(page) : null
    const touchGesture = (type, coords) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: coords.map(([x, y], i) => ({ x, y, id: i + 1, radiusX: 3, radiusY: 3 }))
      })
    if (touch) {
      await touchGesture('touchStart', [[x + 15, y + 15]])
      for (let i = 1; i <= 14; i++)
        await touchGesture('touchMove', [[x + 15 - (w * 0.55 * i) / 14, y + 15 + (h * 0.135 * i) / 14]])
      await touchGesture('touchEnd', [])
    } else {
      await down(x + 15, y + 15)
      await page.mouse.move(x - w * 0.47, y + h * 0.23, { steps: 22 })
      await page.mouse.up()
    }
    await settle()
    assert.equal(await page.locator('#dialog').getAttribute('data-panel'), 'atlas')
    assert(!(await position()) || Math.abs((await position()).x - x) > w * 0.125)
    await shot('turn')
    await act('lens:reset')
    await settle()
    assert(Math.abs((await position()).x - x) < 3)
    if (touch) {
      const points = (i) => [
        [w * (0.44 - 0.009 * i), h * 0.342],
        [w * (0.56 + 0.009 * i), h * 0.342]
      ]
      await touchGesture('touchStart', points(0))
      for (let i = 1; i <= 8; i++) await touchGesture('touchMove', points(i))
      await touchGesture('touchEnd', [])
    } else {
      await page.mouse.move(0.635 * w, h * 0.522)
      await page.mouse.wheel(0, -418)
    }
    await settle()
    const zoomed = await position()
    assert(!zoomed || Math.hypot(zoomed.x - x, zoomed.y - y) > w * 0.04, 'zoom moved the projected point')
    await shot('zoom')
    await act('lens:reset')
    await settle()
    await act('lens:surface')
    await settle()
    await checkMap('surface')
    assert((await ports()).includes('上海'))
    await act('lens:depart')
    await settle()
    await checkMap('plan')
    await key('Escape')
    await settle()
    await checkMap('surface')
    await key('1')
    await settle()
    await checkMap('cut')
    await shot('again')
    // Click the circular gateway itself, independently of its city label or text menu.
    const click = (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
    const aim = (lon, pitch, roll, radius, ox, oy) => {
      const rad = Math.PI / 180
      let x = 0.992 * Math.sin((121.47 - lon) * rad),
        y = -0.016,
        z = 0.992 * Math.cos((121.47 - lon) * rad)
      const p = pitch * rad,
        t = roll * rad
      ;[y, z] = [y * Math.cos(p) - z * Math.sin(p), y * Math.sin(p) + z * Math.cos(p)]
      const k = (radius * Math.sqrt(4.7 * 4.7 - 1)) / (4.7 - z)
      return click(ox + k * (x * Math.cos(t) - y * Math.sin(t)), oy - k * (y * Math.cos(t) + x * Math.sin(t)))
    }
    // The single Shanghai marker now descends directly. City comparison is
    // through the full map. The Hangzhou shaft itself is still a 3D target.
    await act('lens:depart')
    await settle()
    await act('choose:S02-01')
    await page.locator('.or-pick').waitFor()
    await settle()
    assert.equal(await page.locator('.or-city').innerText(), '上海')
    await act('pick:S02-06')
    await settle()
    assert.equal(await page.locator('.or-city').innerText(), '杭州')
    await shot('station')
    const [lng, lat] = [120.1551, 30.2741]
    const a = (lng * Math.PI) / 180
    const cut =
      0.265 +
      0.032 * Math.sin(3 * a + 1) +
      0.024 * Math.cos(8 * a - 2) +
      0.012 * Math.sin(18 * a + 3.8) +
      0.006 * Math.cos(34 * a + 1) +
      0.004 * Math.sin(52 * a + 2.62)
    await aim(
      lng - 4,
      (lat + (cut * (1 - lat / 90) * 180) / Math.PI) * 0.59,
      12,
      1.38 * (touch ? Math.min(w * 0.478, h * 0.223) : 0.475 * h),
      w * (touch ? 0.5 : 0.647),
      h * (touch ? 0.316 : 0.483)
    )
    await mode('dock')
    assert.equal((await save()).last.city, 'S02-06')
    await page.waitForTimeout(800)
    await shot('entered')
    console.log('✓ real gestures, reset, surface, full map, Escape, Shanghai picker, shaft entry into Hangzhou')
  },
  { touch }
)
