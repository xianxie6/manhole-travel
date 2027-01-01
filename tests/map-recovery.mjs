import assert from 'node:assert/strict'
import { session } from './session.mjs'
await session(
  'map-recovery',
  async ({ page, act, shot, key, base }) => {
    const settled = () => page.waitForSelector('.or-map[data-still=true]')
    await settled()
    // Enter full map again and pick precisely the same city as before.
    await act('choose:S02-01')
    await settled()
    await act('lens:plan')
    await page.waitForSelector('[data-map=plan] .or-port[aria-label="上海"]')
    await act('choose:S02-01')
    await settled()
    assert.equal(await page.locator('.or-map').getAttribute('data-map'), 'cut')
    assert(await page.locator('[data-act=start]').isVisible())
    await act('atlas')
    await settled()
    await act('lens:depart')
    await key('Enter')
    await page.waitForSelector('#query')
    await key('Escape')
    await settled()
    assert.equal(await page.locator('.or-map').getAttribute('data-map'), 'plan')
    await key('Escape')
    await settled()
    await shot('before')
    const found = await page.evaluate(() => {
      const canvas = document.querySelector('.or-scene canvas')
      const gl = canvas.getContext('webgl2')
      const api = gl.getExtension('WEBGL_lose_context')
      if (!api) return false
      window.recover = () => api.restoreContext()
      api.loseContext()
      return true
    })
    assert(found)
    await page.waitForSelector('.or-map[data-lost]')
    await shot('lost')
    await page.evaluate(() => window.recover())
    await page.locator('.or-map[data-lost]').waitFor({ state: 'detached' })
    await settled()
    await shot('restored')
    assert(
      await page.evaluate(() => {
        const gl = document.querySelector('.or-scene canvas').getContext('webgl2')
        return !gl.isContextLost() && gl.getError() === gl.NO_ERROR
      })
    )
    await act('lens:plan')
    await page.waitForSelector('.or-port[aria-label="巴黎"]')
    await act('choose:S08-16')
    await settled()
    assert.equal(await page.locator('.or-city').innerText(), '巴黎')
    if (!base.startsWith('file:')) {
      // Hold a single missing texture. The directory and all 540 stations should
      // remain operational and a fresh renderer should replace the failed one.
      const asset = '**/art/orbit-height.webp'
      await page.route(asset, (r) => r.abort('internetdisconnected'))
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForSelector('.or-map[data-error]')
      await page.locator('.or-standby button').click()
      assert.equal(await page.locator('.city-card').count(), 540)
      await page.unroute(asset)
      await page.fill('#query', 'S08-01')
      await act('choose:S08-01')
      await settled()
      assert.equal(await page.locator('.or-city').innerText(), '伦敦')
    }
    console.log('✓ reselect, list, Escape, loss and restore, fallback directory')
  },
  { gentle: true, network: true }
)
