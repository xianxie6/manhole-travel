// Exercise the normal DOM/Controls path, including native touch input,
// viewport changes and an interrupted GPU context. No simulated score calls.
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { mkdir } from 'node:fs/promises'
const args = new Set(process.argv.slice(2)),
  mobile = args.has('mobile')
const safari = args.has('webkit'),
  offline = args.has('offline')
const base = offline
  ? pathToFileURL(process.env.GAME_FILE || 'output/井盖旅行社.html').href
  : process.env.BASE_URL || 'http://127.0.0.1:5276/'
const folder = process.env.OUTPUT || 'output/playwright/workshop'
const label = [
  offline ? 'file' : 'web',
  safari ? 'webkit' : 'chrome',
  mobile ? 'phone' : 'desktop',
  args.has('low') ? 'low' : 'auto'
].join('-')
const errors = []
const browser = await (safari ? webkit : chromium).launch({
  headless: true,
  ...(safari ? { executablePath: process.env.WEBKIT_PATH } : { channel: 'chrome' })
})
const viewport = mobile ? { width: 393, height: 852 } : { width: 1366, height: 768 }
const page = await browser.newPage({
  viewport,
  isMobile: mobile,
  hasTouch: mobile,
  deviceScaleFactor: 1,
  reducedMotion: args.has('low') ? 'reduce' : 'no-preference'
})
const actName = (key) => page.locator('[data-act="' + key + '"]')
const act = (key) => (mobile ? actName(key).tap() : actName(key).click())
// CDP supplies continuous touch in Chromium. In mobile WebKit use real
// touchscreen taps and the browser's mouse pointer for continuous strokes.
const cdp = mobile && !safari ? await page.context().newCDPSession(page) : null
if (mobile && safari) console.log('WebKit phone viewport, touch taps and mouse drags')
async function trace(points, midway) {
  const coords = await page.evaluate((points) => {
    const m = document.getElementById('mechanism').getScreenCTM()
    return points.map(([x, y]) => {
      const p = new DOMPoint(x, y).matrixTransform(m)
      return [p.x, p.y]
    })
  }, points)
  if (cdp) {
    const finger = (type, point) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [{ x: point[0], y: point[1] }] : [] })
    await finger('touchStart', coords[0])
    for (let i = 1; i < coords.length; i++) {
      await finger('touchMove', coords[i])
      if (i === Math.floor(coords.length / 2) && midway) await midway()
    }
    await finger('touchEnd')
  } else {
    await page.mouse.move(...coords[0])
    await page.mouse.down()
    for (let i = 1; i < coords.length; i++) {
      await page.mouse.move(...coords[i], { steps: 3 })
      if (i === Math.floor(coords.length / 2) && midway) await midway()
    }
    await page.mouse.up()
  }
}
const saveKey = 'manhole:travel:1'
const fixture = JSON.stringify({
  version: 1,
  last: { city: 'S02-02', well: 'B', ground: false },
  cities: { 'S02-02': { best: [50, 60, 0] } },
  settings: { quality: args.has('low') ? 'low' : 'auto', gentle: args.has('low'), mute: true }
})
const record = () => page.evaluate((key) => localStorage.getItem(key), saveKey)
const screenshot = async (name, wait = 550) => {
  await page.waitForTimeout(wait)
  await page.screenshot({ path: join(folder, label + '-' + name + '.png') })
}
const result = async (precise) => {
  await page.locator('.bench.finished').waitFor()
  assert.equal(await page.textContent('#repair-result'), precise ? '精准维修' : '水流已恢复')
  assert.equal(await record(), fixture)
}
try {
  await mkdir(folder, { recursive: true })
  page.setDefaultTimeout(16000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  if (offline) {
    await page.context().setOffline(true)
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push('network request ' + r.url())
    })
  }
  await page.addInitScript(
    ({ key, save }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, save)
    },
    { key: saveKey, save: fixture }
  )
  await page.goto(base + '#workshop', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#mechanism')
  await screenshot('sleeve')
  for (let n = 0; n < 2; n++) {
    await page.waitForFunction(
      () => Math.abs(document.querySelector('#sleeve').transform.baseVal.getItem(0).matrix.e - 250) > 99
    )
    await act('lock')
  }
  await act('assist')
  await result(false)
  await act('again')
  await page.waitForFunction(
    () => Math.abs(document.querySelector('#sleeve').transform.baseVal.getItem(0).matrix.e - 250) < 11
  )
  // One down stroke on the 3D band can also lock it directly.
  const centre = await page.locator('#mechanism').boundingBox()
  if (mobile) await page.touchscreen.tap(centre.x + centre.width / 2, centre.y + centre.height / 2)
  else await page.mouse.click(centre.x + centre.width / 2, centre.y + centre.height / 2)
  await page.locator('.bench.finished').waitFor()
  await screenshot('locked')
  console.log('✓ miss, assistance, retry, direct lock')
  await act('tool:1')
  const points = await page.evaluate(() =>
    [...document.querySelectorAll('.droplet')].map((el) => {
      const m = el.transform.baseVal.getItem(0).matrix
      return [m.e, m.f]
    })
  )
  assert.equal(points.length, 9)
  await screenshot('leaks')
  await trace(points.slice(0, 3))
  assert.equal(await page.locator('.sealed').count(), 3)
  if (!safari && !args.has('low')) {
    const loss = await page.evaluate(() => {
      const gl = document.getElementById('scene').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_lose_context')
      if (!ext) return false
      window.restoreGraphics = () => ext.restoreContext()
      ext.loseContext()
      return true
    })
    assert.ok(loss, 'context recovery is part of this run')
    await page.waitForSelector('#toast.on')
    await page.waitForTimeout(240)
    await page.evaluate(() => window.restoreGraphics())
    await page.waitForSelector('#toast.on', { state: 'detached' })
  }
  await page.setViewportSize(mobile ? { width: 852, height: 393 } : { width: 1024, height: 718 })
  await screenshot('restore')
  assert.equal(await page.locator('.sealed').count(), 3)
  await trace(points.slice(3))
  await result(false)
  await page.setViewportSize(viewport)
  await act('again')
  await trace(points.reverse(), () => screenshot('roller', 98))
  await result(true)
  await screenshot('sealed')
  if (!mobile) {
    await page.keyboard.press('r')
    for (let i = 0; i < 9; i++) await page.keyboard.press('Space')
    await result(false)
  }
  console.log('✓ resize, interruption, continuing, reverse stroke, save untouched')
  await act('tool:2')
  await screenshot('bends')
  await act('elbow:0')
  await act('elbow:0')
  await page.locator('#pipe0.live').waitFor()
  await screenshot('first')
  await act('elbow:1')
  await result(true)
  await screenshot('flow', 1060)
  if (!mobile) {
    await act('again')
    await actName('elbow:0').focus()
    await page.keyboard.press('Space')
    await page.keyboard.press('Enter')
    await page.keyboard.press('2')
    await result(true)
  }
  console.log('✓ bent pipes, bottom then top')
  await act('tool:3')
  await screenshot('wheel')
  for (let i = 0; i < 8; i++) await act('lock')
  await result(false)
  await act('again')
  await trace(
    Array.from({ length: 44 }, (_, i) => [
      142 + 83 * Math.sin((i * Math.PI) / 20),
      111 - 83 * Math.cos((i * Math.PI) / 20)
    ]),
    () => screenshot('half-open', 154)
  )
  await result(true)
  await screenshot('clear')
  assert.equal(await record(), fixture)
  console.log('✓ incremental and continuous wheel, practice leaves story progress intact')
  await act('abandon')
  await page.waitForSelector('.or-home')
  assert.ok(!page.url().includes('#workshop'))
  assert.deepEqual(errors, [])
  console.log('✓ ' + label + ' returned to the game')
} catch (e) {
  await page.screenshot({ path: join(folder, label + '-failure.png') }).catch(() => {})
  console.error(label, errors)
  throw e
} finally {
  await browser.close()
}
