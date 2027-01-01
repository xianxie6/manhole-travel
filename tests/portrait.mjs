// Check actual downloads from the photo booth and the untouched camera behind it.
import { session } from './session.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const touch = process.argv.includes('mobile')
const gentle = process.argv.includes('gentle')
const prefix =
  'portrait' +
  (touch ? '-mobile' : '') +
  (gentle ? '-gentle' : '') +
  (process.argv.includes('webkit') ? '-webkit' : '')
await session(
  prefix,
  async ({ page, seed, shot, act, key, button, mode, save }) => {
    const shutter = 'picture:save'
    const change = 'picture:portrait'
    const reset = 'picture:reset'
    const field = page.locator('.compose-surface')
    const light = page.locator('#photo-light'),
      zoom = page.locator('#photo-zoom')
    const inSight = async () => {
      const blocked = await page.locator('.viewfinder').evaluate((root) =>
        [...root.querySelectorAll('button,input')]
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return (
              r.left < -0.5 ||
              r.top < -0.5 ||
              r.right > innerWidth + 0.5 ||
              r.bottom > innerHeight + 0.5 ||
              !el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
            )
          })
          .map((el) => el.dataset.act || el.id)
      )
      assert.deepEqual(blocked, [])
    }
    const grab = async (name, portrait = true) => {
      const pending = page.waitForEvent('download')
      await act(shutter)
      const download = await pending
      if (portrait) assert.match(download.suggestedFilename(), /^井盖旅行社-小小送信员-\d+\.png$/)
      else assert(!download.suggestedFilename().includes('小小送信员'))
      const target = 'output/playwright/' + prefix + '-save-' + name + '.png'
      await download.saveAs(target)
      const bytes = await readFile(target)
      const dims = await page.locator('#scene').evaluate((c) => [c.width, c.height])
      assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], dims)
      assert(bytes.length > 31500)
      return bytes
    }
    await seed('S02-02', 'A', [60, 60, 0])
    await act('peek')
    await mode('peek')
    await page.waitForTimeout(1190)
    if (touch) {
      await act('pause')
      await act('framing')
    } else await key('c')
    await field.waitFor()
    const before = await save()
    await inSight()
    await zoom.fill('1.15')
    await light.fill('0.15')
    const natural = await grab('actual', false)
    await act(change)
    await inSight()
    await shot('start')
    assert.equal(await button(change).getAttribute('aria-pressed'), 'true')
    assert.equal(await zoom.inputValue(), '1')
    const original = await grab('front')
    if (gentle) {
      await page.waitForTimeout(205)
      assert(original.equals(await grab('paused')), 'reduced-motion portrait advanced')
    }
    await (touch ? field.tap() : field.click())
    await page.locator('[data-act="picture:portrait"]').waitFor({ state: 'hidden' })
    await shot('clean')
    await (touch ? field.tap() : field.click())
    await button(change).waitFor()
    const { width: w, height: h } = page.viewportSize()
    const x = w * 0.46,
      y = h * 0.51
    // WebKit's Playwright port has taps but no CDP drag stream. Exercise
    // the same pointer capture handler with a real mouse there. Keep the
    // touch drag in Chromium and tap navigation on both mobile viewports.
    const touchDrag = touch && !process.argv.includes('webkit')
    await field.evaluate((el) => {
      el.addEventListener('pointermove', (e) => {
        if (e.buttons === 1 && el.hasPointerCapture(e.pointerId)) el.dataset.draggedBy = e.pointerType
      })
    })
    if (touchDrag) {
      const cdp = await page.context().newCDPSession(page)
      for (const type of ['touchStart', 'touchMove', 'touchEnd'])
        await cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x: type === 'touchMove' ? x + w * 0.34 : x, y, id: 5 }]
        })
      await cdp.detach()
    } else {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + Math.min(303, w * 0.34), y - 26, { steps: 6 })
      await page.mouse.up()
    }
    assert.equal(await field.getAttribute('data-dragged-by'), touchDrag ? 'touch' : 'mouse')
    await zoom.fill('1.55')
    await light.fill('-0.25')
    await shot('turned')
    assert(!(await grab('angled')).equals(original))
    await act(reset)
    assert.equal(await light.inputValue(), '0')
    await act(change)
    assert.equal(await button(change).getAttribute('aria-pressed'), 'false')
    assert.equal(await zoom.inputValue(), '1.15')
    assert.equal(await light.inputValue(), '0.15')
    const restored = await grab('restored', false)
    assert(restored.equals(natural), 'scene changed while photographing traveller')
    await act(change)
    if (touch) {
      for (const [width, height] of [
        [852, 393],
        [390, 696],
        [768, 1024],
        [568, 320],
        [320, 568],
        [393, 852]
      ]) {
        await page.setViewportSize({ width, height })
        await shot('screen-' + width)
        await inSight()
      }
    }
    await act('back')
    if (touch) await act('back')
    await mode('peek')
    assert.deepEqual(await save(), before)
    await act('climb')
    await mode('walk')
    await shot('resumed')
    console.log('✓ stage restored and trip left intact')
  },
  { touch, gentle }
)
