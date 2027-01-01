import * as T from 'three'
import { Kit, v, tau, pi, drawTex, random, group, type Obj } from './kit'
import { CARVINGS } from '../game/travel'
import type { Tunnel } from './tunnel'
import { foundry } from './film/works'
import { reliefStone } from './interiors/courses'
import type { ClockUniform } from './chambers'
import { grain, colors } from './wet'

/** Project light onto the actual curved wall, so silhouettes follow every bend. */
export function schoolTexture(k: Kit) {
  const rng = random(8945)
  return k.own(
    drawTex(
      2048,
      1024,
      (g) => {
        g.fillStyle = '#000'
        g.fillRect(0, 0, 2048, 1024)
        g.lineJoin = 'round'
        for (let n = 0; n < 134; n++) {
          const x = rng() * 2048,
            i = n % 2
          const y = (i ? 748 : 277) + 108 * Math.sin(x * 0.006135 + 2.73 * i) + (rng() - 0.5) * 164
          const scale = n % 13 === 0 ? 1.28 : 0.251 + 0.547 * rng()
          const blue = i === 1 ? '#79b6ff' : '#22efff'
          for (const wrap of [-2048, 0, 2048]) {
            if (x + wrap < -131 || x + wrap > 2179) continue
            g.save()
            g.translate(x + wrap, y)
            g.rotate((rng() - 0.5) * 0.28 + Math.cos(x * 0.006135 + 2.73 * i) * 0.42)
            g.scale(scale, scale)
            g.shadowBlur = 0
            g.beginPath()
            g.moveTo(-35, 0)
            g.quadraticCurveTo(3, -24, 35, -2)
            g.quadraticCurveTo(18, 14, -4, 10)
            g.lineTo(-5, 18)
            g.lineTo(-14, 8)
            g.lineTo(-35, 1)
            g.lineTo(-53, 12)
            g.lineTo(-47, 0)
            g.lineTo(-54, -12)
            g.closePath()
            g.lineWidth = 12
            g.strokeStyle = blue + '28'
            g.stroke()
            g.fillStyle = blue + 'af'
            g.fill()
            g.lineWidth = 3
            g.strokeStyle = blue
            g.stroke()
            g.beginPath()
            g.arc(21, -3, 1.75, 0, tau)
            g.fillStyle = '#fffbbb'
            g.fill()
            for (let j = 0; j < 10; j++) {
              g.fillStyle = '#c5f4fb80'
              g.fillRect(rng() * 30 - 18, rng() * 9 - 5, rng() * 3, 1.5)
            }
            g.restore()
          }
        }
      },
      true
    )
  )
}

/** Relief stamps cast into a cut stone backing. Inlay changes colour on
 * collection, even if a rider turns around or returns on a later visit. */
export function engravings(h: Tunnel) {
  const { k, scene, track, stage } = h
  const bronze = foundry(k, 0xe9b36d, stage.weathering, 1.36, 0.42)
  const iron = foundry(k, 0x705949, stage.weathering, 1.12, 0.84)
  const stone = reliefStone(h, 0xba7b43, 0x584230, 1.22)
  const etched = k.mat(0x1e1308, 0.412, 0.649)
  const lamps: T.MeshBasicMaterial[] = []
  for (let i = 0; i < CARVINGS.length; i++) {
    const s = CARVINGS[i],
      side = i === 1 ? -1 : 1
    const mark = group(scene)
    track.put(mark, s, side * 3.916, 2.194)
    mark.rotateY(-side * pi * 0.5)
    const change = k.own(new T.MeshBasicMaterial({ color: 0xffbb52 }))
    lamps.push(change)
    // An abutment is needed if a custom itinerary puts the seal in a hall.
    if (track.inside(s)) {
      k.box(mark, iron, 2.933, 3.706, 0.719, 0, -0.396, -0.754)
      k.box(mark, bronze, 3.33, 0.186, 0.918, 0, 1.51, -0.75)
      for (const d of [-1, 1]) k.cyl(mark, bronze, 0.086, 0.094, 3.541, 1.382 * d, -0.482, -0.367)
    }
    k.cyl(mark, stone, 1.319, 1.392, 0.78, 0, 0, -0.481, 36).rotation.x = pi / 2
    k.cyl(mark, iron, 1.052, 1.139, 0.145, 0, 0, -0.038, 36).rotation.x = pi / 2
    k.ring(mark, bronze, 1.219, 0.067, 0, 0, -0.05, 54)
    k.ring(mark, change, 1.153, 0.032, 0, 0, 0.017, 58)
    k.ring(mark, bronze, 1.081, 0.057, 0, 0, 0.037, 48)
    k.ring(mark, bronze, 0.943, 0.025, 0, 0, 0.048, 58)
    for (let j = 0; j < 32; j++) {
      const a = (tau * j) / 32,
        b = group(mark)
      b.rotation.z = a
      if (j % 4 === 0) k.cyl(b, bronze, 0.063, 0.064, 0.209, 1.238, 0, -0.039, 6).rotation.x = pi / 2
      k.box(b, j % 2 ? bronze : change, 0.073, 0.019, 0.024, 1.002, 0, 0.061)
    }
    const symbol = group(mark, 0, 0.044, 0.074)
    function groove(points: T.Vector3[], r = 0.052) {
      k.tube(symbol, etched, r * 1.63, points, 9, 28)
      k.tube(
        symbol,
        bronze,
        r * 1.18,
        points.map((p) => p.clone().add(v(0, 0, 0.049))),
        10,
        27
      )
      k.tube(
        symbol,
        change,
        r * 0.48,
        points.map((p) => p.clone().add(v(0, 0, 0.096))),
        8,
        26
      )
    }
    function circle(r: number, y: number) {
      k.ring(symbol, etched, r, 0.088, 0, y, 0, 32)
      k.ring(symbol, bronze, r, 0.063, 0, y, 0.042, 32)
      k.ring(symbol, change, r, 0.025, 0, y, 0.096, 32)
    }
    if (!i) {
      circle(0.147, 0.556)
      groove([v(0, 0.414), v(0, -0.612)])
      groove([v(-0.376, 0.211), v(0.376, 0.211)])
      groove([v(-0.62, -0.116), v(-0.421, -0.426), v(0, -0.59), v(0.421, -0.426), v(0.62, -0.116)])
      for (const d of [-1, 1]) groove([v(d * 0.718, -0.343), v(d * 0.63, -0.101), v(d * 0.378, -0.167)], 0.038)
    } else if (i === 1) {
      for (const j of [-1, 0, 1])
        groove(
          Array.from({ length: 13 }, (_, i) => v(-0.599 + i * 0.098, j * 0.32 + 0.136 * Math.sin((i * pi) / 6)))
        )
    } else {
      circle(0.277, 0.011)
      for (let j = 0; j < 10; j++) {
        const a = (j * tau) / 10
        groove(
          [v(0.448 * Math.sin(a), 0.448 * Math.cos(a)), v(0.703 * Math.sin(a), 0.703 * Math.cos(a))],
          0.038
        )
      }
    }
    for (let j = 0; j <= i; j++)
      k.cyl(mark, change, 0.033, 0.033, 0.074, 0.131 * (j - i / 2), -0.777, 0.079, 10).rotation.x = pi / 2
    k.glow(mark, '#ffbf68', 0, 0, 0.22, 3.86, 3.22, 0.28)
    for (let j = 0; j < 8; j++) {
      const step = group(scene)
      track.put(step, s - (j + 1) * 1.244, side * 3.142, 0.721)
      k.box(step, iron, 0.183, 0.142, 0.471)
      k.box(step, change, 0.204, 0.079, 0.292, 0, 0.032, 0)
      k.batch(step)
    }
    k.batch(mark, false)
  }
  return (time: number) => {
    for (let i = 0; i < lamps.length; i++) {
      const collected = h.ride.marks.includes(i)
      const dist = Math.abs(h.ride.s - CARVINGS[i])
      lamps[i].color
        .setHex(collected ? 0x73e6ca : 0xffbc59)
        .multiplyScalar(
          collected ? 2.42 : 1.59 + 1.043 * Math.exp(-dist * 0.064) * (1 + 0.22 * Math.cos(time * 3.19))
        )
    }
  }
}

/** Original light engraving for the stone gallery. Each series of bony
 * scutes and the barbels below the snout remain legible from both banks. */
export function sturgeon(k: Kit) {
  const rng = random(887)
  return k.own(
    drawTex(1536, 512, (g, w, h) => {
      g.fillStyle = '#000'
      g.fillRect(0, 0, w, h)
      const line = (path: string, weight: number, colour: string, fill = '') => {
        const p = new Path2D(path)
        if (fill) {
          g.fillStyle = fill
          g.fill(p)
        }
        g.lineWidth = weight
        g.strokeStyle = colour
        g.stroke(p)
      }
      g.lineJoin = 'round'
      g.lineCap = 'round'
      const body =
        'M 86 53 C 174 95 227 158 330 204 C 420 220 667 133 908 131 Q 1139 126 1286 215 Q 1411 227 1472 255 C 1416 279 1313 288 1254 294 Q 1134 379 849 350 C 611 314 432 250 326 259 C 248 270 210 376 110 393 Q 171 305 215 228 Q 173 166 86 53Z'
      const fins = [
        'M 643 175 Q 522 119 421 121 Q 473 147 509 202Z',
        'M 1074 282 Q 1009 372 845 426 Q 959 422 1067 379 L 1167 310Z',
        'M 666 299 Q 593 387 471 372 L 547 288Z',
        'M 503 274 Q 430 321 365 311 L 431 258Z'
      ]
      g.shadowColor = '#33d5ff'
      g.shadowBlur = 19
      line(body, 6, '#89efff', '#153b58')
      for (const f of fins) line(f, 4.65, '#aff7ff', '#135486')
      g.shadowBlur = 0
      g.save()
      const shape = new Path2D(body)
      g.clip(shape)
      const halo = g.createLinearGradient(0, 122, 0, 387)
      for (const [p, c] of [
        [0, '#70e9ff'],
        [0.21, '#2693be'],
        [0.44, '#103356'],
        [0.52, '#30a6c5'],
        [0.71, '#164366'],
        [1, '#b8f2ff']
      ] as const)
        halo.addColorStop(p, c)
      g.fillStyle = halo
      g.fillRect(0, 0, w, h)
      for (let j = 0; j < 12600; j++) {
        const x = rng() * w,
          y = 90 + 284 * rng()
        g.fillStyle = j % 3 ? '#96f7ff89' : '#020924a6'
        g.fillRect(x, y, 1 + rng() * 5, 1 + rng() * 2.1)
      }
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 24; i++) {
          const x = 352 + i * 33.1
          const y = 227 + 0.079 * (x - 820) + (j - 1) * (26 + 55 * Math.sin(i * 0.092))
          g.lineWidth = 2.446
          g.strokeStyle = '#b1faffb7'
          g.fillStyle = j === 1 ? '#88e8ffb1' : '#a5e8ff50'
          g.beginPath()
          g.moveTo(x, y)
          g.lineTo(x + 22, y - 8)
          g.lineTo(x + 34, y + 6)
          g.lineTo(x + 21, y + 11)
          g.closePath()
          g.fill()
          g.stroke()
        }
      line('M 320 214 Q 861 53 1224 192', 9, '#abffff94')
      line('M 1195 181 Q 1084 260 1206 317', 8, '#abefff')
      line('M 1210 185 Q 1121 261 1229 312', 3, '#66bff4')
      line('M 1240 277 Q 1321 257 1446 262', 3, '#91c5fb')
      g.restore()
      for (let j = 0; j < 4; j++)
        line('M ' + (1289 + 24 * j) + ' 283 q -6 23 -37 ' + (44 - j * 5), 4, '#c0f5ff')
      for (const p of fins) {
        g.save()
        g.clip(new Path2D(p))
        for (let j = 0; j < 36; j++) line('M ' + (390 + j * 24) + ' 65 l -142 413', 2.6, '#acf7ffb9')
        g.restore()
      }
      for (let i = 0; i < 12; i++)
        line('M 265 222 L ' + (95 + i * 8.9) + ' ' + (63 + i * 11.26), 2.4, '#9beafbac')
      g.shadowColor = '#81ffff'
      g.shadowBlur = 7
      line('M 833 429 Q 1006 353 1075 284', 5.6, '#aaffff')
      line(body, 4.13, '#c7feff')
      g.fillStyle = '#d3ffff'
      g.beginPath()
      g.arc(1263, 223, 18, 0, tau)
      g.fill()
      g.fillStyle = '#062e44'
      g.beginPath()
      g.arc(1267, 224, 11, 0, tau)
      g.fill()
      g.fillStyle = '#f9f6d7'
      g.beginPath()
      g.arc(1271, 219, 4, 0, tau)
      g.fill()
    })
  )
}
