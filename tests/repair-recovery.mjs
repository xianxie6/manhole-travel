// Go through the actual route and HUD. The dedicated workshop has its own
// graphics recovery path, so verifying it cannot stand in for a real stop.
import assert from 'node:assert/strict'
import { session } from './session.mjs'

const mobile = process.argv.includes('mobile')
await session(
  'repair-resume' + (mobile ? '-phone' : ''),
  async ({ page, mode, key, seed, act, save, shot }) => {
    const city = 'S02-02'
    const best = async () => (await save()).cities[city].best
    const idle = async () => page.locator('body:not([data-inspecting]) .bench').waitFor()
    const pins = () => page.locator('.droplet.sealed').count()
    const pause = page.locator('.pause-pane')
    const points = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('.droplet')].map((el) => {
          const m = el.getScreenCTM()
          return [m.e, m.f]
        })
      )
    const touch = mobile ? await page.context().newCDPSession(page) : null
    const finger = (type, ...contacts) =>
      touch.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: contacts.map(([x, y], id) => ({ x, y, id }))
      })
    await seed(city, 'B', [60, 0, 0])
    await act('next')
    await mode('fault', 31000)
    await act('fix')
    await mode('repair')
    await idle()
    const p = await points()
    assert.equal(p.length, 9)
    if (mobile) {
      // The second fingertip lands on the last leak, far from the brush.
      await finger('touchStart', p[0])
      await finger('touchStart', p[0], p[8])
      await finger('touchMove', p[1], p[8])
      await finger('touchMove', p[2], p[8])
    } else {
      await page.mouse.move(...p[0])
      await page.mouse.down()
      await page.mouse.move(...p[1], { steps: 3 })
      await page.mouse.move(...p[2], { steps: 3 })
    }
    await key('p')
    await pause.waitFor()
    if (mobile) await finger('touchCancel')
    else await page.mouse.up()
    assert.equal(await pins(), 3)
    assert.deepEqual(await best(), [60, 0, 0])
    await page.setViewportSize(mobile ? { width: 852, height: 393 } : { width: 1050, height: 690 })
    await act('back')
    await pause.waitFor({ state: 'hidden' })
    await idle()
    assert.equal(await pins(), 3)
    console.log('✓ pause mid-stroke and resize without an extra seal or credit')
    if (!mobile) {
      const supported = await page.evaluate(() => {
        const gl = document.querySelector('#scene').getContext('webgl2')
        const ext = gl.getExtension('WEBGL_lose_context')
        if (!ext) return false
        window.restoreGraphics = () => ext.restoreContext()
        ext.loseContext()
        return true
      })
      assert.equal(supported, true)
      await pause.waitFor()
      await page.waitForTimeout(270)
      await page.evaluate(() => window.restoreGraphics())
      await page.locator('#toast').filter({ hasText: '画面已恢复' }).waitFor({ state: 'attached' })
      await act('back')
      await pause.waitFor({ state: 'hidden' })
      await idle()
      console.log('✓ restored WebGL in the main game')
    }
    await shot('resume')
    assert.equal(await pins(), 3)
    const q = await points()
    if (mobile) {
      await finger('touchStart', q[3])
      for (const p of q.slice(4)) await finger('touchMove', p)
      await finger('touchEnd')
    } else {
      await page.mouse.move(...q[3])
      await page.mouse.down()
      for (const p of q.slice(4)) await page.mouse.move(...p, { steps: 3 })
      await page.mouse.up()
    }
    await page.locator('.bench.finished').waitFor()
    assert.deepEqual(await best(), [60, 50, 0])
    await mode('reward')
    await page.waitForTimeout(980)
    await shot('reward')
    assert.deepEqual(await best(), [60, 50, 0])
    await page.reload({ waitUntil: 'domcontentloaded' })
    await act('resume')
    await mode('dock')
    assert.deepEqual(await best(), [60, 50, 0])
    await act('pause')
    await act('home')
    await mode('home')
    await act('guide')
    const link = page.locator('a[href="#workshop"]')
    if (mobile) await link.tap()
    else await link.click()
    await page.locator('body.workshop .bench').waitFor()
    await act('tool:1')
    await act('abandon')
    await page.locator('.or-home').waitFor()
    assert.ok(!page.url().includes('#workshop'))
    await act('resume')
    await mode('dock')
    assert.deepEqual(await best(), [60, 50, 0])
    console.log('✓ complete, reload, open practice from the handbook and return to the same city')
  },
  { touch: mobile }
)
