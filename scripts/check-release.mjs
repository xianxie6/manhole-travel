// Compare the current web and standalone builds with the manifest for this version.
// The independent 0.12.1 recovery evidence stays in recovery.json.
import { readFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const { version } = JSON.parse(await readFile('package.json', 'utf8'))
const baseline = JSON.parse(await readFile('tests/fixtures/release-' + version + '.json', 'utf8'))
const current = {}
const pages = ['output/井盖旅行社.html', 'output/井盖旅行社-角色试玩.html']
for (const item of await readdir('dist', { recursive: true, withFileTypes: true })) {
  if (item.isFile() && item.name !== '.DS_Store')
    pages.push(item.parentPath.replaceAll('\\', '/') + '/' + item.name)
}
for (const path of pages) {
  const bytes = await readFile(path)
  current[path] = createHash('sha256').update(bytes).digest('hex')
  if (/\.(js|html)$/.test(path))
    assert(!/window\.(auditReady|frameLabel|readAddress|plates|checkDirectory)/.test(bytes.toString()), path)
}
assert.equal(baseline.version, version)
assert.deepEqual(current, baseline.files)
console.log('✓', version, pages.length - 2, '份网页资源和 2 份离线入口与发布文件一致')
