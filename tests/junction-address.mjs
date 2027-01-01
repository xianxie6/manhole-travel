// A pin placed while a fork is visible is for the next main well. It must
// not change what A/D means underneath the arrows the player is looking at.
import assert from 'node:assert/strict'
import { session } from './session.mjs'
const touch = process.argv.includes('mobile')
await session(
  'fork-address' + (touch ? '-phone' : ''),
  async ({ page, act, mode, save, key, seed, shot }) => {
    const location = async () => (await page.locator('.city-name span').innerText()).replace(/\s/g, '')
    const checkPoint = async (id) => {
      const last = (await save()).last
      assert.deepEqual(last, { city: id, well: 'A', ground: false })
    }
    await seed('S14-01')
    await act('junction')
    await mode('junction', 24000)
    const left = page.locator('.option-l')
    assert.equal(await left.getAttribute('data-act'), 'ride:S14-02')
    await act('localmap')
    await act('atlas')
    await act('all')
    await page.fill('#query', 'Paris')
    await act('choose:S08-16')
    await act('plot:S08-16')
    assert.equal((await save()).waypoint, 'S08-16')
    assert.equal(await left.getAttribute('data-act'), 'ride:S14-02')
    await shot('marked')
    if (touch) await left.tap()
    else await key('a')
    await mode('ride')
    await page.locator('#remaining').waitFor()
    console.log('A', await location())
    assert.equal(await location(), '墨西哥城→普埃布拉')
    await page.keyboard.down('Shift')
    await mode('dock', 52000)
    await page.keyboard.up('Shift')
    await checkPoint('S14-02')
    assert.equal(await location(), '普埃布拉')
    assert.equal((await save()).waypoint, 'S08-16')
    const next = page.locator('.dock .fast')
    assert.equal(await next.getAttribute('data-act'), 'ride:S08-16')
    assert.match(await next.innerText(), /巴黎/)
    await shot('arrived')
    await act('ride:S08-16')
    await mode('ride')
    assert.equal(await location(), '普埃布拉→巴黎')
    await page.waitForTimeout(2000)
    if (touch) await act('turn')
    else await key('r')
    assert.equal(await location(), '巴黎→普埃布拉')
    await mode('dock', 24000)
    await checkPoint('S14-02')
    console.log('✓ displayed fork, deferred pin, arrival, reverse and checkpoint')
  },
  { touch }
)
