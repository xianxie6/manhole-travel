import * as T from 'three'
import { group, mesh, random, v, tau, triangles } from '../kit'
import { CLOTH, SKIN, METAL, type Carpentry } from './carpentry'
const { sin, cos, abs, exp, pow } = Math

/** The eyes are inset into the same rounded surface as the brow and cheek.
 * The narrowest rings form the jaw and chin. Look direction is local -Z. */
export function face(c: Carpentry, coat: T.Group, i: number, skin: T.Material, hair: T.Material) {
  const { k } = c,
    head = group(coat, 0, 0.697, -0.049)
  const slim = i % 3 === 1
  const rng = random(552 + i * 1033)
  const warm = c.paint(0xa05f49, SKIN),
    ink = c.paint(0x311811, CLOTH)
  const whites = c.paint(0xdcc6a6, SKIN),
    dark = c.paint(0x462320, CLOTH)
  const lit = c.paint(0xffeecc, SKIN, 1.53)
  const rows = [
    [-0.141, 0.018, 0.026, -0.066],
    [-0.134, 0.052, 0.047, -0.051],
    [-0.11, 0.076, 0.075, -0.031],
    [-0.091, 0.084, 0.086, -0.018],
    [-0.077, 0.088, 0.094, -0.012],
    [-0.054, 0.093, 0.103, -0.003],
    [-0.039, 0.102, 0.109, 0.004],
    [-0.027, 0.105, 0.111, 0.005],
    [-0.013, 0.106, 0.105, 0.005],
    [0.003, 0.105, 0.105, 0.004],
    [0.016, 0.103, 0.112, 0.003],
    [0.026, 0.105, 0.117, 0.005],
    [0.048, 0.108, 0.116, 0.005],
    [0.076, 0.102, 0.107, 0.012],
    [0.111, 0.087, 0.093, 0.014],
    [0.147, 0.035, 0.048, 0.022],
    [0.151, 0.001, 0.002, 0.023]
  ]
  const vertices: number[] = [],
    indices: number[] = []
  const n = 30
  for (const [r, [y, w, d, z]] of rows.entries()) {
    for (let j = 0; j < n; j++) {
      const a = (tau * j) / n
      const x = w * sin(a)
      const cheek = exp(-pow((abs(x) - 0.059) / 0.028, 2) - pow((y + 0.037) / 0.013, 2))
      const socket = exp(-pow((abs(x) - 0.044) / 0.021, 2) - pow((y + 0.001) / 0.024, 2))
      vertices.push(x, y, z - d * cos(a) + (0.007 * socket - 0.007 * cheek) * Math.max(0, cos(a)))
      if (!r) continue
      const q = r * n + j,
        p = r * n + ((j + 1) % n)
      indices.push(q, p, p - n, p - n, q - n, q)
    }
  }
  mesh(head, k.own(triangles(vertices, undefined, indices)), skin)
  const lip = c.paint(slim ? 0x913b33 : 0x87422f, SKIN)
  k.ball(head, lip, 0.029, 0.0062, 0.006, 0, -0.078, -0.106, 11)
  k.ball(head, dark, 0.032, 0.0023, 0.004, 0, -0.076, -0.11, 11)
  k.ball(head, skin, 0.013, 0.043, 0.014, 0, -0.013, -0.107, 13).rotation.x = 0.317
  k.ball(head, skin, 0.014, 0.012, 0.014, 0, -0.039, -0.121, 12)
  for (const s of [-1, 1]) {
    k.ball(head, skin, 0.012, 0.009, 0.012, s * 0.011, -0.043, -0.112, 11)
    k.ball(head, warm, 0.006, 0.0023, 0.005, s * 0.01, -0.048, -0.119, 9)
    k.ball(head, skin, 0.018, 0.032, 0.016, s * 0.102, -0.021, 0.007, 10)
    k.ball(head, warm, 0.01, 0.019, 0.011, s * 0.112, -0.021, 0.001, 9)
    k.ball(head, warm, 0.014, 0.009, 0.012, s * 0.039, -0.003, -0.088, 9)
    const eye = group(head, s * 0.0415, -0.003, -0.089)
    eye.rotation.y = -s * 0.314
    k.ball(eye, whites, 0.0187, 0.0096, 0.0093, 0, 0, -0.001, 10)
    k.ball(eye, ink, 0.0097, 0.0096, 0.004, 0, 0, -0.009, 11)
    k.ball(eye, lit, 0.0024, 0.0024, 0.001, -0.003, 0.002, -0.013, 7)
    k.ball(eye, hair, 0.022, 0.0038, 0.006, 0, 0.007, -0.006, 13).rotation.z = 0.067 * s
    k.ball(eye, hair, 0.023, 0.005, 0.008, -0.002 * s, 0.025, -0.013, 12).rotation.z = -0.1 * s
    if (i === 2 || i === 6 || i === 8) {
      k.ring(eye, c.paint(0x462916, METAL), 0.0298, 0.0025, 0, 0, -0.021, 17)
      k.bar(head, dark, 0.0027, v(0.07 * s, -0.003, -0.099), v(0.106 * s, 0.006, 0.011), 5)
      k.bar(head, dark, 0.002, v(0.015 * s, -0.001, -0.12), v(0, 0.003, -0.116), 5)
    }
  }
  head.scale.set(slim ? 0.955 : 1, 1 + ((i % 4) - 1.5) * 0.019, 1)
  k.ball(head, hair, 0.119, 0.116, 0.126, 0, 0.07, 0.019, 22)
  k.ball(head, hair, 0.114, 0.132, 0.095, 0, 0.028, 0.058, 17)
  if (slim || i === 3 || i === 8) {
    k.ball(head, hair, 0.118, 0.147, 0.092, 0, -0.034, 0.094, 19)
    if (i % 2) {
      k.ball(head, hair, 0.071, 0.092, 0.081, 0, 0.011, 0.166, 15)
      k.ball(head, hair, 0.042, 0.136, 0.047, 0.009, -0.109, 0.167, 14).rotation.x = -0.187
    } else k.ball(head, hair, 0.089, 0.082, 0.081, 0.011, 0.137, 0.117, 14)
    k.bar(head, c.paint(0x9c571b, METAL), 0.005, v(-0.152, 0.062, 0.119), v(0.161, 0.135, 0.109), 7)
  }
  const sheen = c.paint(i % 3 === 1 ? 0x271c18 : 0x35211c, CLOTH)
  for (let j = -6; j <= 6; j++) {
    const x = j * 0.013
    const lock = group(head, x, 0.092 + 0.021 * rng(), -0.081 + (0.039 * abs(j)) / 6)
    lock.rotation.set(-0.29 - rng() * 0.263, 0.075 * j, 0.348)
    k.ball(lock, j % 4 === 0 ? sheen : hair, 0.022, 0.049 + 0.011 * rng(), 0.034, 0, 0, 0, 10)
  }
  for (const s of [-1, 1]) {
    k.ball(head, hair, 0.016, 0.068, 0.03, s * 0.099, 0.032, -0.026, 9).rotation.x = 0.31
    k.ball(head, hair, 0.02, 0.081, 0.043, s * 0.097, 0.022, 0.046, 9)
  }
  if (i % 5 === 0) {
    const cap = c.paint(i === 0 ? 0x574034 : 0x253946, CLOTH)
    k.ball(head, cap, 0.138, 0.087, 0.149, 0, 0.115, 0.002, 16)
    k.ball(head, cap, 0.159, 0.019, 0.162, 0, 0.083, -0.026, 16)
    k.cyl(head, c.paint(0x2b1d16, CLOTH), 0.134, 0.137, 0.024, 0, 0.097, 0, 20)
  }
  c.pack(head)
  return head
}
