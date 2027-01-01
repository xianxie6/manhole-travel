import type { City } from '../../game/network'
import { cityStamp } from './seals'
import * as T from 'three'
import { Kit, drawTex, tau } from '../kit'

// Red stores relief, green stores the brass inlay. Both the incoming camera
// and the walkable Bund use this same die at different sampling densities.
export function foundry(k: Kit, size = 1536, plate = '滨 江 井', station?: City, well: 'A' | 'B' = 'A') {
  const tex = drawTex(size, size, (g, w, h) => {
    g.translate(w / 2, h / 2)
    g.scale(w / 1024, h / 1024)
    g.fillStyle = '#270000'
    g.fillRect(-512, -512, 1024, 1024)
    g.fillStyle = g.strokeStyle = '#bf1000'
    const arc = (r: number, l: number, start = 0, end = tau) => {
      g.lineWidth = l
      g.beginPath()
      g.arc(0, 0, r, start, end)
      g.stroke()
    }
    const line = (l: number, ...points: number[]) => {
      g.lineWidth = l
      g.beginPath()
      g.moveTo(points[0], points[1])
      for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1])
      g.stroke()
    }
    const disc = (x: number, y: number, r: number) => {
      g.beginPath()
      g.arc(x, y, r, 0, tau)
      g.fill()
    }
    arc(489, 17)
    arc(469, 6)
    arc(337, 14)
    arc(317, 3)
    for (let j = 0; j < 12; j++) {
      g.save()
      g.rotate(((j + 0.5) * tau) / 12)
      for (let i = 0; i < 3; i++) arc(369 + i * 35, 15, 0.02, tau / 12 - 0.02)
      line(13, 335, 0, 468, 0)
      g.restore()
    }
    g.fillStyle = '#4d0000'
    disc(0, 0, 311)
    if (station) return cityStamp(g, station, well)
    g.fillStyle = '#c73300'
    g.strokeStyle = '#d23200'
    let a = -301
    const stock = [
      51, 65, 61, 100, 76, 67, 112, 78, 53, 47, 58, 89, 51, 65, 83, 58, 47, 97, 75, 56, 81, 54, 86, 65, 53
    ]
    for (let i = 0; i < stock.length; i++) {
      const y = 4 - stock[i]
      g.fillRect(a, y, 19, -y)
      g.fillStyle = '#510400'
      for (let row = y + 6; row < -3; row += 12) g.fillRect(a + 4, row, 11, 4)
      a += 24
      g.fillStyle = '#c73300'
    }
    // Customs House, Oriental Pearl, Jin Mao, SWFC and Shanghai Tower.
    g.fillRect(-247, -111, 39, 102)
    g.fillRect(-239, -149, 24, 41)
    line(5, -227, -172, -227, -136)
    g.fillStyle = '#340000'
    disc(-227, -131, 6)
    g.fillStyle = '#e54200'
    line(5, -123, -294, -123, -73)
    line(7, -153, 0, -129, -80, -129, -146)
    line(7, -93, 0, -117, -80, -117, -146)
    disc(-123, -78, 28)
    disc(-123, -187, 19)
    disc(-123, -246, 8)
    line(10, -123, -74, -123, -2)
    for (let i = 0; i < 8; i++) g.fillRect(-47 + i * 2.5, -19 * i - 32, 54 - 5 * i, 23)
    line(5, -20, -196, -20, -129)
    line(10, 43, 0, 27, -195, 89, -195, 77, 0)
    line(35, 59, -142, 59, 0)
    line(10, 33, -193, 61, -128, 84, -193)
    line(11, 124, -2, 128, -112, 151, -247, 193, -247, 177, -117, 179, 0)
    for (let i = 0; i < 11; i++)
      line(6, 129 + Math.max(0, i - 5) * 3.6, -i * 22, 177 + Math.max(0, i - 5) * 3, -i * 22 - 3)
    line(12, -308, 1, 308, 1)
    for (let j = 0; j < 3; j++) {
      g.beginPath()
      g.moveTo(-299, 24 + j * 20)
      for (let i = -300; i < 300; i += 60) g.quadraticCurveTo(i + 30, 7 + j * 20, i + 60, 24 + j * 20)
      g.lineWidth = 5
      g.stroke()
    }
    g.fillStyle = '#f9e900'
    g.strokeStyle = '#e88300'
    line(6, -209, 94, 209, 94, 229, 129, 183, 199, -183, 199, -229, 129, -209, 94)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold 79px "Songti SC","STSong","Noto Serif CJK SC",serif'
    g.fillText(plate, 0, 147, 357)
    for (const m of [-1, 1]) {
      line(10, m * 18, 214, m * 18, 284)
      line(10, -37, 248 + m * 16, 37, 248 + m * 16)
    }
  })
  tex.colorSpace = T.NoColorSpace
  return k.own(tex)
}

export function streetCasting(k: Kit, letter: 'A' | 'B', wear: T.Texture, station: City) {
  const bund = station.name === '上海'
  const pattern = foundry(
    k,
    bund ? 768 : 512,
    letter === 'A' ? '滨 江 井' : '弄 堂 井',
    bund ? undefined : station,
    letter
  )
  const face = k.own(
    new T.MeshStandardMaterial({
      map: pattern,
      bumpMap: pattern,
      bumpScale: 0.0027,
      roughness: bund ? 0.583 : 0.668,
      metalness: bund ? 0.472 : 0.411
    })
  )
  face.onBeforeCompile = (shader) => {
    shader.uniforms.millScale = { value: wear }
    shader.fragmentShader =
      'uniform sampler2D millScale;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      vec2 cut=texture2D(map,vMapUv).rg;
      float rough=texture2D(millScale,vMapUv*2.41).r;
      vec3 base=mix(vec3(.019,.023,.03),vec3(.073,.065,.052),rough);
      float ridge=smoothstep(.391,.751,cut.r);
      diffuseColor.rgb=base*(.43+cut.r)+vec3(.23,.146,.074)*ridge+cut.g*vec3(.35,.25,.09);
    `
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
      totalEmissiveRadiance+=vec3(.048,.027,.01)*ridge;
    `
        )
  }
  return face
}
