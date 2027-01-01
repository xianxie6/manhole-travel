import * as T from 'three'
import { group, mesh, pi, triangles, type Kit, type Obj } from '../kit'
import { bridges, bridgeHalf as edge, bridgeY, type Layout } from '../../game/street'
import { Fixtures } from './fixtures'
import { buildingType } from './style'

const intrados = (x: number) => Math.sqrt(Math.max(0, 1 - ((x - 7) / 7.21) ** 2)) * 2.94 - 1.17

// Four independent strips keep the deck's normals and paving joints separate
// from the sidewalls. Its height is the same function the player walks on.
function barrel() {
  const pos: number[] = [],
    uv: number[] = [],
    index: number[] = []
  for (let face = 0; face < 4; face++) {
    let arc = 0,
      lastY = 0
    for (let j = 0; j <= 80; j++) {
      const x = j / 4 - 3,
        y = bridgeY(x),
        low = intrados(x)
      if (j) arc += Math.hypot(0.25, y - lastY)
      lastY = y
      const corners = [
        [y, -edge],
        [y, edge],
        [low, edge],
        [low, -edge]
      ]
      const offset = pos.length / 3
      for (const c of [face, (face + 1) % 4]) {
        const [alt, side] = corners[c]
        pos.push(x, alt, side)
        if (face % 2) uv.push(x * 0.322, alt * 0.322)
        else uv.push(arc * 0.286, 0.5 + side * 0.286)
      }
      if (j !== 80) index.push(offset, offset + 1, offset + 2, offset + 2, offset + 1, offset + 3)
    }
  }
  return triangles(pos, uv, index)
}

export function archedBridges(k: Kit, root: Obj, layout: Layout, stone: T.Material, halos: T.Sprite[]) {
  const family = buildingType(layout.city)
  const timber = family === 'machiya'
  const rail = layout.city.style === 'stone'
  const paris = family === 'mansard'
  const uk = family === 'terrace'
  const colonial = family === 'colonial'
  const cast = uk ? 0x245344 : paris ? 0x2c444d : timber ? 0x8c2e22 : colonial ? 0x604336 : 0xb9b4a6
  const gilded = timber ? 0x393137 : 0xc39153
  const apron = uk ? 0x41655a : paris ? 0xcdb99b : colonial ? 0xb89b82 : timber ? 0x55352d : 0xb0aa99
  const deck = k.shape('footbridge', barrel)
  const f = new Fixtures(k, root)
  const amber = k.lit(0xffd49a, 2.54)
  for (const station of bridges) {
    const bridge = group(root, 0, 0, station)
    mesh(bridge, deck, stone)
    f.mount(bridge)
    for (const side of [-1, 1]) {
      const plane = edge * side
      const postZ = (edge - 0.153) * side
      const beam = (
        color: number,
        x: number,
        y: number,
        nx: number,
        ny: number,
        z: number,
        h: number,
        d: number = h
      ) => {
        f.put(
          'panel',
          color,
          Math.hypot(nx - x, ny - y),
          h,
          d,
          (x + nx) / 2,
          (y + ny) / 2,
          z,
          0,
          0,
          Math.atan2(ny - y, nx - x)
        )
      }
      // Wedge joints and projecting keystone at the spring of the arch.
      for (let i = 0; i < 33; i++) {
        const a = ((i + 0.5) * pi) / 33,
          sin = Math.sin(a),
          cos = Math.cos(a)
        const w = (Math.hypot(7.21 * sin, 2.94 * cos) * pi) / 33 - 0.02
        const angle = Math.atan2(-2.94 * cos, 7.21 * sin)
        const centre = i === 16
        const x = 7 + 7.21 * cos,
          y = 2.94 * sin - 1.17
        const pc = centre && rail ? gilded : i % 3 === 0 && !uk ? 0xa39783 : apron
        f.put('panel', pc, w, centre ? 0.512 : 0.372, centre ? 0.315 : 0.217, x, y + 0.109, plane, 0, 0, angle)
        if (uk || paris) {
          f.put('panel', cast, w + 0.04, 0.084, 0.102, x, y - 0.071, plane + side * 0.135, 0, 0, angle)
          f.put('bud', gilded, 0.052, 0.052, 0.048, x, y + 0.163, plane + side * 0.12)
        }
        if (centre && rail) f.put('bud', gilded, 0.306, 0.312, 0.103, x, y + 0.117, plane + 0.16 * side)
      }
      for (let i = 0; i <= 16; i++) {
        const x = -3 + i * 1.25,
          y = bridgeY(x),
          major = i % 8 === 0
        const width = major ? 0.241 : rail ? 0.081 : timber ? 0.146 : 0.199
        const h = major && i !== 8 ? 1.14 : 1.005
        f.put('panel', cast, width, h, width, x, y + h / 2, postZ)
        for (const at of [0.109, 0.915])
          f.put('panel', major ? apron : cast, width + 0.052, 0.118, width + 0.052, x, y + at, postZ)
        f.put('panel', rail ? gilded : cast, width + 0.049, 0.047, width + 0.049, x, y + h + 0.003, postZ)
        if (!major && rail) f.put('bud', gilded, 0.102, 0.145, 0.102, x, y + 1.079, postZ)
        if (i === 8) f.put('bud', gilded, 0.12, 0.17, 0.12, x, y + 1.085, postZ)
        if (major && i !== 8) {
          const base = rail ? 2.765 : 1.271
          if (rail) {
            f.put('stem', cast, 0.122, 1.65, 0.122, x, y + 1.935, postZ)
            for (const at of [1.259, 2.613]) f.put('stem', gilded, 0.188, 0.07, 0.188, x, y + at, postZ)
          }
          const level = y + base
          f.put('panel', gilded, 0.398, 0.097, 0.398, x, level, postZ)
          if (paris || colonial) {
            k.ball(bridge, amber, 0.234, 0.312, 0.234, x, level + 0.314, postZ, 12)
            f.put('stem', cast, 0.209, 0.064, 0.209, x, level + 0.616, postZ)
          } else {
            k.box(bridge, amber, 0.297, 0.491, 0.297, x, level + 0.294, postZ)
            for (const a of [-1, 1])
              for (const b of [-1, 1])
                f.put('panel', cast, 0.033, 0.55, 0.033, x + a * 0.151, level + 0.298, postZ + b * 0.151)
            f.put('panel', cast, 0.464, 0.08, 0.464, x, level + 0.583, postZ)
            f.put('bud', cast, 0.479, 0.381, 0.479, x, level + 0.625, postZ)
          }
          halos.push(k.glow(bridge, '#ffac53', x, level + 0.308, postZ + side * 0.209, 1.736, 1.68, 0.69))
        }
        if (i === 16) continue
        const u = x + 1.25,
          next = bridgeY(u)
        beam(apron, x, y - 0.078, u, next - 0.078, plane, 0.202, 0.158)
        for (const ht of [0.212, 0.932])
          beam(cast, x, y + ht, u, next + ht, postZ, rail ? 0.069 : 0.121, rail ? 0.086 : 0.146)
        beam(timber ? 0x282327 : rail ? gilded : apron, x, y + 0.986, u, next + 0.986, postZ, 0.031, 0.135)
        if (paris) {
          for (const s of [-1, 1]) {
            beam(cast, x, y + 0.565 + s * 0.333, x + 0.625, (y + next) * 0.5 + 0.563, postZ, 0.034)
            beam(cast, x + 0.625, (y + next) * 0.5 + 0.563, u, next + 0.565 + s * 0.333, postZ, 0.034)
          }
          f.put('bud', gilded, 0.138, 0.168, 0.088, x + 0.625, (y + next) * 0.5 + 0.563, postZ)
        } else if (uk) {
          for (let j = 1; j < 7; j++) {
            const h = y + ((next - y) * j) / 7
            f.put('panel', cast, 0.033, 0.716, 0.037, x + (j * 1.25) / 7, h + 0.563, postZ)
            if (j % 2) f.put('bud', gilded, 0.066, 0.078, 0.081, x + (j * 1.25) / 7, h + 0.767, postZ)
          }
        } else if (timber) {
          beam(cast, x, y + 0.689, u, next + 0.689, postZ, 0.084, 0.063)
          for (const pct of [0.27, 0.5, 0.73])
            f.put('panel', cast, 0.046, 0.487, 0.047, x + pct * 1.25, y + (next - y) * pct + 0.46, postZ)
        } else if (rail) {
          for (const s of [-1, 1]) beam(cast, x, y + 0.57 + s * 0.34, u, next + 0.57 - s * 0.34, postZ, 0.044)
        } else {
          for (let j = 1; j < 4; j++) {
            const h = y + ((next - y) * j) / 4
            f.put('panel', apron, 0.093, 0.703, 0.106, x + (j * 1.25) / 4, h + 0.55, postZ)
          }
        }
      }
    }
  }
  f.finish()
}
