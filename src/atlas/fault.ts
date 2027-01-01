import * as T from 'three'
import { Foundry, rim, tau, turn } from './steel'
import { lip, seed } from './geo'
/** The same Fourier profile displaces the coast, the cut face and each riser.
 * Rows start slightly inside the ground, cross the lip and turn in under it. */
export function fault(b: Foundry, sign: number) {
  const n = 768
  const rng = seed(768 + sign)
  const shape = Array.from({ length: n }, (_, i) => {
    const t = (tau * i) / n,
      angle = lip(t, sign)
    const drop =
      55 +
      19 * Math.sin(t * 9 + sign) +
      17 * Math.sin(t * 5 + 2.1 * sign) +
      9 * Math.cos(t * 33) +
      4 * Math.sin(t * 71) +
      rng() * 9
    return { y: 1000 * Math.sin(angle), r: 1000 * Math.cos(angle), drop }
  })
  const verts = [],
    tri = [],
    uv = []
  const layers = [
    [6, -6, 0],
    [0, 0.1, 0],
    [-2, -1, 1.3],
    [-6, -2, 3.2],
    [-10, -0.6, 2.3],
    [-14, -4, 2.4],
    [-15, -9, 2.7],
    [-19, -6, 3.6],
    [-24, -10, 5.6],
    [-27, -13, 6.7],
    [-36, -18, 8.8],
    [-42, -22, 9.7],
    [-49, -32, 12],
    [-55, -45, 15],
    [-56, -62, 20],
    [-53, -94, 15],
    [-45, -154, 19],
    [-22, -286, 4],
    [18, -377, 0]
  ]
  for (const [j, [h, x, noise]] of layers.entries()) {
    for (let i = 0; i <= n; i++) {
      const { y, r, drop } = shape[i % n]
      const q = i % n
      const ratio = (Math.sin(q * 0.162) + Math.sin(q * 0.397) * 0.63 + Math.sin(q * 0.723) * 0.26) * 0.39
      const dx = Math.cos(q * 1.796 + j * 1.012) + Math.sin(q * 0.66 + j * 0.62) * 0.43
      const w = drop / 55,
        a = y + (h > 0 ? h : h * w) + noise * (ratio + 0.26 * dx)
      const down = r + x + noise * (0.57 * ratio + 0.47 * dx)
      const p = rim((turn * i) / n, a * sign, down)
      verts.push(p.x, p.y, p.z)
      uv.push(i / n, Math.abs(h) / 55)
      if (j && i) {
        const c = j * (n + 1) + i,
          d = c - n - 1
        if (sign > 0) tri.push(c - 1, c, d - 1, d - 1, c, d)
        else tri.push(c, c - 1, d - 1, c, d - 1, d)
      }
    }
  }
  const m = new T.BufferGeometry()
  m.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  m.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  m.setIndex(tri)
  m.computeVertexNormals()
  b.skin(-1, m)
}
