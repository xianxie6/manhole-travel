import * as T from 'three'
import { drawTex, group, random, Kit, pi, tau } from '../kit'

// Physical stationery with a linen face, folded seams and a raised wax paw.
// Local +Z faces the spectator. The same object design is used on both rigs.
export function envelope(k: Kit, parent: T.Object3D, plain = false) {
  const object = group(parent)
  const paper = k.own(
    drawTex(600, 360, (g, w, h) => {
      const grad = g.createRadialGradient(361, 123, 11, 277, 170, 381)
      grad.addColorStop(0, '#fff2d3')
      grad.addColorStop(0.65, '#f8e2b8')
      grad.addColorStop(1, '#dbab70')
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
      const rand = random(391)
      g.lineWidth = 1
      for (let j = 0; j < 16570; j++) {
        g.fillStyle = rand() < 0.5 ? '#965c2421' : '#fff9ce66'
        g.fillRect(rand() * w, rand() * h, 0.9 + rand() * 3, 1 + rand())
      }
      for (const x of [0, w]) {
        g.lineWidth = 3
        g.strokeStyle = '#9361389c'
        g.beginPath()
        g.moveTo(x, h)
        g.lineTo(w / 2, h * 0.39)
        g.stroke()
      }
      g.save()
      g.shadowColor = '#571c098f'
      g.shadowBlur = 17
      g.shadowOffsetY = 8
      g.fillStyle = grad
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(276, 205)
      g.quadraticCurveTo(297, 224, 324, 205)
      g.lineTo(w, 0)
      g.fill()
      g.restore()
      if (plain) return
      for (let j = 0; j < 2; j++) {
        g.save()
        if (j) {
          g.translate(w, h)
          g.rotate(pi)
        }
        for (let x = -30, i = 0; x < w + 21; x += 48, i++) {
          g.fillStyle = i % 2 ? '#22636e' : '#c33f24'
          g.beginPath()
          g.moveTo(x, 0)
          g.lineTo(x + 32, 0)
          g.lineTo(x + 20, 14)
          g.lineTo(x - 12, 14)
          g.fill()
        }
        g.strokeStyle = '#85562a'
        g.strokeRect(5, 4, w - 10, h - 8)
        g.restore()
      }
      g.textAlign = 'center'
      g.fillStyle = '#70401f'
      g.font = 'bold 52px "Kaiti SC","Songti SC",serif'
      g.fillText('小 白 收', 300, 103)
      g.save()
      g.translate(519, 249)
      g.rotate(-0.2)
      g.strokeStyle = '#af4434'
      g.fillStyle = '#af4434'
      g.lineWidth = 4
      for (const r of [46, 39]) {
        g.beginPath()
        g.arc(0, 0, r, 0, tau)
        g.stroke()
      }
      g.font = 'bold 26px "Songti SC",serif'
      g.fillText('苏州', 0, 8)
      g.restore()
    })
  )
  const face = k.own(
    new T.MeshStandardMaterial({
      map: paper,
      roughness: 0.78,
      emissiveMap: paper,
      emissive: 0xffeac0,
      emissiveIntensity: 0.12
    })
  )
  const edge = k.mat(0xbc905e, 0.69)
  k.box(object, edge, 0.36, 0.216, 0.009, 0, 0, 0, 0.004)
  k.plane(object, face, 0.358, 0.214, 0, 0, 0.0046)
  k.plane(object, face, 0.358, 0.214, 0, 0, -0.0046).rotation.y = pi
  const seal = group(object, 0, -0.014, 0.005)
  const wax = plain ? k.mat(0xa42f1e, 0.43, 0.04) : k.mat(0xb61c0b, 0.28, 0.14)
  const red = plain ? k.mat(0xbe4627, 0.46, 0.066) : k.mat(0xe04016, 0.33, 0.11)
  const foil = plain ? k.mat(0xdc6536, 0.441, 0.07) : k.mat(0xffba56, 0.32, 0.46)
  if (plain) seal.scale.setScalar(1.26)
  k.cyl(seal, wax, 0.034, 0.037, 0.008, 0, 0, 0.004, 32).rotation.x = pi / 2
  const rng = random(137)
  for (let i = 0; i < 15; i++) {
    const a = (i * tau) / 15
    k.ball(seal, wax, 0.007 + rng() * 0.005, 0.009, 0.0055, 0.03 * Math.cos(a), 0.03 * Math.sin(a), 0.005, 8)
  }
  k.ring(seal, red, 0.028, 0.0035, 0, 0, 0.008, 28)
  k.ball(seal, foil, 0.012, 0.009, 0.003, 0, -0.006, 0.01, 16)
  for (let n = 0; n < 4; n++) {
    const a = n * 0.777 - 1.15
    k.ball(
      seal,
      foil,
      0.0041,
      0.0057,
      0.0023,
      Math.sin(a) * 0.018,
      Math.cos(a) * 0.018 - 0.002,
      0.01,
      12
    ).rotation.z = -a * 0.68
  }
  k.batch(seal, false)
  object.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  return object
}
