// Keep the greeting still so a changed light, lost shadow or moved rig after a
// WebGL reset is detectable in the actual exported PNG, even in a headless run.
import { session } from './session.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

await session(
  'portrait-recovery',
  async ({ page, act, key, save, shot }) => {
    const saved = await save()
    const photo = async () => {
      const download = page.waitForEvent('download')
      await act('picture:save')
      const bytes = await readFile(await (await download).path())
      assert(bytes.length > 45000)
      return bytes
    }
    const portrait = page.locator('.viewfinder.portrait-view')
    let original
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => {
        location.hash = '#portrait'
      })
      await portrait.waitFor({ timeout: 30000 })
      await page.locator('#photo-zoom').fill('1.65')
      await page.locator('#photo-light').fill('0.15')
      const capture = await photo()
      if (i === 0) original = capture
      else assert(original.equals(capture), 'appearance changed on reopening')
      if (i === 1) {
        const recovered = await page.locator('#scene').evaluate(async (canvas) => {
          const ctx = canvas.getContext('webgl2')
          const api = ctx.getExtension('WEBGL_lose_context')
          if (!api) return false
          return new Promise((resolve) => {
            const timer = setTimeout(() => resolve(false), 12000)
            canvas.addEventListener(
              'webglcontextrestored',
              () => {
                clearTimeout(timer)
                requestAnimationFrame(() => requestAnimationFrame(() => resolve(!ctx.isContextLost())))
              },
              { once: true }
            )
            canvas.addEventListener('webglcontextlost', () => setTimeout(() => api.restoreContext(), 240), {
              once: true
            })
            api.loseContext()
          })
        })
        assert(recovered, 'could not restore portrait WebGL context')
        await shot('recovered')
        const after = await photo()
        if (!original.equals(after)) {
          await writeFile('output/playwright/portrait-recovery-before.png', original)
          await writeFile('output/playwright/portrait-recovery-after.png', after)
        }
        assert(original.equals(after), 'lighting changed after WebGL recovery')
      }
      await key('Escape')
      await page.locator('.or-home').waitFor()
      assert.deepEqual(await save(), saved)
    }
    console.log('✓ three visits and restored WebGL portrait export the same photograph')
  },
  { gentle: true }
)
