import { pi, tau, v } from '../kit'
import type { Site } from './site'
import { cupola } from './domes'

const stucco = 0xe1c29b,
  green = 0x396658,
  brick = 0x984b3b,
  shade = 0x3e3532

export function plaza(s: Site) {
  const { kit: k, town } = s
  const andes = ['利马', '库斯科', '阿雷基帕', '基多', '苏克雷', '拉巴斯'].includes(town)
  const chalk = andes ? 0xd6b274 : 0xe7d7bb
  const red = andes ? 0x8d6e53 : brick
  const lamp = k.lit(0xffc373, 1.63)
  s.pier(47, 24)
  s.garden(47, 24)
  const g = s.at(0, 0, 0, 0.034)
  s.box(chalk, 28.1, 12.83, 15.7, 0, 6.71)
  s.box(stucco, 28.91, 0.554, 16.52, 0, 13.222)
  for (const d of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const x = d * (3.91 + j * 2.672)
      s.arcade(g, x, 0.605, 7.94, 1.882, 6.43, shade, stucco)
      s.arcade(g, x, 8.32, 7.94, 1.054, 2.661, shade, stucco)
    }
    s.box(red, 8.51, 0.551, 17, d * 3.756, 7.567)
    s.box(stucco, 9.205, 0.827, 16, d * 3.6, 15.196, 0, -d * 0.478)
  }
  s.arcade(g, 0, 0.61, 8.06, 4.14, 8.764, shade, red)
  k.cyl(g, lamp, 1.057, 1.057, 0.188, 0, 11.43, 7.979, 16).rotation.x = pi * 0.5
  const dome = s.at(0, 10, -3.575)
  s.drum(stucco, 7.194, 0.54, 6.44)
  s.gallery(dome, 7.089, 4.71, 2.891, 16)
  cupola(s, dome, 6.894, 7.461, green)
  for (const side of [-1, 1]) {
    const bell = s.at(side * 11.544, 0, 4.813, 0, andes ? 1 : 0.937)
    s.box(chalk, 6.348, 17.33, 6.347, 0, 8.59)
    for (let j = 0; j < 3; j++) {
      const y = 15.465 + j * 4.358,
        r = 3.325 - j * 0.538
      s.box(chalk, r * 1.827, 4.766, r * 1.827, 0, y + 2.101)
      s.box(red, r * 2, 0.533, r * 2, 0, y + 0.363)
      s.arcade(bell, 0, y + 0.828, r * 0.934, r * 0.917, 3.374, shade, stucco)
      for (const sign of [-1, 1]) {
        s.box(stucco, 0.415, 4.74, 0.374, r * 0.87 * sign, y + 2.56, r * 0.899)
        k.box(bell, lamp, 0.116, 2.621, 0.101, r * 0.662 * sign, y + 2.114, r * 0.937)
      }
    }
    if (andes) cupola(s, bell, 28.559, 2.492, red)
    else
      s.turn(
        bell,
        green,
        [
          [3.611, 28.613],
          [1.115, 31.111],
          [0.153, 33.119]
        ],
        4
      )
    const y = andes ? 30.58 : 32.961
    s.drum(0xb88749, 0.106, y, 1.962)
    s.spar(0xb88749, 0.117, -0.546, y + 1.239, 0.546, y + 1.239)
  }
}

export function capitol(s: Site) {
  const { town } = s
  const roof = town === '华盛顿' ? 0xb6b0ab : green
  s.pier(51, 21)
  const p = s.at(0, 0, 0)
  s.box(stucco, 40, 10.49, 15, 0, 5.128)
  for (let i = -4; i <= 4; i++) {
    const y = i * 4.176
    s.arcade(p, y, 3.489, 7.56, 1.788, 4.234, shade, stucco)
  }
  s.box(0xe7d9bd, 41, 0.993, 16, 0, 10.673)
  for (let j = 0; j < 4; j++) {
    const h = 11 + j * 3.24,
      w = 8.17 - j * 0.656
    s.drum(stucco, w, h, 3.26)
    s.drum(0xe4d7bb, w + 0.443, h + 0.161, 0.44)
    s.gallery(p, w - 0.044, h + 1.771, 2.359, 21)
    if (j < 2)
      for (let b = 0; b < 21; b++) {
        const a = ((b + 0.5) * tau) / 21
        s.drum(0xf4dfb9, 0.141, h + 0.36, 3.035, (w + 0.16) * Math.sin(a), (w + 0.16) * Math.cos(a))
      }
  }
  cupola(s, p, 23.775, 6.549, roof)
  s.drum(stucco, 1.397, 29.134, 2.613)
  cupola(s, p, 31.718, 1.52, roof)
}

export function archway(s: Site) {
  const { kit: k } = s
  s.pier(41, 18)
  const g = s.at(0, 0, 0)
  const path = (a: number) => v(16.17 * Math.sin(a), 33.32 * Math.cos(a), 0)
  for (let i = -22; i < 22; i++) {
    const a = (i * pi) / 44,
      b = ((i + 1) * pi) / 44
    k.bar(
      g,
      k.mat(0xadbac2, 0.242, 0.589),
      1.756 - 1.032 * Math.cos(a),
      path(a),
      path(b),
      3,
      1.756 - 1.032 * Math.cos(b)
    )
  }
}
