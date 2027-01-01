import { controlDriver } from '../scripts/controls.mjs'
import { mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const engine = process.argv.includes('webkit') ? 'webkit' : 'chromium'
const module = await import(process.env.PLAYWRIGHT_LIB || 'playwright')
const base =
  process.env.BASE_URL ||
  (process.argv.includes('offline')
    ? pathToFileURL(process.env.GAME_FILE || 'output/井盖旅行社.html').href
    : process.argv.includes('dev')
      ? 'http://127.0.0.1:5276/'
      : 'http://127.0.0.1:4276/')
const directory = 'output/playwright'
await mkdir(directory + '/descent', { recursive: true })

export async function session(title, test, opts = {}) {
  const browser = await module[engine].launch({
    headless: true,
    ...(engine === 'chromium' ? { channel: 'chrome' } : { executablePath: process.env.WEBKIT_PATH })
  })
  const mobile = opts.touch || false,
    errors = []
  const page = await browser.newPage({
    viewport: mobile ? { width: 393, height: 852 } : { width: 1280, height: 720 },
    hasTouch: mobile,
    isMobile: mobile,
    deviceScaleFactor: 1,
    reducedMotion: opts.gentle ? 'reduce' : 'no-preference'
  })
  page.setDefaultTimeout(engine === 'webkit' ? 30000 : 10000)
  page.on('pageerror', (err) => {
    console.error(err)
    errors.push(err.message)
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.error(msg.text().slice(0, 180))
      if (!opts.network) errors.push(msg.text())
    }
  })
  if (base.startsWith('file:')) {
    await page.context().setOffline(true)
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push('Network request in offline game ' + r.url())
    })
  }
  const enter = () => page.goto(base, { waitUntil: 'domcontentloaded' })
  const { act, button } = controlDriver(page, mobile)
  const key = (k) => page.keyboard.press(k)
  const mode = (m, timeout = engine === 'webkit' ? 35000 : 16000) =>
    page.locator('body[data-mode=' + m + ']').waitFor({ state: 'attached', timeout })
  const shot = async (name) => {
    await page.waitForTimeout(445)
    await page.screenshot({ path: directory + '/' + title + '-' + name + '.png' })
  }
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('manhole:travel:1') || '{}'))
  await page.addInitScript(() => {
    const incoming = sessionStorage.getItem('fixture')
    if (incoming) {
      localStorage.setItem('manhole:travel:1', incoming)
      sessionStorage.removeItem('fixture')
    }
  })
  const seed = async (city, well = 'A', best = [0, 0, 0], ground = false) => {
    await page.evaluate(
      ({ city, well, best, ground }) =>
        sessionStorage.setItem(
          'fixture',
          JSON.stringify({
            version: 1,
            last: { city, well, ground },
            cities: { [city]: { best } },
            settings: { mute: true, gentle: matchMedia('(prefers-reduced-motion:reduce)').matches }
          })
        ),
      { city, well, best, ground }
    )
    await page.reload({ waitUntil: 'domcontentloaded' })
    await act('resume')
    await mode(ground ? 'walk' : 'dock')
  }
  try {
    await enter()
    await test({ page, enter, act, mode, button, key, save, shot, seed, base })
    assert.deepEqual(errors, [])
    console.log('✓', title, engine)
  } catch (e) {
    console.error(
      (
        await page
          .locator('body')
          .innerText({ timeout: 1500 })
          .catch(() => '')
      ).slice(0, 400)
    )
    await shot('failure').catch(() => {})
    throw e
  } finally {
    await browser.close()
  }
}
