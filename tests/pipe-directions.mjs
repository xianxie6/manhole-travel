// From a real dock, compare projected sign targets with labels, keyboard,
// the next fork and the actual route. Always uses private browser storage.
import { session } from './session.mjs'
import assert from 'node:assert/strict'
const touch = process.argv.includes('mobile')
const layout = process.argv.includes('layout')
const name = 'pipelines' + (touch ? '-phone' : '') + (layout ? '-layout' : '')
await session(
  name,
  async ({ page, act, key, shot, mode, seed, save }) => {
    page.setDefaultTimeout(22000)
    const snap = async (label) => page.screenshot({ path: 'output/playwright/' + name + '-' + label + '.png' })
    if (layout) {
      const long = 'S14-17'
      await seed(long)
      await page.locator('[data-act^="sign:"]').first().waitFor()
      const issues = []
      for (const [width, height] of [
        [1280, 720],
        [1728, 950],
        [2560, 1080],
        [834, 1112],
        [768, 1024],
        [430, 932],
        [393, 852],
        [375, 812],
        [320, 568],
        [360, 640],
        [768, 360],
        [568, 320],
        [667, 375],
        [844, 390],
        [915, 412]
      ]) {
        await page.setViewportSize({ width, height })
        await page.waitForTimeout(300)
        const bounds = await page.evaluate(() => {
          const hit = []
          for (const b of document.querySelectorAll('.pipe-sign,.dock button,#hud button')) {
            const { x, y, width: w, height: h } = b.getBoundingClientRect()
            if (!w || !h) continue
            const top = document.elementFromPoint(x + w / 2, y + h / 2)
            if (
              x < -0.5 ||
              y < -0.5 ||
              x + w > innerWidth + 0.5 ||
              y + h > innerHeight + 0.5 ||
              !b.contains(top)
            ) {
              hit.push([
                b.dataset.act,
                Math.round(x),
                Math.round(y),
                Math.round(w),
                Math.round(h),
                top?.closest('button')?.dataset.act
              ])
            }
          }
          return hit
        })
        if (bounds.length) issues.push([width, height, ...bounds])
        if (bounds.length || [320, 393, 568, 834, 1280].includes(width)) await snap(width + 'x' + height)
      }
      console.log('layout failures', JSON.stringify(issues))
      assert.deepEqual(issues, [])
      return
    }
    const runs = [
      ['S12-11', '洛杉矶', '美国', ['S12-13', '圣迭戈'], ['S12-12', '长滩']],
      ['S16-17', '巴马科', '马里', ['S16-18', '瓦加杜古'], ['S16-29', '科纳克里']],
      ['S14-01', '墨西哥城', '墨西哥', ['S14-02', '普埃布拉'], ['S14-09', '瓜纳华托']],
      ['S04-01', '东京', '日本', ['S04-04', '春日部'], ['S04-02', '横滨']],
      ['S08-16', '巴黎', '法国', ['S08-17', '里昂'], ['S08-24', '里尔']]
    ]
    for (const [index, [id, from, country, ...pair]] of runs.entries()) {
      await seed(id)
      await page.locator('.pipe-sign').first().waitFor()
      await page.waitForTimeout(660)
      const label = () =>
        page
          .locator('.city-name span')
          .innerText()
          .then((x) => x.replace(/\s/g, ''))
      const dock = await page.locator('.dock-address b').innerText()
      assert.equal(dock, country)
      assert.equal(await label(), from)
      const signs = page.locator('.pipe-sign')
      assert.equal(await signs.count(), 2)
      for (const [i, [code, name]] of pair.entries()) {
        assert.equal(await signs.nth(i).getAttribute('data-act'), 'sign:' + code)
        assert.equal(await signs.nth(i).getAttribute('title'), '滑向' + name)
        assert((await page.locator('.leave [data-act="ride:' + code + '"]').textContent()).includes(name))
      }
      await snap(id)
      const select = (index + (touch ? 1 : 0)) % 2,
        next = pair[select]
      const center = await signs.nth(select).evaluate((el) => {
        const box = el.getBoundingClientRect()
        const x = box.x + box.width / 2,
          y = box.y + box.height / 2
        if (document.elementFromPoint(x, y) !== el) throw Error('Obstructed sign ' + el.title)
        return [x, y]
      })
      if (touch) await page.touchscreen.tap(...center)
      else await page.mouse.click(...center)
      await mode('ride')
      assert.equal(await label(), from + '→' + next[1])
      assert.equal((await save()).last.city, id)
      console.log('✓ click', from, next[1])
      await page.waitForTimeout(420)
      await (touch ? act('turn') : key('r'))
      await mode('dock', 32000)
      assert.equal(await label(), from)
      assert.equal((await save()).last.city, id)
      await act('junction')
      await mode('junction', 31000)
      assert.equal(await page.locator('.option-l').getAttribute('data-act'), 'ride:' + pair[0][0])
      assert.equal(await page.locator('.option-r').getAttribute('data-act'), 'ride:' + pair[1][0])
      await snap(id + '-fork')
      if (touch) await act('ride:' + pair[1 - select][0])
      else await key(select ? 'a' : 'd')
      await mode('ride')
      await page.locator('#remaining').waitFor()
      assert.equal(await label(), from + '→' + pair[1 - select][1])
      console.log('✓ fork', from, pair[1 - select][1])
      await act('pause')
      await act('home')
      await page.waitForSelector('.or-home[data-ready]')
    }
  },
  { touch }
)
