/** Verify that both station pins are readable after a directory selection. */
import { session } from './session.mjs'
import assert from 'node:assert/strict'
await session(
  'line-labels',
  async ({ page, act, shot }) => {
    await page.locator('.or-map[data-ready][data-still=true]').waitFor()
    await act('lens:plan')
    const total = []
    const layouts = [
      [393, 852],
      [320, 568],
      [568, 320],
      [852, 393],
      [768, 1024],
      [1280, 720],
      [1920, 1080]
    ]
    for (const [width, height] of layouts) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(150)
      const problems = await page.evaluate(async () => {
        const find = (s) => document.querySelector(s)
        const tick = () => new Promise((r) => requestAnimationFrame(r))
        const issues = []
        for (let i = 0; i < 32; i++) {
          find('[data-act="lens:lines"]').click()
          find('dialog[open] [data-route="' + i + '"]').click()
          await tick()
          await tick()
          const expected = [...document.querySelectorAll('.or-end b')].map((n) => n.textContent)
          const actual = [...document.querySelectorAll('.or-port.current')].map((n) =>
            n.getAttribute('aria-label')
          )
          if (expected.length !== 2 || !expected.every((c) => actual.includes(c)))
            issues.push([i, expected.filter((c) => !actual.includes(c)).join('/')])
          find('[data-act="lens:clear"]').click()
          await tick()
        }
        return issues
      })
      console.log(width, JSON.stringify(problems))
      if (problems.length) {
        total.push({ width, problems })
        await act('lens:lines')
        await page.locator('dialog[open] [data-route="' + problems[0][0] + '"]').click()
        await shot(String(width))
        await act('lens:clear')
      }
    }
    assert.equal(total.length, 0)
    console.log('✓ Both station labels visible across 32 trunks and 7 layouts')
  },
  { touch: true, gentle: true }
)
