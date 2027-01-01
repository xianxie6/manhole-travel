import { screen, tiledRoof } from './wuyue'
import * as T from 'three'
import { v, group, pi, tau, random, drawTex, type Kit } from '../kit'
import { Carpentry, STONE, PAVER, TILE, PLASTER, PAPER, SILK, METAL, MOSS } from './carpentry'
import type { Shop } from '../../game/street'

const words = [
  '青石巷',
  '听雨茶楼',
  '吴门小笼',
  '桂花糖粥',
  '织云绸庄',
  '一壶春',
  '枕河书局',
  '桐花客栈',
  '小桥茶社',
  '秋棠糕团'
]
const { cos, sin } = Math

/** Glazed wooden windows sit in front of a recessed, lit display case. The rails
 * and lattice cast real silhouettes from either side of the shopfront. */
export function lights(k: Kit, lake = false) {
  const signs = (
    lake
      ? [
          '听荷轩',
          '桂雨茶社',
          '西湖藕粉',
          '龙井问茶',
          '烟柳绸庄',
          '湖上书屋',
          '荷风斋',
          '柳汀客舍',
          '桂花糕',
          '晚照茶肆'
        ]
      : words
  ).map((title, i) =>
    k.own(
      new T.MeshStandardMaterial({
        map: k.own(
          drawTex(192, 672, (g, w, h) => {
            const rng = random(37 + i)
            g.fillStyle = i % 3 === 0 ? '#452114' : '#161e21'
            g.fillRect(0, 0, w, h)
            for (let j = 0; j < 470; j++) {
              g.fillStyle = j % 2 ? '#fcdb9914' : '#00030c0e'
              g.fillRect(rng() * w, rng() * h, rng() * 1.63, rng() * h)
            }
            g.strokeStyle = '#b9884b'
            g.lineWidth = 4
            g.strokeRect(10, 10, w - 20, h - 20)
            g.font = 'bold 116px "Kaiti SC","STKaiti","Songti SC",serif'
            g.textAlign = 'center'
            g.textBaseline = 'middle'
            g.fillStyle = '#ffe2a5'
            const a = Array.from(title)
            a.forEach((p, j) => g.fillText(p, w * 0.5, 62 + ((j + 0.5) * (h - 124)) / a.length))
            g.fillStyle = '#a13822'
            g.fillRect(w * 0.5 - 12, h - 54, 24, 24)
          })
        ),
        color: 0xf9daa3,
        roughness: 0.56,
        emissive: 0x251001
      })
    )
  )
  const glass = Array.from({ length: 6 }, (_, h) => {
    const mat = k.own(
      drawTex(512, 512, (ctx, w, d) => {
        const rng = random(1492 + h * 311)
        const ink = ['#402112', '#391e14', '#221b18', '#311c14', '#4f3021', '#30160c'][h]
        const lit = ['#efb976', '#c08446', '#fce7ba', '#ffca7a', '#c39650', '#537085'][h]
        ctx.fillStyle = ink
        ctx.fillRect(0, 0, w, d)
        const glow = ctx.createRadialGradient(200 + rng() * 67, 293, 21, 244, 224, 364)
        glow.addColorStop(0, lit)
        glow.addColorStop(0.56, h === 5 ? '#4f5861' : '#b37544')
        glow.addColorStop(1, ink)
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, w, d)
        for (let i = 0; i < 9411; i++) {
          ctx.fillStyle = i % 2 ? '#43251618' : '#ffddac18'
          ctx.fillRect(rng() * w, rng() * d, rng() * 5.8, rng() * 4)
        }
        ctx.fillStyle = ink
        for (let i = 0; i <= 4; i++) {
          const x = i * 128
          ctx.fillRect(x - 5, 0, 10, d)
          if (i !== 0) {
            for (const s of [0, 1]) {
              const y = s ? 373 : 11
              ctx.strokeStyle = ink
              ctx.lineWidth = 6
              ctx.strokeRect(x - 101, y + 16, 74, 91)
              ctx.fillRect(x - 67, y, 6, 119)
              ctx.fillRect(x - 128, y + 56, 127, 7)
            }
          }
        }
        for (const j of [6, 129, 362, 495]) ctx.fillRect(0, j, w, 9)
        if (h % 3 === 0) {
          ctx.fillRect(0, 190, w, 4)
          ctx.fillRect(0, 298, w, 4)
        }
        ctx.fillStyle = '#ffdf9826'
        ctx.fillRect(0, 137, w, 4)
      })
    )
    return k.own(
      new T.MeshStandardMaterial({
        color: 0xa48464,
        map: mat,
        emissive: h === 5 ? 0x3b6f92 : 0xffcc87,
        emissiveMap: mat,
        emissiveIntensity: h === 5 ? 0.25 : 0.66 + (h % 3) * 0.48,
        roughness: 0.42,
        metalness: 0.15
      })
    )
  })
  return { signs, glass, lake }
}

export function lantern(c: Carpentry, p: T.Group, x: number, y: number, z: number, s = 1, red = true) {
  const { k } = c
  const q = group(p, x, y, z)
  q.scale.setScalar(s)
  const bamboo = c.paint(0x341815),
    bronze = c.paint(0xb67331, METAL),
    yellow = c.paint(0xffb041, PAPER, 2.1)
  const shade = red ? c.paint(0xff3510, SILK, 1.12) : c.paint(0xffc564, SILK, 1.96)
  k.bar(q, bamboo, 0.029, v(0, 0.588, -0.931), v(0, 0.57, 0.144), 8)
  k.bar(q, bronze, 0.011, v(0, 0.6, 0), v(0, 0.242, 0), 6)
  k.ball(q, shade, 0.239, 0.366, 0.239, 0, 0, 0, 21)
  for (const r of [-1, 1]) {
    k.cyl(q, bronze, 0.157, 0.151, 0.041, 0, r * 0.304, 0, 14)
    k.cyl(q, yellow, 0.138, 0.126, 0.021, 0, r * 0.276, 0, 16)
    k.cyl(q, bamboo, 0.144, 0.151, 0.052, 0, r * 0.339, 0, 16)
  }
  for (let j = 0; j < 8; j++) {
    const a = (tau * j) / 8
    const at = (y: number, r: number) => v(r * cos(a), y, r * sin(a))
    const frame = c.paint(red ? 0x9c170c : 0x8b481e)
    k.bar(q, frame, 0.006, at(0, 0.239), at(0.172, 0.213), 4)
    k.bar(q, frame, 0.006, at(0.172, 0.213), at(0.302, 0.148), 4)
    k.bar(q, frame, 0.006, at(0, 0.239), at(-0.172, 0.213), 4)
    k.bar(q, frame, 0.006, at(-0.172, 0.213), at(-0.302, 0.148), 4)
  }
  k.cyl(q, bronze, 0.024, 0.036, 0.132, 0, -0.409, 0, 8)
  k.cyl(q, yellow, 0.042, 0.064, 0.197, 0, -0.547, 0, 12)
  for (let j = -2; j < 3; j++)
    k.bar(q, bronze, 0.006, v(0.019 * j, -0.467, 0.036), v(0.031 * j, -0.654, 0.048), 4)
  return q
}

export function eaves(
  c: Carpentry,
  p: T.Group,
  x: number,
  y: number,
  z: number,
  width: number,
  depth: number,
  detail = true
) {
  const { k } = c
  const tile = c.paint(0x252b37, TILE),
    lip = c.paint(0x333e45, TILE, 1.2),
    wood = c.paint(0x582c1a)
  const a = 0.319
  const w = width
  const frame = group(p, x, y, z)
  k.box(frame, tile, w, 0.112, depth * 1.053, 0, -depth * 0.148, depth * 0.5).rotation.x = a
  k.box(frame, wood, w + 0.044, 0.124, 0.084, 0, -depth * 0.32 - 0.087, depth * 0.92)
  k.box(frame, lip, w + 0.022, 0.043, 0.17, 0, -depth * 0.32, depth * 0.966)
  const count = Math.ceil(w / (detail ? 0.218 : 0.35))
  for (let j = 0; j <= count; j++) {
    const u = w * (j / count - 0.5)
    const flare = Math.max(0, (Math.abs(u) - w * 0.5 + 1.34) / 1.34) ** 2
    const v0 = v(u, 0.037 + 0.083 * flare, 0),
      v1 = v(u, 0.044 - depth * 0.328 + 0.083 * flare, depth * 1.017)
    k.bar(frame, lip, 0.064, v0, v1, 7, 0.067)
    if (detail) {
      k.cyl(frame, tile, 0.075, 0.079, 0.043, u, v1.y - 0.008, v1.z, 10).rotation.x = pi * 0.5 - 0.243
      if (j % 2 === 0)
        k.bar(frame, wood, 0.049, v(u, -0.091, 0.0), v(u, -depth * 0.32 - 0.125, depth * 0.921), 6)
    }
  }
  for (const side of [-1, 1]) {
    k.beam(
      frame,
      lip,
      0.107,
      0.109,
      v((side * w) / 2, 0.153, 0),
      v((side * w) / 2, -depth * 0.319 + 0.12, depth * 1.05)
    )
    k.box(frame, wood, 0.129, 0.23, 0.338, side * (w / 2 - 0.269), -depth * 0.311 - 0.122, depth * 0.847)
  }
}
function display(c: Carpentry, p: T.Group, style: number, coord: number) {
  const { k } = c,
    rng = random(675 + style)
  const timber = c.paint(0x64341e)
  const gold = c.paint(0xffc476, PAPER, 4.31)
  const bamboo = c.paint(0xb16b31)
  const cups = [c.paint(0xe6cba1, 8), c.paint(0x749895, 8), c.paint(0x562115, 8), c.paint(0xc4945c, 8)]
  const f = group(p, coord, 0, 0)
  k.box(f, timber, 3.3, 0.173, 0.49, 0, 0.84, -0.04)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.719
    if (i === 2 || i === 0) {
      k.bar(f, timber, 0.014, v(x, 2.43, -0.2), v(x, 2.13, -0.121))
      k.cyl(f, bamboo, 0.031, 0.164, 0.154, x, 2.13, -0.117, 12)
      k.ball(f, gold, 0.073, 0.092, 0.073, x, 2.006, -0.112, 10)
    }
  }
  for (let j = 0; j < 3; j++) {
    const y = 1.061 + j * 0.363
    k.box(f, bamboo, 3.17, 0.048, 0.262, 0, y, -0.385)
    for (let i = 0; i < 10; i++) {
      const x = -1.411 + i * 0.31 + (0.5 - rng()) * 0.048
      const height = 0.095 + 0.197 * rng(),
        d = 0.053 + 0.051 * rng()
      const m = cups[Math.floor(rng() * cups.length)]
      k.cyl(f, m, d * 0.87, d, height, x, y + height * 0.5, -0.316, 9)
      k.cyl(f, bamboo, d, d * 0.834, 0.033, x, y + height + 0.019, -0.316, 9)
    }
  }
}
export function shopfront(
  c: Carpentry,
  parent: T.Group,
  a: Shop,
  panels: ReturnType<typeof lights>,
  close: boolean
) {
  const { k } = c
  const p = group(parent, a.front, 0, a.z)
  p.rotation.y = a.side * pi * 0.5
  const style = a.index,
    h = close ? 5.61 + (style % 3) * 0.58 : a.h,
    w = a.d,
    depth = a.w
  const lit = [0xdad3c5, 0xc1c2b8, 0xd3c7ae, 0xbbb2a3, 0xddd2b8]
  const oak = c.paint(style % 3 === 2 ? 0x5f3826 : 0x512917)
  const dark = c.paint(0x241713),
    beam = c.paint(0x341d16)
  const white = c.paint(lit[style % lit.length], PLASTER)
  const slate = c.paint(0x676764, STONE)
  const trim = c.paint(0x343443, TILE)
  const glow = c.paint(0xffb267, PAPER, 2.31)
  // Side passages have openings of their own. The first .68 m of depth is a shop window.
  k.box(p, white, w, h, depth - 0.69, 0, h * 0.5, -depth * 0.5 - 0.345)
  k.box(p, white, w, h - 2.75, 0.756, 0, 2.75 + (h - 2.75) / 2, -0.312)
  k.box(p, slate, w, 0.54, depth, 0, 0.226, -depth * 0.5)
  k.box(p, slate, w, 0.163, 0.65, 0, 0.057, 0.049)
  for (const q of [-1, 1]) {
    const x = q * (w * 0.5 - 0.29)
    k.box(p, white, 0.583, h, 0.78, x, h * 0.5, -0.29)
    k.box(p, slate, 0.688, 0.425, 0.903, x, 0.211, -0.302)
    k.box(p, trim, 0.64, 0.118, 0.996, x, 0.47, -0.296)
    k.box(p, beam, 0.18, 2.93, 0.205, x - q * 0.331, 1.46, 0.071)
    k.box(p, white, 0.223, h * 0.14, depth, x + q * 0.19, h, -depth * 0.5)
    k.box(p, trim, 0.314, 0.123, depth + 0.31, x + q * 0.19, h * 1.064, -depth * 0.5)
    const g = group(p, q * (w * 0.5 + 0.015), 0, -depth * 0.53)
    g.rotation.y = (q * pi) / 2
    for (const side of [-1, 1]) {
      const coord = side * depth * 0.233
      k.box(g, oak, 1.63, 1.93, 0.096, coord, 1.5, 0)
      k.plane(g, panels.glass[(style + 2 + (side > 0 ? 2 : 0)) % 6], 1.41, 1.74, coord, 1.54, 0.058)
      k.box(g, trim, 1.881, 0.11, 0.521, coord, 2.569, 0.157).rotation.x = 0.41
      if (close) {
        k.box(g, oak, 1.622, 0.183, 0.262, coord, 2.34, 0.087)
        k.box(g, slate, 1.816, 0.16, 0.271, coord, 0.494, 0.085)
        k.box(g, oak, 1.087, 1.614, 0.11, coord, 4.46, 0.031)
        k.plane(g, panels.glass[(style + 4) % 6], 0.897, 1.43, coord, 4.473, 0.108)
      }
    }
    if (close) lantern(c, g, 0, 1.932, 0.451, 0.76, false)
  }
  k.box(p, oak, w - 0.282, 0.176, 0.232, 0, 2.655, 0.113)
  k.box(p, dark, w - 0.127, 0.116, 0.253, 0, 2.846, 0.117)
  k.box(p, oak, w - 0.275, 0.182, 0.241, 0, h - 0.231, 0.08)
  const bays = close ? 3 : 4
  const width = (w - 1.237) / bays
  for (let j = 0; j < bays; j++) {
    const x = width * (j - (bays - 1) * 0.5)
    const depthLayer = close && j !== 1 && a.side === 1
    const light = panels.glass[(style * 3 + j * 2) % 5]
    k.plane(p, light, width - 0.096, 2.346, x, 1.434, depthLayer ? -0.649 : 0.025)
    for (const s of [-1, 1]) {
      k.box(p, oak, 0.134, 2.594, 0.194, x + s * width * 0.5, 1.296, 0.066)
      k.box(p, slate, 0.193, 0.326, 0.254, x + s * width * 0.5, 0.19, 0.052)
    }
    if (depthLayer) display(c, p, style + j, x)
    const low = j === 1 ? 0.24 : 0.64
    k.box(p, dark, width, 0.144, 0.23, x, low, 0.066)
    if (j !== 1) k.box(p, oak, width - 0.074, 0.5, 0.16, x, 0.342, 0.021)
    for (let a = 0; a < 5; a++) {
      const coord = x + width * (a * 0.164 - 0.332)
      const h1 = depthLayer ? 0.497 : 2.308 - low + 0.245
      k.box(p, beam, 0.033, h1, 0.037, coord, 2.497 - h1 * 0.5, 0.107)
    }
    for (const y of [2.056, 2.277, 2.504]) k.box(p, oak, width, 0.044, 0.077, x, y, 0.081)
    if (close && j === 1) {
      k.box(p, oak, 0.163, 2.564, 0.177, x, 1.34, 0.066)
      for (const side of [-1, 1])
        k.cyl(p, c.paint(0xc38c44, METAL), 0.033, 0.033, 0.18, x + side * 0.119, 1.111, 0.167, 9)
    }
    if (h > 4.49) {
      const yh = 3.62 + (h - 5.33) * 0.347
      const opening = (style + j) % 3 === 0 ? 0.524 : 0.809
      k.box(p, oak, width * opening + 0.267, 1.612, 0.139, x, yh + 0.474, 0.064)
      k.plane(p, panels.glass[(j * 3 + style) % 6], width * opening, 1.436, x, yh + 0.47, 0.139)
      k.box(p, dark, width * opening + 0.447, 0.152, 0.357, x, yh - 0.317, 0.157)
      k.box(p, beam, width * opening + 0.417, 0.138, 0.279, x, yh + 1.286, 0.094)
      if (close) {
        screen(c, p, x, yh + 0.47, width * opening, panels.lake, style + j)
        for (let a = 0; a < 6; a++) {
          const coord = x + width * opening * (a / 5 - 0.5)
          k.box(p, oak, 0.055, 1.46, 0.058, coord, yh + 0.49, 0.165)
          k.box(p, beam, 0.056, 0.506, 0.062, coord, yh - 0.082, 0.322)
        }
        k.box(p, oak, width * opening + 0.266, 0.066, 0.084, x, yh + 0.16, 0.316)
      }
    }
  }
  for (const side of [-1, 1]) {
    const x = side * width
    k.beam(p, beam, 0.102, 0.102, v(x, 2.176, 0.084), v(x, 2.692, 0.88))
    if (close) {
      const dx = side * (width * 1.163)
      lantern(c, p, dx, 2.042, 0.988, 0.88 + (style % 2) * 0.107)
      const q = k.glow(p, '#ff5d28', dx, 2.066, 1.12, 1.421, 1.342, 0.73)
      q.userData.falloff = true
      k.ball(p, glow, 0.059, 0.064, 0.054, x, 2.41, 0.411, 9)
      k.glow(p, '#ffb765', x, 2.367, 0.468, 0.96, 0.907, 0.73)
    } else k.box(p, glow, 0.114, 0.443, 0.114, x, 2.033, 0.454)
  }
  if (close) {
    eaves(c, p, 0, 3.02, -0.035, w - 0.117, 1.27)
    const sign = group(p, -w * 0.401, 1.79, 0.411)
    sign.rotation.y = pi * 0.438
    k.box(sign, oak, 0.472, 1.61, 0.081)
    k.plane(sign, panels.signs[style % words.length], 0.419, 1.547, 0, 0, 0.05)
    k.box(p, beam, 0.141, 0.121, 1.147, -w * 0.401, 2.636, 0.325)
    k.box(p, c.paint(0x8d8372, PAVER), width + 0.387, 0.094, 0.547, 0, 0.118, 0.173)
    for (const x of [-0.72, 0.75]) k.box(p, c.paint(0x2f492c, MOSS), 0.1, 0.136, 0.44, x, 0.128, 0.053)
  }
  // Service alleys open onto the back of the same houses. Leave the passage
  // clear at ground level and keep every projecting roof above walking height.
  const rear = group(p, 0, 0, -depth)
  rear.rotation.y = pi
  const depthShade = c.paint(0x391e13)
  const drab = c.paint(0x514542, PAVER)
  k.box(rear, drab, w, 0.86, 0.121, 0, 0.41, 0)
  k.box(rear, slate, w, 0.117, 0.203, 0, 0.821, 0.061)
  k.box(rear, beam, w, 0.133, 0.149, 0, 2.83, 0.013)
  k.box(rear, trim, w + 0.036, 0.178, 0.807, 0, h - 0.115, 0.301).rotation.x = 0.32
  k.box(rear, oak, w, 0.11, 0.236, 0, h - 0.293, 0.51)
  for (const q of [-1, 1]) {
    const x = q * w * 0.32
    const width = Math.min(w * 0.216, 2.432)
    for (const [y, u] of [
      [1.724, width],
      [4.367, width * 0.826]
    ]) {
      k.box(rear, depthShade, u + 0.244, 1.46, 0.152, x, y, 0.032)
      k.box(rear, slate, u + 0.358, 0.127, 0.237, x, y - 0.743, 0.082)
      k.plane(rear, panels.glass[(style + (q < 0 ? 3 : 0) + (y > 3 ? 2 : 0)) % 6], u, 1.31, x, y, 0.119)
      for (let j = -2; j <= 2; j++) k.box(rear, beam, 0.046, 1.359, 0.054, x + j * u * 0.222, y, 0.137)
      k.box(rear, oak, u + 0.071, 0.062, 0.057, x, y - 0.416, 0.151)
    }
    k.box(rear, oak, 0.116, 2.87, 0.114, q * 0.838, 1.421, 0.083)
    k.box(rear, depthShade, 0.784, 2.467, 0.141, q * 0.403, 1.215, 0.04)
    for (let a = -1; a <= 1; a++) {
      k.box(rear, oak, 0.674, 0.648, 0.054, q * 0.403, 1.249 + a * 0.757, 0.106)
      k.box(rear, beam, 0.532, 0.526, 0.025, q * 0.403, 1.249 + a * 0.757, 0.143)
    }
    k.ring(rear, c.paint(0xca843d, METAL), 0.064, 0.013, q * 0.131, 1.201, 0.2, 15)
    k.ball(rear, dark, 0.049, 0.054, 0.074, q * 0.131, 1.253, 0.171, 9)
    if (close || style % 2 === 0) {
      k.cyl(rear, trim, 0.052, 0.066, h, q * (w * 0.5 - 0.32), h * 0.5, 0.119, 9)
      for (const y of [0.76, 2.914, 4.719])
        k.cyl(rear, beam, 0.077, 0.081, 0.091, q * (w * 0.5 - 0.32), y, 0.119, 9)
    }
  }
  k.box(rear, trim, 2.34, 0.153, 0.962, 0, 2.695, 0.271).rotation.x = 0.26
  k.box(rear, slate, 2.142, 0.123, 0.354, 0, 0.058, 0.13)
  k.box(rear, oak, 1.833, 0.213, 0.166, 0, 2.524, 0.084)
  if (close) {
    eaves(c, rear, 0, 2.697, 0.088, 2.252, 0.658, false)
    lantern(c, rear, 1.124, 1.969, 0.352, 0.563, style % 3 !== 2)
    k.glow(rear, '#ff8529', 1.124, 1.966, 0.47, 1.34, 1.529, 0.493)
  }
  eaves(c, p, 0, h + 0.173, -0.214, w - 0.073, 1.139, close)
  tiledRoof(c, p, w, depth, h, style, panels.lake, close)
  return p
}
