import { session } from './session.mjs'
import assert from 'node:assert/strict'

await session(
  'descent/recovery',
  async ({ base, page, key, act, mode, save, shot }) => {
    const home = () => page.waitForSelector('.or-home[data-ready=true][data-still=true]')
    const arrival = async () => {
      await mode('dock', 24000)
      await page.waitForSelector('body[data-exchange]:not([data-arriving]) .hall-sign')
      assert.equal((await save()).last.city, 'S02-01')
    }
    await home()
    if (!base.startsWith('file:')) {
      const denied = '**/art/estuaries.webp'
      await page.route(denied, (r) => r.abort('internetdisconnected'))
      await page.reload({ waitUntil: 'domcontentloaded' })
      await home()
      assert.equal(await page.locator('.or-map[data-plane=rail]').count(), 0)
      await act('board:S02-01')
      await arrival()
      await page.locator('#iris.dive').waitFor({ state: 'detached' })
      await shot('no-horizon')
      await page.unroute(denied)
      console.log('✓ omitted movie texture, playable station')
    }
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.or-home[data-plane=rail][data-still=true]')
    await key('Enter')
    await page.waitForSelector('.or-home[data-flight=flyover]')
    const lost = await page.evaluate(() => {
      const context = document.querySelector('.or-scene canvas').getContext('webgl2')
      const api = context.getExtension('WEBGL_lose_context')
      if (!api) return false
      api.loseContext()
      setTimeout(() => api.restoreContext(), 235)
      return true
    })
    assert(lost)
    await arrival()
    await key('Escape')
    await act('home')
    await home()
    await page.waitForSelector('.or-home:not([data-lost])')
    await act('board:S02-01')
    await page.waitForSelector('.or-home[data-flight=river]')
    await key('Escape')
    await arrival()
    await shot('again')
    await act('peek')
    await mode('peek')
    console.log('✓ interrupted flight, WebGL loss and recovery, repeat flight, skip and peek')
  },
  { network: true }
)
