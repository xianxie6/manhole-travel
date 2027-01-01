import { session } from './session.mjs'
import assert from 'node:assert/strict'
const touch = process.argv.includes('mobile')
const title = 'courier-link' + (touch ? '-phone' : '') + (process.argv.includes('webkit') ? '-wk' : '')
await session(
  title,
  async ({ page, base, save, shot, act, key }) => {
    const before = await save()
    // Load from a fresh document. Also exercise a change of hash on an existing map.
    const direct = new URL(base)
    direct.searchParams.set('visit', 'character')
    direct.hash = 'portrait'
    await page.goto(direct.href, { waitUntil: 'domcontentloaded' })
    const camera = page.locator('.viewfinder.portrait-view')
    await camera.waitFor({ timeout: 35000 })
    assert.equal(await camera.locator('.compose-head [data-act="back"]').count(), 1)
    assert.equal(await camera.locator('strong span').innerText(), '小小送信员')
    await shot('first')
    if (!touch) {
      await page.locator('#photo-zoom').fill('1.85')
      await page.mouse.move(179, 235, { steps: 4 })
      await shot('left')
      await page.mouse.move(1147, 194, { steps: 4 })
      await shot('right')
    }
    assert.deepEqual(await save(), before)
    await act('back')
    await page.locator('.or-home').waitFor()
    if (!base.startsWith('file:')) assert.equal(new URL(page.url()).hash, '')
    await shot('map')
    assert.deepEqual(await save(), before)
    if (new URL(page.url()).hash !== '#portrait') {
      await page.evaluate(() => (location.hash = '#portrait'))
      await camera.waitFor({ timeout: 25000 })
      await key('Escape')
      await page.locator('.or-home').waitFor()
    }
    assert.deepEqual(await save(), before)
  },
  { touch }
)
