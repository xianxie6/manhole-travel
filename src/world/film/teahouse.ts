import * as T from 'three'
import { group, pi, tau, v, drawTex } from '../kit'
import { stair, treadHeight } from '../../game/street'
import { Carpentry, STONE, TILE, METAL, PAPER, FIRED } from './carpentry'
import { eaves, lantern } from './shops'

// A freestanding bay over the pastry stall. The cut-out really opens towards
// the bridge, so the boat, shadows and pedestrians are visible from upstairs.
export function teahouse(c: Carpentry, parent: T.Group) {
  const { k } = c
  const g = group(parent),
    { foot, top, edge, inside, rail, rise, steps } = stair
  const depth = rail - inside,
    middle = (rail + inside) * 0.5,
    run = (top - foot) / steps
  const walnut = c.paint(0x67331b),
    black = c.paint(0x2a1915),
    honey = c.paint(0x944a1c)
  const slate = c.paint(0x665e54, STONE),
    brass = c.paint(0xdf9145, METAL)
  const tile = c.paint(0x2d3339, TILE)
  const light = c.paint(0xfcb950, PAPER, 3.325)
  for (let i = 0; i < steps; i++) {
    const x = foot + run * (i + 0.5),
      y = ((i + 1) * rise) / steps
    k.box(g, i < 2 ? slate : walnut, run + 0.007, y, depth, x, y / 2, middle)
    k.box(g, i < 2 ? slate : honey, run + 0.044, 0.049, depth + 0.007, x - 0.014, y - 0.023, middle)
    k.box(g, black, 0.015, 0.019, depth, x - run * 0.5 - 0.002, y - 0.062, middle)
    k.box(g, brass, 0.019, 0.009, depth * 0.91, x - run * 0.5 + 0.025, y + 0.003, middle)
    if (i % 4 === 1) k.box(g, light, run * 0.59, 0.048, 0.014, x, y - 0.094, rail + 0.006)
  }
  const ledge = edge + 0.416
  k.box(g, walnut, ledge - top, rise, depth, (top + ledge) / 2, rise / 2, middle)
  for (let i = 0; i < 10; i++) {
    const x = top + ((i + 0.5) * (ledge - top)) / 10
    k.box(g, i % 2 ? walnut : honey, (ledge - top) / 10 - 0.009, 0.049, depth + 0.082, x, rise - 0.021, middle)
    k.box(g, black, 0.112, rise, 0.084, x, rise / 2, rail + 0.009)
  }
  k.box(g, slate, ledge - top, 0.393, depth + 0.061, (top + ledge) / 2, 0.191, middle)
  for (const side of [inside + 0.046, rail - 0.048]) {
    for (const h of [0.26, 0.79]) {
      k.beam(g, walnut, 0.085, 0.082, v(foot, rise / steps + h, side), v(top, rise + h, side))
      k.box(g, h > 0.4 ? honey : walnut, ledge - top, 0.079, 0.082, (top + ledge) / 2, rise + h, side)
    }
    for (let i = 0; i < 24; i++) {
      const x = foot + (i * (ledge - foot)) / 23,
        y = treadHeight(x)
      k.box(g, walnut, 0.061, 0.824, 0.05, x, y + 0.41, side)
      if (i % 4 === 0) {
        k.box(g, black, 0.098, 1.009, 0.083, x, y + 0.448, side)
        k.box(g, brass, 0.107, 0.026, 0.105, x, y + 0.903, side)
        k.ball(g, honey, 0.064, 0.071, 0.064, x, y + 0.977, side, 9)
      }
    }
  }
  const sign = k.own(
    drawTex(512, 166, (ctx) => {
      ctx.fillStyle = '#3c1b12'
      ctx.fillRect(0, 0, 512, 166)
      ctx.strokeStyle = '#c19457'
      ctx.lineWidth = 6
      ctx.strokeRect(9, 9, 494, 148)
      ctx.fillStyle = '#ffdea6'
      ctx.textAlign = 'center'
      ctx.font = 'bold 90px "Songti SC",serif'
      ctx.fillText('望桥楼', 256, 114)
    })
  )
  const type = k.own(new T.MeshBasicMaterial({ map: sign }))
  for (const end of [foot, ledge]) {
    const entrance = group(g, end, 0, middle)
    entrance.rotation.y = end === foot ? -pi / 2 : pi / 2
    for (const s of [-1, 1]) {
      k.box(entrance, walnut, 0.15, 2.71, 0.137, s * 0.729, 1.306, 0.041)
      k.box(entrance, slate, 0.184, 0.311, 0.183, s * 0.729, 0.152, 0.041)
      k.box(entrance, brass, 0.164, 0.084, 0.159, s * 0.729, 2.34, 0.048)
    }
    if (end === foot) {
      k.box(entrance, black, 0.144, 2.556, 0.13, 0.729, 1.366, 0.026)
      k.box(entrance, walnut, 1.11, 0.377, 0.097, 1.003, 2.246, 0.111)
      k.plane(entrance, type, 1.06, 0.344, 1.003, 2.246, 0.163)
      eaves(c, entrance, 1.04, 2.764, -0.181, 1.257, 0.488, false)
      lantern(c, entrance, -0.703, 2.017, 0.346, 0.56)
      k.glow(entrance, '#ff7521', -0.704, 1.956, 0.326, 1.36, 1.447, 0.62)
    } else {
      k.box(entrance, black, 1.712, 0.193, 0.223, 0, 2.384, 0.042)
      k.box(entrance, walnut, 1.02, 0.343, 0.097, 0, 2.184, 0.113)
      k.plane(entrance, type, 0.977, 0.323, 0, 2.184, 0.164)
    }
  }
  const bay = group(g, -7.143, 4.073, 32.368)
  bay.rotation.y = pi - 0.779
  // Tea-stained lattice, bevelled moon window, polished sill.
  const radius = 0.959,
    w = 1.302
  const idx: number[] = [],
    points: number[] = []
  const n = 88
  for (let i = 0; i <= n; i++) {
    const a = (tau * i) / n,
      x = Math.cos(a),
      y = Math.sin(a),
      extent = w / Math.max(Math.abs(x), Math.abs(y))
    points.push(radius * x, radius * y, 0, extent * x, extent * y, 0)
    if (i < n) {
      const j = 2 * i
      idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2)
    }
  }
  const panel = k.own(new T.BufferGeometry())
  panel.setIndex(idx)
  panel.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  panel.computeVertexNormals()
  bay.add(new T.Mesh(panel, walnut))
  for (const s of [-1, 1]) {
    k.box(bay, black, 0.121, w * 2, 0.243, s * (w - 0.047), 0, 0)
    k.box(bay, black, w * 2, 0.121, 0.241, 0, s * (w - 0.045), 0)
    for (let j = 0; j < 6; j++) {
      const x = s * (0.253 + j * 0.177)
      const start = x * x < 0.965 ? Math.sqrt(0.968 - x * x) : 0
      for (const d of [-1, 1]) {
        k.box(bay, black, 0.034, w - start, 0.149, x, d * (w + start) * 0.5, 0)
        k.box(bay, black, w - start, 0.032, 0.146, d * (w + start) * 0.5, x, 0)
      }
    }
    k.ring(bay, black, 1.06, 0.057, 0, 0, s * 0.04, 88)
    k.ring(bay, honey, 0.987, 0.054, 0, 0, s * 0.036, 88)
    k.ring(bay, brass, 0.947, 0.009, 0, 0, s * 0.078, 88)
    k.ring(bay, brass, 1.114, 0.012, 0, 0, s * 0.073, 88)
  }
  k.box(bay, black, 2.618, 0.549, 0.426, 0, -1.237, 0.086)
  k.box(bay, honey, 2.78, 0.134, 0.704, 0, -0.943, 0.012)
  k.box(bay, black, 2.846, 0.081, 0.76, 0, -1.02, 0)
  k.box(bay, brass, 2.801, 0.023, 0.723, 0, -0.98, 0)
  for (const s of [-1, 1]) {
    k.box(bay, walnut, 0.168, 2.91, 1.299, s * 1.26, -0.027, -0.57)
    k.box(bay, black, 0.169, 2.91, 0.122, s * 1.255, -0.027, -1.164)
    for (let i = 0; i < 7; i++) k.box(bay, black, 0.12, 0.066, 1.169, s * 1.173, i * 0.391 - 1.163, -0.582)
    k.box(bay, black, 0.084, 2.71, 0.073, s * 1.144, -0.021, -0.722)
  }
  k.box(bay, walnut, 2.68, 0.126, 1.342, 0, -1.383, -0.564)
  k.box(bay, black, 2.68, 0.158, 1.521, 0, 1.269, -0.538)
  const porcelain = c.paint(0x89b7bc, FIRED)
  for (const x of [-0.549, -0.343]) {
    k.cyl(bay, porcelain, 0.077, 0.041, 0.092, x, -0.823, -0.229, 22)
    k.cyl(bay, brass, 0.078, 0.078, 0.008, x, -0.775, -0.229, 22)
    k.cyl(bay, black, 0.071, 0.067, 0.006, x, -0.77, -0.229, 22)
  }
  k.cyl(bay, porcelain, 0.062, 0.103, 0.224, 0.658, -0.761, -0.217, 21)
  for (let i = 0; i < 7; i++) {
    const tip = v(0.431 + i * 0.065, -0.524 + (i % 3) * 0.086, -0.224 + (i % 2) * 0.08)
    k.bar(bay, black, 0.005, v(0.659, -0.653, -0.217), tip, 5)
    for (let p = 0; p < 5; p++) {
      const a = (tau * p) / 5
      k.ball(
        bay,
        c.paint(i % 2 ? 0xf8bbb9 : 0xf9eed5, FIRED),
        0.021,
        0.024,
        0.017,
        tip.x + 0.018 * Math.cos(a),
        tip.y + 0.017 * Math.sin(a),
        tip.z,
        7
      )
    }
  }
  k.box(g, black, 3.847, 0.156, 1.84, -9.294, rise + 2.596, middle)
  eaves(c, bay, 0, 1.396, -0.47, 2.886, 1.037, false)
  lantern(c, bay, 0.917, 0.713, 0.292, 0.517)
  k.glow(bay, '#ff782c', 0.921, 0.716, 0.293, 1.57, 1.67, 0.637)
  k.box(g, tile, 0.132, 0.118, 1.84, -10.713, rise + 2.681, middle)
  c.pack(g)
  return makeShutters(c, bay)
}

function makeShutters(c: Carpentry, frame: T.Group) {
  const { k } = c
  const rail = c.paint(0x4a2514),
    rim = c.paint(0x7a411c),
    brass = c.paint(0xc69151, METAL)
  const hinges: T.Group[] = []
  const silk = k.own(
    drawTex(512, 512, (g, w, h) => {
      const glow = g.createRadialGradient(w * 0.28, h * 0.62, 55, w * 0.35, h * 0.55, w * 0.73)
      glow.addColorStop(0, '#ffdda5')
      glow.addColorStop(0.61, '#ffc380')
      glow.addColorStop(1, '#a3643d')
      g.fillStyle = glow
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#622e1413'
      for (let x = 0; x < w; x += 2) g.fillRect(x, 0, 1, h)
      for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1)
      // A sparse ink painting of plum branches spanning the two panels.
      for (const [x, y, a, r] of [
        [15, 387, -0.38, 246],
        [482, 151, 2.85, 215],
        [147, 508, -1.37, 156]
      ]) {
        g.save()
        g.translate(x, y)
        g.rotate(a)
        g.strokeStyle = '#65351f87'
        g.lineWidth = 4
        g.beginPath()
        g.moveTo(0, 0)
        g.lineTo(r * 0.45, -10)
        g.lineTo(r * 0.64, 3)
        g.lineTo(r, -26)
        g.stroke()
        for (let i = 0; i < 8; i++) {
          const u = 0.273 + 0.087 * i,
            b = u * r,
            p = i % 2 ? -1 : 1
          const t = -11 + p * (26 + (i % 3) * 13)
          g.lineWidth = 2
          g.beginPath()
          g.moveTo(b, -7)
          g.lineTo(b + 27, t)
          g.stroke()
          g.fillStyle = i % 3 === 0 ? '#efb582' : '#a74025'
          for (let j = 0; j < 5; j++) {
            g.beginPath()
            g.arc(b + 27 + Math.cos((j * tau) / 5) * 6, t + Math.sin((j * tau) / 5) * 6, 4.62, 0, tau)
            g.fill()
          }
          g.fillStyle = '#763620'
          g.fillRect(b + 25, t - 2, 4, 4)
        }
        g.restore()
      }
    })
  )
  const panel = k.own(new T.MeshBasicMaterial({ map: silk, side: T.DoubleSide }))
  for (const s of [-1, 1]) {
    const hinge = group(frame, s * 0.928, 0, 0.106)
    const side = group(hinge, -s * 0.928, 0, 0)
    const geo = k.own(new T.CircleGeometry(0.928, 42, s < 0 ? pi / 2 : -pi / 2, pi))
    side.add(new T.Mesh(geo, panel))
    k.box(side, rail, 0.046, 1.848, 0.064, s * 0.024, 0, 0)
    for (const x of [0.121, 0.466, 0.737]) {
      const h = Math.sqrt(0.928 ** 2 - x * x)
      k.box(side, rim, 0.029, h * 2, 0.055, s * x, 0, 0)
    }
    for (const y of [-0.686, -0.624, -0.302, 0.302, 0.624, 0.686]) {
      const x = Math.sqrt(0.928 ** 2 - y * y)
      k.box(side, y === 0.302 || y === -0.302 ? rim : rail, x, 0.024, 0.064, (s * x) / 2, y, 0)
    }
    const arc = Array.from({ length: 39 }, (_, i) =>
      v(s * Math.sin((pi * i) / 38) * 0.915, Math.cos((pi * i) / 38) * 0.915, 0)
    )
    k.tube(side, rail, 0.024, arc, 6, 52)
    k.ring(side, brass, 0.047, 0.009, s * 0.071, -0.104, -0.037, 22)
    k.ball(side, brass, 0.015, 0.013, 0.014, s * 0.071, -0.062, -0.043, 8)
    c.pack(side)
    hinges.push(hinge)
  }
  return (u: number) =>
    hinges.forEach((node, i) => {
      node.rotation.y = (i ? 1 : -1) * u * 1.859
    })
}
