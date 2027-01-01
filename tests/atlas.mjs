import { session } from './session.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const touch = process.argv.includes('mobile')
const rows = JSON.parse(await readFile('src/data/stations.json', 'utf8'))
await session(
  touch ? 'atlas-touch' : 'atlas',
  async ({ page, shot, act, mode, save, button }) => {
    const settled = () => page.waitForSelector('.or-map[data-ready][data-still=true]')
    await settled()
    await shot('start')
    await act('lens:surface')
    await settled()
    await shot('surface')
    await act('lens:plan')
    await settled()
    await shot('plan')
    const spots = page.locator('.or-port')
    const names = await spots.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('aria-label')))
    assert.equal(new Set(names).size, names.length)
    if (!touch) assert.equal(names.length, 18)
    else assert(names.includes('上海') && names.includes('纽约'))
    for (const name of names) {
      const spot = page.locator('.or-port[aria-label="' + name + '"]')
      if (touch) await spot.tap()
      else await spot.click()
      await page.locator('.choice.selected').waitFor()
      assert.equal(await page.locator('.choice.selected span').textContent(), name)
      await act('atlas')
      await settled()
    }
    console.log('✓ opened', names.length, 'projected callouts')
    if (touch) {
      await act('area:1')
    } else {
      await act('lens:cut')
      await settled()
      await act('choose:S02-01')
      await act('area:1')
    }
    await page.locator('.directory').waitFor()
    assert.equal(await page.locator('.city-card').count(), 30)
    assert.equal(await page.locator('.regions [aria-pressed=true]').getAttribute('data-act'), 'region:1')
    await shot('regional')
    for (let i = 0; i < 18; i++) {
      await act('region:' + i)
      const ids = await page
        .locator('.city-card')
        .evaluateAll((cards) => cards.map((a) => a.dataset.act.split(':')[1]))
      assert.deepEqual(
        ids,
        rows.slice(i * 30, (i + 1) * 30).map((r) => r[0])
      )
    }
    await act('region:-1')
    assert.equal(await page.locator('.city-card').count(), 540)
    await page.fill('#query', '没有这座城')
    assert.equal(await page.locator('.empty').count(), 1)
    const longest = [...rows].sort(([, a], [, b]) => b.length - a.length)[0]
    await page.fill('#query', longest[0].toLowerCase())
    assert.equal(await page.locator('.city-card').count(), 1)
    await act('choose:' + longest[0])
    await shot('long')
    assert.equal(await button('start').isVisible(), true)
    await act('start')
    await mode('dock')
    await page.locator('#iris.dive').waitFor({ state: 'detached' })
    assert.equal((await save()).last.city, longest[0])
    await shot('well')
    console.log('✓ region hit, all 540 cities listed, search and launch', longest[1])
    await act('peek')
    await mode('rise')
    await act('closepeek')
    await mode('dock')
    await act('peek')
    await mode('look')
    await act('closepeek')
    await mode('dock')
    assert.deepEqual((await save()).cities[longest[0]].seen, ['A'])
    console.log('✓ early exit and revisit')
  },
  { touch }
)
