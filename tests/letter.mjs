import assert from 'node:assert/strict'
import { session } from './session.mjs'
const touch = process.argv.includes('mobile')
const title = process.argv.includes('webkit') ? 'post-webkit' : touch ? 'post-phone' : 'post'
await session(
  title,
  async ({ page, shot, key, save, act, mode, button }) => {
    const CDP = touch ? await page.context().newCDPSession(page) : null
    const point = (type, x, y) =>
      CDP.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] })
    const press = (id) => (touch ? act(id) : key('e'))
    const mark = async (stage, bells) => {
      const m = (await save()).letter
      assert.equal(m.chapter, stage)
      if (bells !== undefined) assert.equal(m.bells, bells)
      console.log('✓', stage, m.bells)
    }
    const wait = (ms) => page.waitForTimeout(ms)
    const check = async (id) => {
      await button(id).waitFor()
      assert(
        await button(id).evaluate((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.x >= 0 &&
            r.right <= innerWidth + 1 &&
            r.y >= 0 &&
            r.bottom <= innerHeight + 1 &&
            el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          )
        }),
        id + ' unreachable'
      )
    }
    const live = async () =>
      assert(
        await page.evaluate(
          () =>
            !document.querySelector('#backdrop').childElementCount &&
            document.querySelector('#scene').width > 320
        )
      )
    const hold = async (selector) => {
      const r = await page.locator(selector).boundingBox()
      const x = r.x + r.width / 2,
        y = r.y + r.height / 2
      await point('touchStart', x, y)
      if (selector === '[data-stick]') await point('touchMove', x, y - 31)
    }
    const walk = async (id) => {
      if (touch) await hold('[data-stick]')
      else await page.keyboard.down('w')
      try {
        await button(id).waitFor({ timeout: 18000 })
      } finally {
        if (touch) await point('touchEnd')
        else await page.keyboard.up('w')
      }
      await check(id)
    }
    if (!touch) await page.setViewportSize({ width: 1536, height: 864 })
    await act('lens:menu')
    await wait(415)
    await check('letter')
    await shot('home')
    await act('letter')
    await mode('peek', 32000)
    await live()
    await check('accept')
    await shot('offer')
    await act('decline')
    await check('ask')
    await act('ask')
    await press('accept')
    await mark('sealed')
    await mode('ride')
    if (touch) await hold('[data-hold]')
    else await page.keyboard.down('Shift')
    await page.waitForFunction(
      () => parseInt(document.querySelector('#remaining')?.textContent.match(/\d+/)?.[0]) <= 291,
      undefined,
      { timeout: 30000 }
    )
    await live()
    await shot('fast')
    assert.equal(await page.locator('.post-route').innerText(), '小白收')
    const bounds = await Promise.all(
      ['.post-route', '#remaining', '.meter'].map((q) => page.locator(q).boundingBox())
    )
    for (const [i, a] of bounds.entries()) {
      assert(a && a.width > 0 && a.height > 0 && a.x >= 0 && a.y >= 0)
      for (const b of bounds.slice(i + 1))
        assert(
          a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y,
          'route, speed and remaining distance must not overlap'
        )
    }
    await mode('dock', 52000)
    if (touch) await point('touchEnd')
    else await page.keyboard.up('Shift')
    await mark('landed')
    await live()
    await shot('arrival')
    await press('peek')
    await mode('peek')
    await live()
    await shot('peek')
    assert(!(await button('climb').isVisible()))
    await press('next')
    await mode('fault', 22000)
    await press('fix')
    await mode('repair')
    for (let attempt = 0; attempt < 3; attempt++) {
      if (!(await button('lock').isVisible())) break
      await page.waitForFunction(() => {
        const e = document.querySelector('#sleeve')
        if (!e) return true
        return Math.abs(parseFloat(e.getAttribute('transform').slice(10)) - 250) < 17
      })
      if (!(await button('lock').isVisible())) break
      await act('lock')
      await wait(790)
    }
    if (await button('assist').isVisible()) await act('assist')
    await mode('reward')
    await press('next')
    await mode('fault', 32000)
    await press('fix')
    await mode('repair')
    const points = await page.evaluate(() =>
      [...document.querySelectorAll('[id^=leak]')].map((el) => {
        const m = el.getScreenCTM()
        return [m.e, m.f]
      })
    )
    assert.equal(points.length, 9)
    if (touch) {
      await point('touchStart', ...points[0])
      for (const pt of points.slice(1)) await point('touchMove', ...pt)
      await point('touchEnd')
    } else {
      await page.mouse.move(...points[0])
      await page.mouse.down()
      for (const pt of points.slice(1)) await page.mouse.move(...pt, { steps: 4 })
      await page.mouse.up()
    }
    await mode('reward')
    await shot('earned')
    assert.match(await button('nearest').textContent(), /湖堤井/)
    await press('nearest')
    await mode('dock', 36000)
    assert.equal((await save()).last.well, 'A')
    assert.equal((await save()).cities['S02-06'].best[1], 60)
    await press('peek')
    await mode('peek')
    await press('climb')
    await mode('walk')
    await live()
    console.log('✓ two repairs and lid A')
    await shot('street')
    await walk('handoff')
    await shot('willow')
    await press('handoff')
    await wait(1530)
    await shot('grasp')
    await check('read')
    await mark('reading')
    await shot('note')
    await press('read')
    await mark('reply', 0)
    for (let i = 0; i < 3; i++) {
      const id = 'story:' + i
      await walk(id)
      await shot('bell-' + i)
      await press(id)
      if (i !== 2) {
        await mark('reply', (1 << (i + 1)) - 1)
        await wait(370)
        await press(id)
        assert.equal((await save()).letter.bells, (1 << (i + 1)) - 1)
      }
    }
    await mark('echo', 7)
    await shot('send')
    await page.locator('.letter-scene p').filter({ hasText: '苏州' }).waitFor({ timeout: 17000 })
    await wait(1150)
    await shot('listen')
    await wait(2600)
    await shot('answer')
    await check('backLake')
    await mark('signed', 7)
    await shot('stamp')
    await press('backLake')
    await mode('walk')
    await live()
    assert.deepEqual((await save()).last, { city: 'S02-06', well: 'A', ground: true })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await act('lens:menu')
    await shot('complete')
    await act('letter')
    await check('retell')
    await shot('album')
    const scores = (await save()).cities['S02-06'].best
    await act('retell')
    await mode('peek', 30000)
    await check('accept')
    await mark('waiting', 0)
    assert.deepEqual((await save()).cities['S02-06'].best, scores)
    console.log(
      '✓ sealed letter, travel, two real repairs, both cats, handoff, concert, postmark, free walk, replay'
    )
  },
  { touch }
)
