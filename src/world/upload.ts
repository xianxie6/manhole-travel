import { Texture, TextureLoader } from 'three'

type Entry = { pixels: Promise<ImageBitmap>; users: number }
const sources = new Map<string, Entry>()

async function decode(url: string) {
  const result = await fetch(url)
  if (!result.ok) throw new Error('贴图加载失败 ' + result.status)
  // Decoding a blob instead of a live <img> lets the browser do the flip,
  // unpacking and WebP decompression outside the rendering task.
  return createImageBitmap(await result.blob(), {
    imageOrientation: 'flipY',
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none'
  })
}

/** Each WebGL context needs its own sampler. Share the decoded copy of
 * steel and stone across renderers and keep it for context restoration. */
export async function localTexture(url: string): Promise<Texture> {
  if (typeof createImageBitmap !== 'function' || url.startsWith('file:'))
    return new TextureLoader().loadAsync(url)
  const entry = sources.get(url) ?? { pixels: decode(url), users: 0 }
  sources.set(url, entry)
  entry.users++
  try {
    const pixels = await entry.pixels
    const texture = new Texture(pixels)
    texture.flipY = false
    texture.needsUpdate = true
    const free = () => {
      texture.removeEventListener('dispose', free)
      if (--entry.users === 0) {
        pixels.close()
        if (sources.get(url) === entry) sources.delete(url)
      }
    }
    texture.addEventListener('dispose', free)
    return texture
  } catch {
    if (sources.get(url) === entry) sources.delete(url)
    // Preserve the element loader on browsers with limited bitmap support.
    return new TextureLoader().loadAsync(url)
  }
}
