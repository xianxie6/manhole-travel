import { session } from './session.mjs'
import assert from 'node:assert/strict'

const touch = process.argv.includes('mobile')
await session(
  touch ? 'line-phone' : 'line',
  async ({ page, act, key, mode, shot, save }) => {
    const ticket = page.locator('.or-ride')
    const cities = () => ticket.locator('b').allTextContents()
    const click = (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
    await page.waitForSelector('.or-map[data-ready][data-still=true]')
    await act('lens:depart')
    await page.waitForSelector('[data-map=plan] .or-port')
    await shot('world')
    const pick = async () => {
      if (touch) await click(154, 209)
      else await click(502, 219)
      await ticket.waitFor({ timeout: 3000 })
      assert.deepEqual(await cities(), ['纽约', '伦敦'])
    }
    await pick()
    await shot('selected')
    await act('lens:reverse')
    assert.deepEqual(await cities(), ['伦敦', '纽约'])
    await shot('reversed')
    await key('Escape')
    assert(await ticket.isHidden())
    assert.equal(await page.locator('.or-map').getAttribute('data-map'), 'plan')
    await pick()
    await act('express')
    await mode('ride')
    assert.equal((await save()).last.city, 'S13-06')
    await shot('atlantic')
    await page.keyboard.down('Shift')
    await mode('dock', 54000)
    await page.keyboard.up('Shift')
    const last = await save()
    assert.equal(last.last.city, 'S08-01')
    assert.match(await page.locator('.dock h1').innerText(), /伦敦/)
    await shot('London')
    console.log('✓ Atlantic trunk to London, direction exchange, cancellation and actual arrival')
  },
  { touch }
)
