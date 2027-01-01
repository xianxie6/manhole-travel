// Add sharing metadata to the web build without changing the offline game.
import { cp, mkdir, readFile, writeFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const base = new URL(process.env.SITE_URL || pkg.homepage)
assert(base.protocol === 'https:' && base.pathname.endsWith('/') && !base.search && !base.hash)
const out = 'output/pages'
const original = await readFile('dist/index.html', 'utf8')
const image = new URL('shanghai.jpg', base).href
const caption = '戴上头灯，穿过 540 个城市站点。修好管道，出井逛街，替苏州橘猫给西湖边的白猫送一封信。'
const share = [
  '<link rel="canonical" href="' + base.href + '" />',
  '<meta property="og:type" content="website" />',
  '<meta property="og:locale" content="zh_CN" />',
  '<meta property="og:title" content="井盖旅行社 · 全球管网" />',
  '<meta property="og:description" content="' + caption + '" />',
  '<meta property="og:url" content="' + base.href + '" />',
  '<meta property="og:image" content="' + image + '" />',
  '<meta property="og:image:width" content="1600" />',
  '<meta property="og:image:height" content="900" />',
  '<meta property="og:image:alt" content="戴着头灯的鼹鼠从上海外滩的井盖下探出头" />',
  '<meta name="twitter:card" content="summary_large_image" />',
  '<meta name="twitter:title" content="井盖旅行社 · 全球管网" />',
  '<meta name="twitter:description" content="' + caption + '" />',
  '<meta name="twitter:image" content="' + image + '" />',
  '<meta name="twitter:image:alt" content="戴着头灯的鼹鼠从上海外滩的井盖下探出头" />',
].join('\n    ')
assert(original.includes('</title>'))
await mkdir(out, { recursive: true })
const assets = (await readdir('dist', { withFileTypes: true })).map(e => e.name)
for (const f of assets) {
  if (f === 'index.html') continue
  await cp(join('dist', f), join(out, f), { recursive: true })
}
await cp('docs/shanghai.jpg', join(out, 'shanghai.jpg'))
await writeFile(join(out, '.nojekyll'), '')
await writeFile(join(out, 'index.html'), original.replace('</title>', '</title>\n    ' + share))
console.log('Pages', out, base.href)
