import { session } from './session.mjs'
import assert from 'node:assert/strict'

const screens = [
  [1280, 720],
  [1440, 900],
  [2560, 1080],
  [1920, 800],
  [1024, 768],
  [768, 1024],
  [600, 800],
  [430, 932],
  [393, 852],
  [390, 844],
  [375, 812],
  [360, 800],
  [320, 568],
  [360, 640],
  [768, 360],
  [568, 320],
  [667, 375],
  [844, 390],
  [915, 412],
  [1366, 768]
]
await session('descent/hall', async ({ page, mode, act, button, shot, key }) => {
  await page.waitForSelector('.or-home[data-ready=true]')
  await act('board:S02-01')
  await mode('dock', 30000)
  await page.waitForSelector('body[data-exchange]:not([data-arriving]) .hall-sign')
  const errors = []
  for (const [width, height] of screens) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(161)
    const failed = await page.evaluate(() => {
      const fail = []
      const seen = []
      for (const n of document.querySelectorAll('.hall-sign,.hall-actions button,#hud button')) {
        const a = n.getBoundingClientRect()
        if (!a.width || !a.height) continue
        const id = n.dataset.act
        const top = document.elementFromPoint(a.x + a.width * 0.5, a.y + a.height * 0.5)
        if (!n.contains(top)) fail.push([id, 'obstructed', top?.outerHTML.slice(0, 91)])
        if (a.left < -0.5 || a.right > innerWidth + 0.5 || a.top < -0.5 || a.bottom > innerHeight + 0.5)
          fail.push([id, 'off-screen', a.toJSON()])
        for (const [id2, b] of seen)
          if (
            Math.min(b.right, a.right) - Math.max(b.left, a.left) > 2 &&
            Math.min(b.bottom, a.bottom) - Math.max(b.top, a.top) > 2
          )
            fail.push([id, 'overlaps', id2])
        seen.push([id, a])
      }
      if (seen.length < 7) fail.push(['Expected 2 signs, 3 actions and header tools', seen.length])
      return fail
    })
    if (failed.length) {
      console.log('Layout problem', width, height, JSON.stringify(failed))
      errors.push([width, height, failed])
      await shot(width + 'x' + height)
    }
  }
  assert.deepEqual(errors, [])
  console.log('✓', screens.length, 'arrival screens including rotation and touch target centres')
  await button('ride:S02-06').hover()
  await shot('right')
  await page.mouse.move(586, 466)
  await button('ride:S02-02').focus()
  await shot('left')
  await key('ArrowRight')
  await mode('ride', 21000)
  assert.match(await page.locator('.city-name').innerText(), /杭州/)
  console.log('✓ Right arrow leads to Hangzhou')
})
