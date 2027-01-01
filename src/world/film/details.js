import * as T from 'three'
import { drawTex, random } from '../kit'
import { ease } from './sculpt'
const { max, min } = Math

export function materials(k, prepared) {
  const rng = random(617)
  // The monochrome relief channels carry fine grain and larger pits independently of the paint.
  function mottled(kind, fill, rough, metal, bump, size = 512) {
    let relief
    const coating = k.own(
      drawTex(
        size,
        size,
        (g, w, h) => {
          const cached = prepared?.get(kind)
          const hmap = cached?.height ?? new Uint8Array(w * h * 4)
          if (cached) g.putImageData(cached.paint, 0, 0)
          else {
            const d = g.createImageData(w, h)
            const chips = kind === 'yellow' ? 0.00071 : kind === 'leather' ? 0.002 : 0.029
            const tex = new Float32Array(w * h)
            for (let s = 4; s <= w; s *= 2) {
              const samples = Float32Array.from({ length: s * s }, () => rng() - 0.5)
              const a = (x, y) => samples[(y % s) * s + (x % s)]
              for (let j = 0; j < h; j++)
                for (let i = 0; i < w; i++) {
                  const x = (i * s) / w,
                    y = (j * s) / h,
                    X = x | 0,
                    Y = y | 0,
                    u = ease(0, 1, x - X),
                    p = ease(0, 1, y - Y)
                  tex[i + w * j] +=
                    ((a(X, Y) * (1 - u) + a(X + 1, Y) * u) * (1 - p) +
                      (a(X, Y + 1) * (1 - u) + a(X + 1, Y + 1) * u) * p) *
                    0.63
                }
            }
            for (let i = 0; i < w * h; i++) {
              const r = rng(),
                fine = rng() - 0.5,
                low = tex[i],
                pit = r < chips || low < -0.98
              const val = pit
                ? 0.23 + 0.46 * rng()
                : min(1, max(0.36, 0.89 + low * (kind === 'iron' ? 0.62 : 0.29) + fine * 0.22))
              const level = pit
                ? 14 + 42 * rng()
                : min(252, max(8, 124 + low * 55 + fine * (kind === 'iron' ? 117 : 83)))
              const ix = i * 4
              d.data[ix] = 255 * val
              d.data[ix + 1] = 255 * val * (pit ? 0.76 : 1)
              d.data[ix + 2] = 255 * val * (pit ? 0.52 : 1)
              d.data[ix + 3] = 255
              hmap[ix] = hmap[ix + 1] = hmap[ix + 2] = level
              hmap[ix + 3] = 255
            }
            g.putImageData(d, 0, 0)
            const scratches = kind === 'yellow' ? 63 : kind === 'iron' ? 390 : 115
            for (let j = 0; j < scratches; j++) {
              const x = rng() * w,
                y = rng() * h,
                r = rng() ** 3 * 17 + 2
              g.lineCap = 'round'
              g.lineWidth = 0.33 + rng() * 1.82
              g.strokeStyle = rng() < 0.83 ? '#33170888' : '#fff3bf9e'
              g.beginPath()
              g.moveTo(x, y)
              g.lineTo(x + r, y + (rng() - 0.5) * r * 2)
              g.stroke()
            }
          }
          relief = k.own(new T.DataTexture(hmap, w, h, T.RGBAFormat))
          relief.generateMipmaps = true
          relief.minFilter = T.LinearMipMapLinearFilter
          relief.magFilter = T.LinearFilter
          relief.wrapS = relief.wrapT = T.RepeatWrapping
          relief.needsUpdate = true
        },
        true
      )
    )
    if (kind === 'iron') for (const texture of [relief, coating]) texture.repeat.set(3, 3)
    return k.own(
      new T.MeshStandardMaterial({
        color: fill,
        map: coating,
        metalness: metal,
        roughness: rough,
        roughnessMap: relief,
        bumpMap: relief,
        bumpScale: bump
      })
    )
  }
  return {
    iron: mottled('iron', 0x514c48, 0.763, 0.65, 0.0021),
    yellow: mottled('yellow', 0xf9af32, 0.944, 0.126, 0.00046, 768),
    leather: mottled('leather', 0xdd913a, 1.286, 0.018, 0.000432),
    nose: mottled('skin', 0xf88e7d, 0.92, 0.035, 0.00022, 192),
    aged: k.mat(0x87592f, 0.35, 0.69),
    copper: k.mat(0xbb733f, 0.31, 0.79),
    black: k.mat(0x241b1b, 0.54, 0.15),
    steel: k.mat(0x8e8785, 0.31, 0.8),
    glass: k.own(
      new T.MeshPhysicalMaterial({
        color: 0x9ebbd2,
        roughness: 0.11,
        metalness: 0.48,
        clearcoat: 1,
        transparent: true,
        opacity: 0.64,
        depthWrite: false
      })
    )
  }
}
