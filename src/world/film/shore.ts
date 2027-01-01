import { cloudBraces } from './wuyue'
import * as T from 'three'
import { group, v, pi, random } from '../kit'
import { Carpentry, PAVER, METAL, STONE, TILE, WOOD, PAPER } from './carpentry'
import { colonnade } from '../../game/street'
import { lantern } from './shops'
import { lotus } from './lotus'
import { ferry } from './canal'
const { sin, cos, abs } = Math

/** Covered walk built around the very same post coordinates as the walking mesh. */
function* gallery(c: Carpentry, p: T.Group) {
  const { k } = c
  const stone = c.paint(0x827664, STONE),
    red = c.paint(0x98280e, WOOD),
    green = c.paint(0x135049, WOOD)
  const wood = c.paint(0x58271c),
    gold = c.paint(0xe9b161, METAL),
    blue = c.paint(0x304353, TILE)
  const sil = c.paint(0x761e0c, WOOD)
  const sky = c.paint(0x1c696e, WOOD)
  const all: T.Group[] = []
  for (const [i, z] of colonnade.entries()) {
    if (i && i % 6 === 0) yield
    const bay = group(p, -9.625, 0, z)
    for (const s of [-1, 1]) {
      const x = s * 1.995
      k.cyl(bay, red, 0.14, 0.165, 3.33, x, 1.694, 0, 14)
      k.cyl(bay, stone, 0.221, 0.255, 0.271, x, 0.127, 0, 12)
      k.cyl(bay, stone, 0.266, 0.227, 0.089, x, 0.267, 0, 12)
      for (const h of [0.336, 2.67, 2.92]) k.cyl(bay, gold, 0.172, 0.172, 0.05, x, h, 0, 12)
      for (let h = 0; h < 4; h++) {
        k.box(bay, h % 2 ? green : sil, 0.326 + 0.264 * h, 0.125, 0.264, x, 2.927 + 0.121 * h, 0)
        k.box(bay, sky, 0.298, 0.125, 0.418 + 0.291 * h, x, 2.949 + 0.121 * h, 0)
        k.box(bay, gold, 0.155 + 0.264 * h, 0.025, 0.299, x, 2.951 + 0.121 * h, 0)
        k.box(bay, gold, 0.332, 0.034, 0.278 + 0.295 * h, x, 2.945 + 0.121 * h, 0)
      }
      k.bar(bay, wood, 0.081, v(x, 3.81, 0), v(x + 1.006 * s, 3.147, 0), 7)
      if (i < colonnade.length - 1) {
        cloudBraces(c, bay, x, s, i)
        for (let j = 0; j < 3; j++) {
          const angle = s * (0.488 - 0.157 * j)
          const offset = 0.513 + j * 1.025
          const span = 3.054
          const h = 4.242 - j * 0.479 + 0.077 * j * j
          k.box(bay, blue, 1.213, 0.157, 5.516, offset * s, h, 2.749).rotation.z = -angle
          for (let n = 0; n < 26; n++)
            k.cyl(bay, blue, 0.057, 0.07, 1.188, offset * s, h + 0.074, (n * 5.5) / 26, 5).rotation.z =
              pi / 2 - angle
          k.box(bay, wood, 1.239, 0.121, 0.178, offset * s, h - 0.138, 0).rotation.z = -angle
          if (j === 2) k.box(bay, red, 0.124, 0.202, 5.51, (span - 0.012) * s, h - 0.224, 2.748)
        }
        k.box(bay, wood, 0.243, 0.261, 5.519, x, 3.307, 2.747)
        k.box(bay, green, 0.296, 0.205, 5.518, x, 3.175, 2.748)
        k.box(bay, gold, 0.317, 0.043, 5.519, x, 3.117, 2.746)
        for (let r = 0; r < 10; r++) {
          const z0 = 0.66 + 0.46 * r
          k.box(bay, gold, 0.033, 0.218, 0.195, x + s * 0.156, 3.22, z0).rotation.x = 0.785
          k.box(bay, sky, 0.045, 0.108, 0.109, x + s * 0.158, 3.22, z0).rotation.x = 0.785
        }
        const hang = group(bay, s * 2.223, 2.633, s > 0 ? 0.91 : 4.62)
        hang.rotation.y = (s * pi) / 2
        lantern(c, hang, 0, 0, 0, 0.936, i % 4 !== 2)
        k.glow(hang, '#ff7026', 0, 0, 0.163, 1.54, 1.62, 0.424)
      }
    }
    k.box(bay, red, 4.237, 0.214, 0.202, 0, 3.29, 0)
    k.box(bay, green, 4.237, 0.19, 0.25, 0, 3.14, 0)
    k.box(bay, gold, 4.24, 0.03, 0.266, 0, 3.205, 0)
    if (i < colonnade.length - 1) k.cyl(bay, blue, 0.123, 0.125, 5.525, 0, 4.522, 2.745, 8).rotation.x = pi / 2
    c.pack(bay)
    all.push(bay)
  }
  return all
}

export function* shore(c: Carpentry, root: T.Group, location: T.Vector3) {
  const { k } = c
  const blooms = yield* lotus(k, root)
  yield
  const corridor = yield* gallery(c, root)
  yield
  const edge = group(root)
  const stone = c.paint(0x9b927e, STONE),
    slab = c.paint(0x75634f, PAVER),
    dark = c.paint(0x4a3324),
    brass = c.paint(0xc09153, METAL),
    ochre = c.paint(0xffbd66, PAPER, 2.1)
  const rng = random(11354)
  k.box(edge, slab, 0.598, 0.842, 164, -0.183, -0.479, 0)
  for (let i = -62; i <= 62; i++) {
    k.box(edge, stone, 0.417, 0.168, 0.991, -0.092, 0.064, i)
    if (i % 3 !== 0) continue
    const stanchion = group(edge, -0.13, 0, i)
    const tall = i % 12 === 0
    k.cyl(stanchion, slab, 0.104, 0.137, 0.613, 0, 0.303, 0, 8)
    k.cyl(stanchion, stone, 0.144, 0.14, 0.081, 0, 0.637, 0, 8)
    k.ball(stanchion, stone, 0.112, 0.113, 0.112, 0, 0.742, 0, 10)
    if (tall) {
      k.cyl(stanchion, dark, 0.187, 0.182, 0.083, 0, 0.748, 0, 8)
      k.cyl(stanchion, ochre, 0.125, 0.128, 0.286, 0, 0.918, 0, 8)
      k.cyl(stanchion, brass, 0.013, 0.193, 0.119, 0, 1.119, 0, 8)
      k.glow(stanchion, '#ffce75', -0.066, 0.981, 0, 1.333, 1.447, 0.533)
    }
    if (i < 60) k.tube(stanchion, dark, 0.022, [v(0, 0.529, 0), v(-0.016, 0.327, 1.455), v(0, 0.529, 3)], 5, 12)
  }
  c.pack(edge)
  yield
  const vessel = ferry(c, root)
  const boats = Array.from({ length: 4 }, (_, i) => {
    const g = vessel.clone()
    root.add(g)
    g.position.set(18 + i * 10, -0.399, 24 - rng() * 42)
    g.rotation.y = rng() * pi
    g.scale.setScalar(i === 1 ? 0.98 : 0.713)
    return g
  })
  return (pos: T.Vector3, t: number) => {
    blooms(pos, t)
    vessel.position.set(
      8.64 + 1.68 * sin(t * 0.117),
      -0.384 + 0.039 * sin(1.17 * t),
      15.94 - 16.71 * sin(t * 0.064)
    )
    vessel.rotation.set(0.021 * cos(t * 1.14), -0.268 - 0.144 * sin(t * 0.183), 0.023 * sin(t * 1.61))
    location.copy(vessel.position)
    for (const [i, g] of boats.entries()) {
      g.position.z = 31 - i * 16 + 8.96 * sin(t * 0.065 + i)
      g.rotation.z = 0.021 * sin(t * 1.67 + 3 * i)
      g.position.y = -0.368 + 0.032 * cos(1.42 * t + i)
    }
    for (const bay of corridor) bay.visible = abs(pos.z - bay.position.z) < 49
  }
}
