import * as T from 'three'
import { Kit, mesh, drawTex, v, pi, tau } from '../kit'
import type { Stock } from '../../atlas/flight/construction'

const steel = 0x838886,
  bronze = 0xae8150,
  graphite = 0x3c4142,
  rubber = 0x252526,
  red = 0xab391e
const face = v(0, 0, 1)
const bezel = [
  [0.88, -0.19],
  [1, -0.136],
  [1, 0.018],
  [0.974, 0.064],
  [0.936, 0.083],
  [0.885, 0.06],
  [0.861, 0.037],
  [0.861, -0.11],
  [0.88, -0.19]
]

// Glass and dial share a single small texture. The spindle stays in world
// space so it keeps its parallax on the descent and in the wet reflection.
function instrument(k: Kit, scene: T.Scene, b: Stock) {
  const dial = k.own(
    drawTex(384, 384, (c, w, h) => {
      c.translate(w / 2, h / 2)
      const paper = c.createRadialGradient(0, -21, 23, 0, 0, 192)
      paper.addColorStop(0, '#f8ead0')
      paper.addColorStop(0.79, '#dac595')
      paper.addColorStop(0.96, '#aa9067')
      paper.addColorStop(1, '#513922')
      c.fillStyle = paper
      c.fillRect(-192, -192, 384, 384)
      c.lineWidth = 13
      c.strokeStyle = '#b03715'
      c.beginPath()
      c.arc(0, 0, 164, 0.045 * pi, 0.25 * pi)
      c.stroke()
      for (let i = 0; i <= 50; i++) {
        c.save()
        c.rotate((i / 50 - 0.5) * 1.5 * pi)
        const major = i % 5 === 0
        c.fillStyle = i > 42 ? '#962b20' : '#262521'
        c.fillRect(major ? -4 : -2, -169, major ? 8 : 4, major ? 33 : 17)
        if (i % 10 === 0) {
          c.font = 'bold 32px sans-serif'
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.translate(0, -105)
          c.rotate(-(i / 50 - 0.5) * 1.5 * pi)
          c.fillText(String(i / 5), 0, 0)
        }
        c.restore()
      }
      c.font = 'bold 29px monospace'
      c.textAlign = 'center'
      c.fillStyle = '#393128'
      c.fillText('bar', 0, 91)
      c.lineWidth = 2
      c.strokeStyle = '#56452d'
      c.strokeRect(-39, 113, 78, 12)
      const glint = c.createLinearGradient(-149, -88, 90, 158)
      glint.addColorStop(0, '#cfefff0e')
      glint.addColorStop(0.19, '#efffff63')
      glint.addColorStop(0.23, '#efffff14')
      glint.addColorStop(0.39, '#98cdff18')
      glint.addColorStop(0.41, '#c6daff00')
      c.fillStyle = glint
      c.fillRect(-192, -192, 384, 384)
    })
  )
  const at = v(1.394, 2.827, -5.153)
  const z = (u: number) => at.clone().setZ(at.z + u)
  b.bar(steel, 0.082, z(-0.49), z(-0.108), 12)
  b.bar(bronze, 0.14, z(-0.32), z(-0.236), 6)
  b.bar(graphite, 0.315, z(-0.193), z(-0.012), 32)
  b.collar(bronze, at, face, 0.338, bezel, 40)
  b.bar(rubber, 0.301, z(-0.019), z(0.006), 32)
  mesh(
    scene,
    k.own(new T.CircleGeometry(0.291, 48)),
    k.own(new T.MeshBasicMaterial({ map: dial, color: 0xcebdab })),
    at.x,
    at.y,
    at.z + 0.01
  )
  // Small moving needle, two stops, and a locknut on the spindle.
  const needle = new T.Group()
  scene.add(needle)
  needle.position.copy(z(0.016))
  k.box(needle, k.own(new T.MeshBasicMaterial({ color: 0x831018 })), 0.022, 0.293, 0.006, 0, 0.083, 0)
  b.bar(graphite, 0.036, z(0.015), z(0.033), 12)
  b.bar(bronze, 0.018, z(0.032), z(0.04), 8)
  for (const sign of [-1, 1]) {
    const stop = at.clone().add(v(sign * 0.166, -0.18, 0.01))
    b.bar(graphite, 0.011, stop, stop.clone().add(v(0, 0, 0.019)), 6)
  }
  return needle
}

function serviceWire(b: Stock, a: T.Vector3, c: T.Vector3, slack: number, thick = 0.021) {
  let p = a
  for (let i = 1; i <= 13; i++) {
    const t = i / 13,
      q = a.clone().lerp(c, t)
    q.y -= slack * 4 * t * (1 - t)
    b.bar(rubber, thick, p, q, 6)
    p = q
  }
}

export function valveRoom(k: Kit, scene: T.Scene, b: Stock) {
  const wheel = v(1.394, 1.986, -5.289)
  b.bar(graphite, 0.226, wheel.clone().setZ(-5.631), wheel, 24)
  b.collar(steel, wheel, face, 0.236, bezel, 24)
  b.bar(bronze, 0.125, wheel, wheel.clone().setZ(-5.188), 12)
  for (let j = 0; j < 8; j++) {
    const a = (tau * j) / 8
    const pin = wheel.clone().add(v(0.174 * Math.cos(a), 0.174 * Math.sin(a), 0))
    b.bar(bronze, 0.024, pin, pin.clone().add(v(0, 0, 0.044)), 6)
  }
  // Sight tube beside the pressure gauge, hand valves, scale and feed line.
  const height = [1.62, 2.968]
  for (const y of height) {
    b.bar(bronze, 0.054, v(1.975, y, -5.94), v(1.975, y, -5.305), 12)
    b.bar(steel, 0.093, v(1.975, y - 0.131, -5.362), v(1.975, y + 0.123, -5.362), 6)
    b.bar(red, 0.136, v(1.975, y, -5.286), v(1.975, y, -5.221), 12)
    b.bar(bronze, 0.047, v(1.975, y, -5.276), v(1.975, y, -5.196), 6)
  }
  b.bar(0xa0bcbc, 0.045, v(1.975, height[0], -5.362), v(1.975, height[1], -5.362), 12)
  b.box(0xb0a686, 0.186, 1.189, 0.033, v(1.978, 2.288, -5.432))
  for (let i = 0; i < 14; i++)
    b.box(graphite, i % 3 ? 0.028 : 0.05, 0.016, 0.013, v(2.047, 1.817 + i * 0.074, -5.411))
  // Bolt the collector ladder into two flared shoes. The yellow grip
  // sleeves are short to leave the dark worn centres of the rungs bare.
  for (const x of [-2.73, -2.283]) {
    b.box(graphite, 0.213, 0.084, 0.337, v(x, 0.047, -0.247))
    b.bar(steel, 0.075, v(x, 0.056, -0.247), v(x, 0.196, -0.247), 12)
    for (const d of [-1, 1])
      b.bar(bronze, 0.029, v(x, 0.074, -0.247 + d * 0.118), v(x, 0.119, -0.247 + d * 0.118), 6)
    for (const j of [1, 5, 9]) {
      const a = v(x, 0.176 + j * 0.281, -0.247)
      b.bar(0xcc8d31, 0.033, a, a.clone().add(v(x < -2.5 ? 0.105 : -0.105, 0, 0)), 10)
      b.bar(steel, 0.023, a.clone().add(v(0, 0, 0.038)), a.clone().add(v(0, 0, 0.063)), 6)
    }
  }
  // Pipe hangers sit on the same cross member as the walkway joists.
  for (let j = 0; j < 3; j++) {
    const z = -0.12 - 2.24 * j
    b.beam(steel, 0.079, 0.063, v(4.994, 1.912, z), v(4.994, 3.826, z))
    b.beam(graphite, 0.111, 0.064, v(4.279, 1.818, z), v(5.027, 1.818, z))
    b.beam(steel, 0.061, 0.066, v(4.523, 1.818, z), v(4.992, 1.29, z))
    b.bar(graphite, 0.057, v(4.994, 0.059, z), v(4.994, 1.963, z))
    for (const y of [0.23, 1.823, 3.703]) b.bar(bronze, 0.09, v(4.994, y, z), v(4.994, y + 0.091, z), 6)
    b.box(0x8f7759, 0.095, 0.146, 0.177, v(4.275, 3.924, z))
    for (const y of [3.902, 3.961]) b.bar(steel, 0.019, v(4.255, y, z), v(4.199, y, z), 6)
    for (const y of [0, 3.934]) {
      b.box(steel, 0.093, 0.081, 0.178, v(4.345, y + 0.114, z))
      b.bar(graphite, 0.054, v(4.341, y + 0.068, z), v(4.341, y + 0.233, z))
    }
    for (const [i, slack] of [0.326, 0.207].entries())
      serviceWire(b, v(4.348 + 0.07 * i, 3.833, z), v(4.348 + 0.07 * i, 3.833, z - 2.24), slack + 0.039 * j)
  }
  for (const x of [-4.676, -0.339, 3.241, 6.081]) {
    b.box(graphite, 0.13, 0.114, 1.324, v(x, 4.172, -4.318))
    for (const z of [-4.949, -4.041]) {
      b.bar(steel, 0.034, v(x, 4.087, z), v(x, 7.85, z))
      b.bar(bronze, 0.073, v(x, 4.052, z), v(x, 4.146, z), 6)
    }
  }
  // An electrical junction box and trunking run outside the arch opening.
  const x = -5.984
  b.box(graphite, 1.097, 1.196, 0.32, v(x, 1.679, -5.327))
  b.box(0x506365, 0.989, 1.084, 0.059, v(x, 1.679, -5.139))
  for (const dx of [-0.425, 0.425])
    for (const dy of [-0.457, 0.457])
      b.bar(steel, 0.031, v(x + dx, 1.679 + dy, -5.152), v(x + dx, 1.679 + dy, -5.084), 6)
  for (let j = 0; j < 6; j++) {
    b.box(rubber, 0.654, 0.034, 0.036, v(x, 1.338 + 0.068 * j, -5.089))
    b.box(steel, 0.667, 0.023, 0.046, v(x, 1.363 + 0.068 * j, -5.085))
  }
  for (let j = 0; j < 3; j++) {
    const dx = x - 0.227 + j * 0.227
    b.bar(graphite, 0.084, v(dx, 1.923, -5.171), v(dx, 1.923, -5.066), 12)
    b.bar([0xffb460, 0x673423, 0x455259][j], 0.051, v(dx, 1.923, -5.067), v(dx, 1.923, -5.041), 12)
    b.bar(rubber, 0.035, v(dx, 2.161, -5.271), v(dx, 4.216, -5.271))
    b.bar(bronze, 0.071, v(dx, 2.251, -5.271), v(dx, 2.356, -5.271), 6)
    b.bar(graphite, 0.042, v(dx, 4.206, -5.271), v(dx, 4.206, -6.48))
  }
  b.bar(steel, 0.073, v(x, 1.536, -5.267), v(x, 1.536, -5.903))
  return instrument(k, scene, b)
}
