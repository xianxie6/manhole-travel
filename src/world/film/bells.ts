import * as T from 'three'
import { Kit, group, v, pi, tau, mesh, drawTex, random } from '../kit'
import { weather } from './rain'
import { nextBell, bells } from '../../game/letter'
import type { Walker } from '../../game/street'
import { ease } from './sculpt'
const { sin, cos } = Math

/** Three tuned bronze castings. The inscription, swinging tongue, silk tag and
 * engraved band stay attached to the physical pivot when the player rings one. */
export function lakesideBells(k: Kit, scene: T.Scene, walker: Walker, count: number) {
  const hardwood = k.mat(0x512719, 0.48, 0.06),
    vermilion = k.mat(0x872413, 0.442, 0.15)
  const lacquer = k.mat(0x125051, 0.4, 0.14),
    iron = k.mat(0x23292c, 0.359, 0.41)
  const bronze = k.mat(0xad6c23, 0.39, 0.628)
  const rim = k.mat(0xffc25d, 0.267, 0.76)
  const bronzeBody = k.own(
    new T.MeshStandardMaterial({ color: 0xd39136, roughness: 0.327, metalness: 0.635, side: T.DoubleSide })
  )
  weather(bronzeBody, 122, 0.42)
  const profile = [
    [0, -0.15],
    [0.107, -0.17],
    [0.163, -0.215],
    [0.188, -0.271],
    [0.19, -0.307],
    [0.205, -0.348],
    [0.211, -0.426],
    [0.213, -0.531],
    [0.221, -0.563],
    [0.246, -0.629],
    [0.282, -0.686],
    [0.319, -0.722],
    [0.343, -0.738],
    [0.352, -0.764],
    [0.341, -0.793],
    [0.301, -0.782],
    [0.263, -0.745],
    [0.212, -0.658],
    [0.164, -0.52],
    [0.142, -0.35],
    [0, -0.229]
  ].map(([x, y]) => new T.Vector2(x, y))
  const bodyGeo = k.own(new T.LatheGeometry(profile, 56))
  const bellParts = walker.layout.sites.map((site, i) => {
    const arch = group(scene, -0.427, 0, site.z)
    arch.rotation.y = -1.41
    const plinth = k.mat(0x8e8574, 0.661, 0.25)
    for (const side of [-1, 1]) {
      const x = side * 0.78
      k.cyl(arch, hardwood, 0.087, 0.097, 2.651, x, 1.312, 0, 12)
      k.cyl(arch, plinth, 0.143, 0.178, 0.265, x, 0.122, 0, 8)
      for (const y of [0.221, 0.292, 2.091, 2.192, 2.486]) k.cyl(arch, bronze, 0.12, 0.121, 0.041, x, y, 0, 10)
      k.box(arch, lacquer, 0.318, 0.081, 0.272, x, 2.263, 0)
      k.box(arch, vermilion, 0.455, 0.073, 0.31, x, 2.331, 0)
      k.box(arch, rim, 0.407, 0.018, 0.326, x, 2.312, 0)
      k.bar(arch, hardwood, 0.037, v(x, 2, 0), v(x - side * 0.315, 2.41, 0), 8)
      k.box(arch, iron, 2.198, 0.067, 0.463, 0, 2.626, side * 0.154).rotation.x = side * 0.34
      k.bar(arch, iron, 0.055, v(-1.104, 2.541, side * 0.367), v(1.104, 2.541, side * 0.367))
      for (let n = -6; n <= 6; n++) {
        const x0 = n * 0.157
        k.bar(arch, iron, 0.033, v(x0, 2.729, 0), v(x0, 2.574, side * 0.396), 7)
        k.ball(arch, bronze, 0.035, 0.038, 0.028, x0, 2.574, side * 0.398, 7)
      }
      k.tube(arch, iron, 0.055, [
        v(side * 0.706, 2.685, 0),
        v(side * 1.048, 2.771, 0),
        v(side * 1.17, 2.938, 0)
      ])
      k.ball(arch, rim, 0.057, 0.079, 0.057, side * 1.172, 2.949, 0, 9)
    }
    k.box(arch, hardwood, 2.163, 0.169, 0.263, 0, 2.452, 0)
    k.box(arch, lacquer, 1.499, 0.158, 0.311, 0, 2.457, 0)
    for (const h of [2.402, 2.519]) k.box(arch, bronze, 1.577, 0.022, 0.331, 0, h, 0)
    k.cyl(arch, bronze, 0.038, 0.061, 0.206, 0, 2.342, 0, 8)
    k.batch(arch, false)
    const bell = group(arch, 0, 2.324, 0)
    k.ring(bell, bronze, 0.083, 0.025, 0, -0.117, 0, 24)
    mesh(bell, bodyGeo, bronzeBody)
    for (const [r, y, t] of [
      [0.137, -0.19, 0.013],
      [0.191, -0.302, 0.011],
      [0.201, -0.345, 0.009],
      [0.213, -0.529, 0.012],
      [0.227, -0.582, 0.011],
      [0.259, -0.655, 0.008],
      [0.319, -0.722, 0.009],
      [0.348, -0.761, 0.012]
    ])
      k.ring(bell, rim, r, t, 0, y, 0, 32).rotation.x = pi / 2
    for (let n = 0; n < 24; n++) {
      const a = (tau * n) / 24
      k.ball(bell, rim, 0.009, 0.009, 0.009, 0.233 * sin(a), -0.604, 0.233 * cos(a), 6)
      k.ball(bell, rim, 0.008, 0.008, 0.008, 0.197 * sin(a), -0.322, 0.197 * cos(a), 6)
      if (n % 3 === 0)
        k.ring(bell, bronze, 0.066, 0.006, 0.217 * sin(a), -0.435, 0.217 * cos(a), 12).rotation.y = a
    }
    k.batch(bell, false)
    const core = group(bell, 0, -0.295, 0)
    k.cyl(core, iron, 0.013, 0.014, 0.577, 0, -0.277, 0, 8)
    k.ball(core, bronze, 0.079, 0.131, 0.079, 0, -0.539, 0, 14)
    k.cyl(core, vermilion, 0.041, 0.023, 0.232, 0, -0.737, 0, 8)
    k.ring(core, rim, 0.034, 0.006, 0, -0.807, 0, 16).rotation.x = pi / 2
    k.batch(core, false)
    const glyph = k.own(
      drawTex(128, 330, (ctx, w, h) => {
        ctx.fillStyle = ['#146d71', '#1f5368', '#aa371f'][i]
        ctx.fillRect(0, 0, w, h)
        ctx.strokeStyle = '#e9be62'
        ctx.lineWidth = 4
        ctx.strokeRect(8, 8, w - 16, h - 16)
        ctx.fillStyle = '#fff5c7'
        ctx.font = 'bold 91px "Kaiti SC","Songti SC",serif'
        ctx.textAlign = 'center'
        ctx.fillText(['风', '水', '暮'][i], 64, 128)
        ctx.fillText('铃', 64, 244)
        ctx.fillRect(57, 273, 14, 14)
      })
    )
    const label = k.own(
      new T.MeshStandardMaterial({
        side: T.DoubleSide,
        map: glyph,
        roughness: 0.628,
        emissiveMap: glyph,
        emissive: 0x75604c
      })
    )
    k.box(core, label, 0.182, 0.474, 0.018, 0, -1.076, 0)
    const tone = k.own(new T.MeshBasicMaterial({ color: 0xffb53a }))
    const stripe = k.ring(bell, tone, 0.213, 0.009, 0, -0.51, 0, 44)
    stripe.rotation.x = pi / 2
    const glow = k.glow(bell, '#ffba41', 0, -0.714, 0.122, 1.5, 1.5, 0.56)
    const flare = k.glow(bell, '#fff4a8', 0.05, -0.817, 0.073, 0.75, 0.69, 0.91)
    const cast = k.own(
      new T.MeshBasicMaterial({
        transparent: true,
        color: 0xffcb66,
        opacity: 0.7,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    )
    const rimPulse = k.ring(arch, cast, 1, 0.009, 0, 1.437, 0, 64)
    rimPulse.rotation.x = pi / 2
    const rng = random(658 + i),
      xyz: number[] = []
    for (let j = 0; j < 122; j++) {
      const a = tau * rng(),
        d = 0.143 + rng() * 1.431
      xyz.push(d * sin(a), rng() * 1.726, d * cos(a))
    }
    const g = k.own(new T.BufferGeometry())
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    const sparks = k.own(
      new T.PointsMaterial({
        color: 0xffcd36,
        map: k.softMap(),
        size: 0.164,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending
      })
    )
    const points = new T.Points(g, sparks)
    arch.add(points)
    return (time: number, w: Walker) => {
      arch.visible = Math.hypot(w.pos.x - site.x, w.pos.z - site.z) < 37
      if (!arch.visible) return
      const next = w.letter.chapter === 'reply' && nextBell(w.letter) === bells[i]
      const active = !!(w.letter.bells & (1 << i))
      const hit =
        w.ringing === i ||
        (!w.shot && count === 3 && !['reply', 'reading', 'landed'].includes(w.letter.chapter))
      const delay = hit && w.ringing !== i ? 0.29 * (i + 1) : 0
      const age =
        w.shot === 'send' && w.shotTime > 0.6 + i * 0.78
          ? w.shotTime - 0.6 - i * 0.78
          : hit
            ? 2 - w.flash - delay
            : 8
      const pulse = age < 0 || age >= 1.9 ? 0 : 1 - ease(0.13, 1.938, age)
      const residual = 0.033 * sin(time * 1.354 + i)
      bell.rotation.x = residual + pulse * 0.53 * sin(age * 10)
      bell.rotation.z = residual * 0.7 + pulse * 0.22 * sin(age * 12)
      core.rotation.x = 0.06 * sin(time + i) - pulse * 0.44 * sin(age * 11)
      core.rotation.z = 0.078 * cos(time * 2.04 + i) - pulse * 0.29 * sin(age * 9)
      glow.visible = active || next || pulse > 0.001
      flare.visible = active || pulse > 0.04
      stripe.visible = glow.visible
      const power = 0.467 + 1.488 * pulse + (next ? 0.63 + 0.45 * sin(time * 4) : active ? 0.85 : 0)
      glow.scale.setScalar(power * 1.39)
      flare.scale.setScalar(0.6 * power)
      tone.color.set(next ? 0xffb83d : 0xffcb55).multiplyScalar(1.3 + power * 1.4)
      rimPulse.visible = points.visible = pulse > 0.01
      rimPulse.scale.setScalar(0.22 + age * 1.723)
      rimPulse.position.y = 1.52 + age * 0.254
      cast.opacity = 0.39 * pulse * pulse
      sparks.opacity = 1.19 * pulse
      points.scale.setScalar(0.144 + age * 0.69)
      points.position.y = 1.532 + age * 0.29
      points.rotation.y = time * 0.47
    }
  })
  return (time: number, w: Walker) => bellParts.forEach((play) => play(time, w))
}
