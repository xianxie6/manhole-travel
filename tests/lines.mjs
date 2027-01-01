import assert from 'node:assert/strict'
import { session } from './session.mjs'
const touch = process.argv.includes('mobile')
await session(
  touch ? 'trunks-phone' : 'trunks',
  async ({ page, act, button, key, shot }) => {
    const settle = async () => {
      await page.waitForSelector('.or-map[data-ready][data-still=true]')
      await page.waitForTimeout(65)
    }
    const card = page.locator('.or-ride')
    const names = () => card.locator('.or-end b').allTextContents()
    const index = page.locator('dialog.or-directory')
    const rows = index.locator('[data-route]')
    const click = async (el) => (touch ? el.tap() : el.click())
    await settle()
    await act('lens:plan')
    await settle()
    await shot('all')
    // In the overview this orange line lies less than one touch target
    // from the unlabelled Winnipeg dot. The visible line must win.
    if (touch) await page.touchscreen.tap(98.2, 213.7)
    else await page.mouse.click(319.7, 234.7)
    await card.waitFor({ timeout: 3000 })
    assert.deepEqual(await names(), ['温哥华', '纽约'])
    await act('lens:clear')
    await settle()
    await act('lens:lines')
    await index.waitFor()
    await shot('directory')
    assert.equal(await rows.count(), 32)
    assert.equal(await index.locator('option').count(), 19)
    assert.equal(await page.locator('dialog[open]').count(), 1)
    await key('Escape')
    await index.waitFor({ state: 'detached' })
    assert.equal(await page.locator('.or-map').getAttribute('data-map'), 'plan')
    await act('lens:lines')
    await index.locator('select').selectOption({ label: '巴黎出发' })
    assert.equal(await rows.count(), 3)
    const short = page.getByRole('button', { name: '巴黎到伦敦' })
    await click(short)
    await settle()
    await card.waitFor()
    assert.deepEqual(await names(), ['巴黎', '伦敦'])
    await shot('Thames')
    await act('lens:clear')
    await act('lens:reset')
    await settle()
    await act('lens:lines')
    const unique = await rows.evaluateAll((buttons) => buttons.map((b) => b.getAttribute('aria-label')))
    assert.equal(new Set(unique).size, 32)
    for (let i = 0; i < unique.length; i++) {
      if (i) await act('lens:lines')
      const a = rows.nth(i)
      const fromTo = await a.locator('span').allTextContents()
      assert.equal(fromTo.length, 2)
      await click(a)
      await card.waitFor()
      assert.deepEqual(await names(), fromTo)
      assert(await button('express').isVisible())
      if (i === 30 || i === 24 || i === 5) await shot('route' + i)
      await act('lens:clear')
    }
    console.log('✓ all 32 trunk tickets, filter by Paris, Esc returns to plan')
    for (const [width, height] of touch
      ? [
          [320, 568],
          [360, 740],
          [393, 852],
          [768, 1024],
          [852, 393],
          [568, 320]
        ]
      : [
          [900, 600],
          [1024, 768],
          [1101, 740],
          [1280, 720],
          [1536, 864],
          [1920, 1080]
        ]) {
      await page.setViewportSize({ width, height })
      await act('lens:reset')
      await settle()
      const errors = await page.evaluate(() => {
        const elements = [...document.querySelectorAll('.or-map button')].filter(
          (el) => el.getClientRects().length
        )
        return elements
          .map((el) => {
            const { left, top, width, height, right, bottom } = el.getBoundingClientRect()
            if (
              left < -0.5 ||
              top < -0.5 ||
              right > innerWidth + 0.5 ||
              bottom > innerHeight + 0.5 ||
              !el.contains(document.elementFromPoint(left + width / 2, top + height / 2))
            )
              return el.getAttribute('data-act')
          })
          .filter(Boolean)
      })
      if (errors.length) console.log('target check', width, errors)
      assert(!errors.includes('lens:lines') && !errors.includes('lens:in'))
      await act('lens:lines')
      await index.waitFor()
      const clipped = await index.evaluate((el) =>
        [...el.querySelectorAll('button,.or-departures')]
          .filter((a) => a.scrollWidth > a.clientWidth + 2)
          .map((n) => n.textContent.slice(0, 24))
      )
      assert.deepEqual(clipped, [], String(width))
      await click(index.getByRole('button', { name: '里约热内卢到布宜诺斯艾利斯' }))
      await settle()
      const bounds = await card.boundingBox()
      if (width <= 360 || width === 1101 || width === 568) await shot('wide' + width)
      assert(bounds.x >= 0 && bounds.x + bounds.width <= width + 1, JSON.stringify({ width, bounds }))
      const collision = await card.evaluate((el) =>
        [...document.querySelectorAll('.or-map button')]
          .filter((b) => b.getClientRects().length && !b.classList.contains('or-port'))
          .filter((b) => {
            const r = b.getBoundingClientRect()
            return !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
          })
          .map((b) => b.dataset.act)
      )
      assert.deepEqual(collision, [], String(width))
      await act('lens:clear')
    }
    console.log('✓ route control responsive in 6 sizes')
  },
  { gentle: true, touch }
)
