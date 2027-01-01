// Reproduce the reported issue through public controls on the real build.
// Observe actual Three.js canvas lettering; a correct final HUD alone missed
// the old Shanghai sign. Multiple renders can reuse the same gantry texture.
import { session } from './session.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const touch = process.argv.includes('mobile')
const gentle = process.argv.includes('gentle')
const keyboard = process.argv.includes('keyboard')
const pick = process.argv.includes('pick')
const title = [
  'mexico',
  touch ? 'phone' : 'desktop',
  pick ? 'list' : keyboard ? 'enter' : 'globe',
  gentle ? 'gentle' : 'dive'
].join('-')
const folder = process.env.STUDY || 'output/playwright/addresses'
await mkdir(folder, { recursive: true })
await session(
  title,
  async ({ page, enter, act, mode, key, button, save }) => {
    await page.addInitScript(() => {
      const text = CanvasRenderingContext2D.prototype.fillText
      window.lettering = { sign: [], wells: [] }
      CanvasRenderingContext2D.prototype.fillText = function (...args) {
        if (this.canvas.width === 768) {
          if (this.canvas.height === 192 && args[0] !== 'A') window.lettering.sign.push(args[0])
          if (this.canvas.height === 384 && args[2] === 305) window.lettering.wells.push(args[0])
        }
        return text.apply(this, args)
      }
    })
    await enter()
    const snap = async (step) => page.screenshot({ path: folder + '/' + title + '-' + step + '.png' })
    const ready = async () => {
      await page.waitForTimeout(145)
      await page.waitForSelector('.or-map[data-ready][data-still=true]')
    }
    const check = async (well) => {
      await mode('dock', 22000)
      await page.waitForSelector('#iris.dive, #backdrop .film', { state: 'detached', timeout: 18000 })
      await page.locator('.dock-copy').waitFor()
      const stop = well === 'A' ? '金顶井 A' : '彩巷井 B'
      assert.equal(await page.locator('.dock-copy .overline').textContent(), stop)
      assert.equal(await page.locator('.city-name span').textContent(), '墨西哥城')
      assert.equal(await page.locator('body[data-exchange]').count(), 0)
      assert.equal(await page.evaluate(() => window.lettering.wells.at(-1)), 'MEXICO CITY   /   ' + well)
      assert.deepEqual((await save()).last, { city: 'S14-01', well, ground: false })
    }
    await page.waitForSelector('.or-home[data-ready] .or-port')
    if (pick) {
      await act('all')
      for (const [query, expected] of [
        ['柏林', '柏林'],
        ['Dali', '大理'],
        ['Fes', '菲斯'],
        ['圣地亚哥', '圣地亚哥'],
        ['México City', '墨西哥城'],
        ['S14-01', '墨西哥城']
      ]) {
        await page.fill('#query', query)
        assert.equal(await page.locator('.city-card strong').first().textContent(), expected)
      }
      await act('choose:S14-01')
      await ready()
      await act('pick:S14-02')
      await act('pick:S14-01')
      await ready()
      assert.equal(await page.locator('.or-city').textContent(), '墨西哥城')
      await snap('01')
      await act('start')
    } else {
      await key('2')
      await ready()
      if (touch && process.argv.includes('webkit')) {
        // WebKit has no Chrome DevTools touch protocol. Use its native pointer
        // to rotate in the phone viewport, then tap the projected pin below.
        for (let j = 0; j < 2; j++) {
          await page.mouse.move(325, 285)
          await page.mouse.down()
          await page.mouse.move(82, 366.25, { steps: 14 })
          await page.mouse.up()
        }
      } else if (touch) {
        const cdp = await page.context().newCDPSession(page)
        const move = (type, t) =>
          cdp.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: t === null ? [] : [{ id: 1, x: 325 - 243 * t, y: 285 + 81.25 * t }]
          })
        for (let j = 0; j < 2; j++) {
          await move('touchStart', 0)
          for (let i = 1; i <= 14; i++) await move('touchMove', i / 14)
          await move('touchEnd', null)
        }
      } else {
        await page.mouse.move(1090, 180)
        await page.mouse.down()
        await page.mouse.move(197, 479, { steps: 14 })
        await page.mouse.up()
      }
      await ready()
      const marker = page.locator('.or-port.current')
      assert.equal(await marker.getAttribute('aria-label'), '墨西哥城')
      assert.equal(await marker.getAttribute('data-act'), 'board:S14-01')
      await snap('01')
      if (keyboard) await key('Enter')
      else if (touch) {
        const pin = await marker.locator('circle:last-child').boundingBox()
        await page.touchscreen.tap(pin.x + pin.width / 2, pin.y + pin.height / 2)
      } else await marker.locator('span').click()
    }
    if (!gentle) {
      await page.waitForTimeout(564)
      await snap('02')
      assert.equal(await page.evaluate(() => window.lettering.sign.at(-1)), '墨西哥城')
    }
    await check('A')
    await page.waitForTimeout(520)
    await snap('03')
    await act('peek')
    await mode('peek', 26000)
    await page.locator('#backdrop img.film').evaluate((img) => img.decode())
    assert(
      await page
        .locator('#backdrop img.film')
        .evaluate(
          (img) =>
            img.naturalWidth > 0 &&
            (window.tripArtwork
              ? img.currentSrc === window.tripArtwork['S14-01']
              : img.currentSrc.endsWith('/art/S14-01.webp'))
        )
    )
    await page.waitForTimeout(580)
    await snap('04')
    await act('closepeek')
    await check('A')
    await act('pause')
    await act('home')
    await act('lens:menu')
    assert.match(await button('resume').innerText(), /墨西哥城.*金顶井/)
    await act('resume')
    await check('A')
    // An imported letter can be unfinished while the user has since travelled.
    // Resume must respect the city AND well shown on the ticket.
    await page.evaluate(() =>
      sessionStorage.setItem(
        'fixture',
        JSON.stringify({
          version: 1,
          cities: {
            'S02-02': { best: [50, 60, 60] },
            'S02-06': { best: [60, 50, 60] },
            'S14-01': { best: [60, 0, 0] }
          },
          last: { city: 'S14-01', well: 'B', ground: false },
          letter: { chapter: 'echo', bells: 7, lastBell: 1, trip: 1 },
          settings: { mute: true, gentle: true }
        })
      )
    )
    await page.reload({ waitUntil: 'domcontentloaded' })
    await act('lens:menu')
    assert.match(await button('resume').innerText(), /墨西哥城.*彩巷井/)
    await act('resume')
    await check('B')
    const saved = await save()
    assert.equal(saved.letter.chapter, 'echo')
    assert.deepEqual(saved.cities['S14-01'].best, [60, 0, 0])
    await snap('05')
    console.log('✓ S14-01 globe or picker, well sign, Mexico panorama, resume at A and B, unfinished letter')
  },
  { touch, gentle }
)
