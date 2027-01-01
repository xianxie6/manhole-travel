import { session } from './session.mjs'
import assert from 'node:assert/strict'
await session(
  'dispatch',
  async ({ page, shot, act }) => {
    const sizes = [
      [320, 568],
      [360, 740],
      [393, 852],
      [430, 932],
      [510, 760],
      [768, 1024],
      [1024, 1366],
      [568, 320],
      [667, 375],
      [852, 393],
      [844, 390],
      [912, 460],
      [1024, 768],
      [1100, 660],
      [1180, 820],
      [1280, 720],
      [1536, 864],
      [1920, 1080],
      [2580, 1080]
    ]
    const problems = []
    for (const progress of [false, true]) {
      if (progress) {
        await page.evaluate(() =>
          sessionStorage.setItem(
            'fixture',
            JSON.stringify({
              version: 1,
              letter: { chapter: 'signed', trip: 1, bells: 7 },
              cities: { 'S02-02': { best: [0, 0, 0] }, 'S02-06': { best: [50, 60, 0] } },
              last: { city: 'S02-06', well: 'A', ground: true }
            })
          )
        )
        await page.reload({ waitUntil: 'domcontentloaded' })
      }
      await page.waitForSelector('.or-map[data-ready]')
      for (const expanded of [false, true]) {
        if (expanded) await act('lens:menu')
        await page.waitForSelector('.or-map[data-ready]')
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height })
          await page.locator('.or-map[data-ready][data-still=true]').waitFor()
          if (expanded) await page.locator('.trip-sheet [data-act=letter]').waitFor()
          else assert.equal(await page.locator('.trip-sheet:visible').count(), 0)
          await page.waitForTimeout(80)
          const errors = await page.evaluate(() => {
            const nodes = [...document.querySelectorAll('.or-map button')]
            const issues = []
            const seen = []
            const name = (n) =>
              n.closest('button').getAttribute('aria-label') || n.closest('button').dataset.act
            for (const el of nodes) {
              if (!el.checkVisibility({ visibilityProperty: true }) || el.closest('[inert]')) continue
              const r = el.getBoundingClientRect(),
                x = r.left + r.width / 2,
                y = r.top + r.height / 2
              if (x < 0 || x >= innerWidth) issues.push([name(el), 'outside'])
              const own = el.closest('button')
              const at = document.elementFromPoint(x, y)
              if (!own.contains(at))
                issues.push([name(el), 'hit', at?.closest('button')?.dataset.act || at?.className])
              if (el.matches('i')) continue
              for (const other of seen) {
                const o = other.getBoundingClientRect()
                if (
                  Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 5 &&
                  Math.min(r.right, o.right) - Math.max(r.left, o.left) > 5
                )
                  issues.push([name(el), 'overlap', name(other)])
              }
              if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < -0.5 || r.bottom > innerHeight + 0.5)
                issues.push([name(el), 'screen'])
              seen.push(el)
            }
            return issues
          })
          if (errors.length) problems.push({ width, height, progress, expanded, errors })
          if (errors.length || [393, 1280, 852].includes(width))
            await shot(width + '-' + Number(progress) + '-' + Number(expanded))
        }
      }
    }
    console.log(sizes.length * 4, 'home and menu layouts', JSON.stringify(problems))
    assert.equal(problems.length, 0)
  },
  { touch: true }
)
