/** Build a portable WebGL edition. Only local art and packaged dependencies enter the file. */
import { build } from 'vite'
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('../', import.meta.url))
process.chdir(root)
const args = process.argv.slice(2)
const portrait = args.includes('--portrait')
const target = resolve(
  args.find((name) => !name.startsWith('--')) ||
    (portrait ? 'output/井盖旅行社-角色试玩.html' : 'output/井盖旅行社.html')
)
// A second one-file entry can be shared by itself. It uses the game's own
// bookmark without replacing explicit workshop, travel or camera links.
const start = portrait
  ? 'if(!location.hash){try{history.replaceState(history.state,"","#portrait")}catch{location.replace("#portrait")}}\n'
  : ''
const { output } = await build({
  configFile: false,
  base: './',
  build: {
    write: false,
    copyPublicDir: false,
    target: 'es2020',
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { input: resolve('src/main.ts'), output: { format: 'iife', inlineDynamicImports: true } }
  }
})
const js = output.find((x) => x.type === 'chunk').code
const css = output.find((x) => x.type === 'asset' && x.fileName.endsWith('.css')).source
assert.equal(output.filter((x) => x.type === 'chunk').length, 1)
const urls = {}
for (const file of (await readdir('public/art')).sort()) {
  if (!file.endsWith('.webp')) continue
  urls[file.slice(0, -5)] = (await readFile('public/art/' + file)).toString('base64')
}
const dataIcon = 'data:image/svg+xml;base64,' + (await readFile('public/lid.svg')).toString('base64')
const styles = css
  .replace(/url\(["']?[^)'"]*art\/orbit-earth\.webp["']?\)/g, 'var(--atlas)')
  .replace(/url\(["']?[^)'"]*lid\.svg["']?\)/g, 'url(' + dataIcon + ')')
assert(!styles.includes('/art/'))
const credits = await readFile('public/NOTICE.txt', 'utf8')
const hydrate = `window.tripArtwork=Object.create(null);
(function(blobs){
  for(const [name,b64] of Object.entries(blobs)){
    const data=atob(b64), bytes=new Uint8Array(data.length);
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
    window.tripArtwork[name]=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
  }
  document.documentElement.style.setProperty('--atlas','url('+window.tripArtwork['orbit-earth']+')');
})(${JSON.stringify(urls)});`
const html = (await readFile('index.html', 'utf8'))
  .replace('./lid.svg', dataIcon)
  .replace(/<link rel="preload".+?>/, () => '<style>' + styles + '</style>')
  .replace(
    '<script type="module" src="./src/main.ts"></script>',
    () =>
      '<!--\n' +
      credits +
      '\n-->\n<script>' +
      start +
      hydrate +
      '\n' +
      js.replace(/<\/script/gi, '<\\/script') +
      '</script>'
  )
await mkdir(dirname(target), { recursive: true })
await writeFile(target, html)
console.log(
  target,
  Object.keys(urls).length + ' local artworks, ' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB'
)
