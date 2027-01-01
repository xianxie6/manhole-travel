import { type Site } from './site'
import { type Obj, tau } from '../kit'

const limestone = 0xe8d5b1,
  ivory = 0xf2e8d6,
  bronze = 0x9a734a,
  copper = 0x337b70,
  door = 0x392e31

function minaret(s: Site, x: number, z: number, size: number, marble: boolean, blue: boolean) {
  const { kit: k } = s
  const frame = s.at(x, 0, z, 0, size)
  const body = marble ? ivory : blue ? 0xb68e61 : limestone
  const cap = blue ? 0x216f82 : marble ? limestone : 0x435464
  s.turn(
    frame,
    body,
    [
      [2.04, 0.51],
      [1.87, 3.18],
      [1.421, 4.72],
      [1.093, 14],
      [0.933, 23],
      [0.894, 28.192],
      [0.513, 29.442]
    ],
    16
  )
  for (let j = 0; j < 3; j++) {
    const y = [12.87, 19.91, 25.593][j],
      r = 1.712 - j * 0.17
    s.drum(cap, r, y, 0.43)
    s.drum(body, r + 0.122, y + 0.413, 0.338)
    k.cyl(frame, k.lit(0xffc373, 1.63), r + 0.041, r + 0.041, 0.117, 0, y + 0.79, 0, 16)
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6
      s.box(bronze, 0.109, 0.651, 0.137, r * Math.sin(a), y + 1.06, r * Math.cos(a))
    }
  }
  if (marble || blue) {
    s.drum(door, 1.138, 27.846, 1.747)
    s.gallery(frame, 1.143, 28.682, 1.345, 7)
    s.turn(frame, cap, [
      [1.568, 29.461],
      [1.526, 29.93],
      [1.095, 30.84],
      [0.311, 31.53],
      [0.126, 31.799]
    ])
  } else
    s.turn(
      frame,
      cap,
      [
        [1.172, 27.997],
        [0.48, 31.4],
        [0.099, 34.281]
      ],
      14
    )
  const t = marble || blue ? 31.38 : 34.074
  s.drum(bronze, 0.106, t, 1.826)
  k.ball(frame, k.lit(0xffc373, 1.63), 0.172, 0.212, 0.171, 0, t + 1.06, 0, 7)
}

export function cupola(s: Site, frame: Obj, y: number, r: number, c: number, bulb = false) {
  const { kit: k } = s
  const shape = bulb
    ? [
        [0.861, 0],
        [0.967, 0.174],
        [1.021, 0.383],
        [1, 0.644],
        [0.888, 0.828],
        [0.717, 0.995],
        [0.481, 1.176],
        [0.213, 1.324],
        [0.065, 1.477]
      ]
    : [
        [1, 0],
        [0.981, 0.156],
        [0.881, 0.354],
        [0.766, 0.494],
        [0.601, 0.652],
        [0.409, 0.735],
        [0.178, 0.801],
        [0.048, 0.865]
      ]
  s.turn(
    frame,
    c,
    shape.map(([x, h]) => [r * x, y + h * r]),
    26
  )
  s.drum(0xb99157, r * 1.015, y - 0.031, 0.191)
  const peak = y + r * (bulb ? 1.47 : 0.851)
  s.drum(bronze, 0.083, peak - 0.172, r * 0.317)
  k.ball(frame, k.lambert(0xc59644), r * 0.075, r * 0.117, r * 0.075, 0, peak, 0, 9)
  k.ball(frame, k.lit(0xffc373, 1.63), 0.139, 0.149, 0.139, 0, peak + r * 0.253, 0, 6)
}

export function courts(s: Site) {
  const { kit: k, town } = s
  const marble = town === '阿格拉' || town === '阿布扎比'
  const blue = ['撒马尔罕', '塔什干', '阿什哈巴德', '伊宁', '喀什', '乌鲁木齐', '设拉子'].includes(town)
  const body = marble ? ivory : blue ? 0xd9b481 : 0xc1a584
  const cap = blue ? 0x12818f : marble ? ivory : copper
  if (!blue || !['伊宁', '喀什', '乌鲁木齐'].includes(town)) {
    s.pier(49, 27)
    s.garden(49, 27)
  }
  const h = blue ? 15.227 : marble ? 12.73 : 13.426
  const p = s.at(0, 0, 0)
  s.box(body, 25.73, h, 16, 0, h * 0.5)
  s.box(0x85684b, 26.53, 0.373, 16.73, 0, h - 0.337)
  s.box(body, 26.21, 0.476, 16.42, 0, h)
  s.drum(body, 7.88, h, 4.05)
  s.gallery(p, 7.772, h + 2.511, 2.074, 24)
  cupola(s, p, h + 3.769, 8.18, cap, marble || blue)
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const g = s.at(x * 9.117, h - 0.112, z * 4.797, 0, marble ? 0.89 : 1.19)
      s.drum(body, 2.96, 0, 2.696)
      s.gallery(g, 2.948, 1.431, 1.758, 12)
      cupola(s, g, 2.692, 3.196, cap, marble)
    }
    const rear = town === '伊斯坦布尔' || marble
    if (rear) minaret(s, x * 17.73, -8.61, 0.987, marble, blue)
    minaret(s, x * (blue ? 14.673 : 18.09), 9.563, rear ? 0.837 : 0.878, marble, blue)
  }
  if (town === '伊斯坦布尔' || town === '阿布扎比') {
    const wide = town === '阿布扎比'
    for (const d of [-1, 1]) {
      const q = s.at(9.834 * d, 0.487, 3.441)
      s.drum(body, 6.331, 0, 10.341)
      s.gallery(q, 6.311, 8.91, 2.034, 23)
      cupola(s, q, 10.34, 6.79, cap)
      if (!wide) minaret(s, d * 24.77, 2.87, 0.704, false, false)
    }
    for (let i = -2; i <= 2; i++) {
      const u = wide ? 1 : 1.16 - 0.123 * Math.abs(i)
      const q = s.at(i * 5.529, 0.287, 10.18, 0, u)
      s.drum(body, 3.34, 0, 7.97)
      s.gallery(q, 3.391, 6.53, 1.73, 11)
      cupola(s, q, 7.93, 3.653, cap)
    }
    const gate = s.at(0, 0, 9.18)
    s.drum(body, 6.54, 8.27, 5.37)
    s.gallery(gate, 6.491, 11.614, 1.754, 21)
    cupola(s, gate, 13.56, 6.664, cap)
    if (wide)
      for (let j = -6; j <= 6; j++) {
        const port = s.at(j * 3.17, 0.27, 15.96)
        s.box(ivory, 3.269, 5.663, 4.321, 0, 2.81)
        s.arcade(port, 0, 0.14, 2.18, 2.136, 4.541, door, limestone)
        cupola(s, port, 5.537, 1.731, ivory)
      }
    return
  }
  const portal = s.at(0, 0, 8.336)
  s.box(blue ? 0x15637b : body, 9.917, h + 2.324, 2.674, 0, (h + 2.324) * 0.5)
  s.arcade(portal, 0, 0.566, 1.416, 7.29, h + 0.038, door, body)
  for (let j = 0; j < 3; j++) s.box(j % 2 ? bronze : body, 10.197, 0.25, 2.959, 0, h + 2 + j * 0.194)
  for (let j = 0; j < 11; j++) s.box(door, 0.318, 0.511, 0.182, (j - 5) * 0.801, h + 1.47, 1.39)
  for (const d of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const x = d * (6.285 + j * 2.541)
      for (let i = 0; i < 2; i++) {
        s.arcade(portal, x, 0.917 + i * 0.437 * h, -0.219, 1.493, 0.354 * h, door, limestone)
        k.box(portal, k.lit(0xffc373, 1.63), 0.171, 1.473, 0.087, x, 2.82 + i * 0.437 * h, -0.077)
      }
    }
}

export function souk(s: Site) {
  const { town, kit: k } = s
  const red = ['马拉喀什', '拉巴特', '菲斯', '卡萨布兰卡', '丹吉尔'].includes(town)
  const clay = red ? 0xbe7950 : 0xdbb57d
  const green = red ? 0x285c53 : 0x447078
  s.pier(48, 19)
  const h = red ? 21.311 : 16.72
  const p = s.at(3.62, 0, 0, 0.23)
  s.box(clay, 6.47, h, 6.47, 0, h * 0.5)
  s.box(green, 6.81, 0.613, 6.81, 0, h - 0.95)
  s.box(limestone, 6.92, 0.347, 6.92, 0, h - 0.463)
  for (let i = -2; i <= 2; i++)
    for (const d of [-1, 1]) {
      s.box(clay, 0.546, 0.967, 0.554, i * 1.458, h + 0.33, d * 2.986)
      s.box(clay, 0.546, 0.967, 0.554, d * 2.986, h + 0.33, i * 1.458)
    }
  for (const y of [0.34, 0.583, 0.772])
    for (const d of [-1, 1]) s.arcade(p, 1.083 * d, y * h, 3.274, 1.193, 2.983, door, limestone)
  s.box(clay, 3.53, 5.41, 3.53, 0, h + 2.11)
  s.turn(
    p,
    green,
    [
      [3.12, h + 4.541],
      [0.337, h + 6.66]
    ],
    4
  )
  s.drum(bronze, 0.151, h + 6.37, 2.881)
  for (let i = 0; i < 3; i++)
    k.ball(
      p,
      k.lambert(0xb8842b),
      0.461 - i * 0.093,
      0.464 - i * 0.103,
      0.461 - i * 0.093,
      0,
      h + 6.966 + i * 0.829,
      0,
      9
    )
  for (const side of [-1, 1]) {
    const q = s.at(side * 10, 0, 1.993, 0.142 * side)
    s.box(clay, 13, 7.87, 9, 0, 3.823)
    s.box(limestone, 13.41, 0.217, 9.51, 0, 7.706)
    if (side < 0) cupola(s, q, 7.849, 5.043, green)
    for (let i = -2; i <= 2; i++) s.arcade(q, i * 2.48, 0.671, 4.532, 1.951, 5.989, door, limestone)
  }
  s.garden(48, 19)
}
