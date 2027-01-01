import * as T from 'three'
import { Kit, group, mesh, triangles, drawTex, random, v, type Obj } from '../kit'

type Fold = T.Vector3

/** Four long folded sides, dry ink above the water and a compressed double fold
 * in the middle. The cat can place both forepaws on the flattened centre. */
export function paper(k: Kit, parent: Obj, passenger: boolean) {
  const g = group(parent),
    rng = random(3354)
  const map = k.own(
    drawTex(1024, 384, (p, w, h) => {
      p.fillStyle = '#fff1c5'
      p.fillRect(0, 0, w, h)
      const stain = p.createLinearGradient(0, 0, 0, h)
      stain.addColorStop(0, '#d4d1ad00')
      stain.addColorStop(0.67, '#ccac7f12')
      stain.addColorStop(1, '#785b36c1')
      p.fillStyle = stain
      p.fillRect(0, 0, w, h)
      for (let i = 0; i < 18; i++) {
        const x = i * 59 - 42,
          y = 301 + 9 * (i % 2)
        p.strokeStyle = '#2754598b'
        p.lineWidth = 2.6
        for (let j = 0; j < 6; j++) {
          p.beginPath()
          p.arc(x, y, 6 + j * 6.3, Math.PI, Math.PI * 2)
          p.stroke()
        }
      }
      for (const u of [0.5]) {
        const x = w * u
        p.save()
        p.translate(x, 239)
        p.rotate(u - 0.54)
        p.strokeStyle = '#bb4525'
        p.fillStyle = '#ba3217'
        p.lineWidth = 4.6
        p.beginPath()
        p.arc(0, 0, 26, 0, Math.PI * 2)
        p.stroke()
        p.textAlign = 'center'
        p.font = 'bold 35px "Songti SC",serif'
        p.fillText('苏', 0, 12)
        p.restore()
      }
      for (let i = 0; i < 36000; i++) {
        p.fillStyle = rng() > 0.78 ? '#8b78523b' : '#e4c7902c'
        p.fillRect(rng() * w, rng() * h, 1.7 + rng() * 4, 0.7 + rng() * 1.4)
      }
    })
  )
  const sheet = k.own(
    new T.MeshStandardMaterial({
      map,
      bumpMap: map,
      bumpScale: 0.0019,
      roughness: 0.826,
      side: T.DoubleSide,
      vertexColors: true,
      emissive: 0xb97836,
      emissiveIntensity: 0.129
    })
  )
  const inside = k.mat(0xe3cd99, 0.791, 0.007) as T.MeshStandardMaterial
  inside.side = T.DoubleSide
  const red = k.mat(0x98330b, 0.449, 0.062)
  const face: number[] = [],
    uv: number[] = [],
    tones: number[] = []
  const fold = (a: Fold, b: Fold, c: Fold, tint: number, side: number) => {
    for (const p of [a, b, c]) {
      face.push(p.x, p.y, p.z)
      uv.push(0.5 - 0.371 * p.z * side, 0.215 + p.y * 1.034)
      const f = tint * (0.607 + 0.483 * Math.min(1, p.y * 3.47))
      tones.push(f, f, f)
    }
  }
  const floor = 0.199
  for (const s of [-1, 1]) {
    const dip = v(0.502 * s, 0.244, 0),
      low = v(0.317 * s, -0.081, 0),
      mid = v(0.323 * s, floor, 0)
    for (const d of [-1, 1]) {
      const tip = v(0.016 * s, 0.639, 1.304 * d),
        foot = v(0.142 * s, -0.062, 0.776 * d)
      const chine = v(0.381 * s, 0.328, 0.592 * d)
      const toe = v(0.224 * s, floor, 0.624 * d)
      fold(dip, chine, low, 1, s)
      fold(low, chine, foot, 0.83, s)
      fold(foot, chine, tip, 1.067, s)
      fold(dip, mid, chine, 0.729, s)
      fold(chine, mid, toe, 0.673, s)
      fold(chine, toe, tip, 0.721, s)
      fold(toe, tip, v(0, floor, 0.643 * d), 0.869, s)
      fold(foot, v(0, -0.068, 0.776 * d), tip, 0.74, s)
      for (const [a, b] of [
        [dip, chine],
        [chine, tip]
      ]) {
        k.bar(g, red, 0.0086, a, b, 7)
        k.bar(g, inside, 0.0041, a.clone().add(v(0, 0.005, 0)), b.clone().add(v(0, 0.005, 0)), 6)
      }
      fold(mid, toe, v(0, floor, 0.643 * d), 0.783, s)
      fold(mid, v(0, floor, 0.643 * d), v(0, passenger ? floor : 0.615, 0), 0.916, s)
      fold(v(0, 0.641, d * 1.304), tip, v(0, floor, 0.643 * d), 0.78, s)
      fold(v(0, -0.068, 0.776 * d), tip, v(0, 0.641, d * 1.304), 0.817, s)
    }
  }
  const geo = k.own(triangles(face, uv))
  geo.setAttribute('color', new T.Float32BufferAttribute(tones, 3))
  const skin = mesh(g, geo, sheet)
  skin.castShadow = skin.receiveShadow = true
  if (!passenger) g.scale.setScalar(0.48)
  return g
}
