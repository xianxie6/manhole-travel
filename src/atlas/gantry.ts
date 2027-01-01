import * as T from 'three'
import { byName, start, type City } from '../game/network'
import { RAD } from './geo'
import { rim, type Foundry } from './steel'

export const trunks = ['上海', '纽约', '洛杉矶', '巴黎', '迪拜', '悉尼', '里约热内卢', '莫斯科'].map(
  (s) => byName[s]
)
export const mainBore = (city: City) => [start, byName['纽约'], byName['巴黎']].includes(city)
export const boreY = (city: City) => (mainBore(city) ? -16 : 6)
export const boreR = (city: City) => (mainBore(city) ? 123 : 86)
const base = start.lng * RAD

export function bracket(b: Foundry) {
  const s = base * 1000
  for (const sign of [-1, 1]) {
    b.slab(0x323942, s + sign * 59, 132, 986, 7, 83, 11)
    b.slab(0x66707e, s + sign * 59, 149, 976, 13, 7, 39)
  }
  // A short jacketed riser carries the surface signal through the rock lip.
  for (const dir of [-1, 1]) {
    const x = s + dir * 21
    b.tube(0x4a5663, [rim(x, 165, 983), rim(x, 220, 969), rim(x, 262, 961), rim(x, 327, 933)], 11.2, 12, 12)
    for (let i = 0; i < 4; i++) {
      const y = 184 + i * 22,
        r = 982 - i * 5.5
      b.slab(0x28333e, x, y, r, 27, 8, 22)
      b.slab(0xc99141, x, y + 2, r + 12, 26, 3, 4)
    }
  }
  b.tube(
    0x1ee6918,
    [rim(s, 161, 994), rim(s, 204, 986), rim(s, 254, 968), rim(s, 303, 946), rim(s, 374, 904)],
    2.45,
    14,
    8
  )
  b.lamp(rim(s, 178, 997), 88, true, 1.7)
  b.slab(0x343841, s, 142, 999, 200, 57, 24)
  b.slab(0x67707c, s, 171, 1001, 205, 4, 28)
  b.slab(0x1c232d, s, 113, 1001, 203, 4, 28)
  for (const x of [-91, 91]) for (const y of [121, 163]) b.slab(0xb5bdbc, s + x, y, 1010, 3, 3, 12)
}

export function signage() {
  const art = document.createElement('canvas')
  art.width = 768
  art.height = 192
  const pen = art.getContext('2d')!
  const texture = new T.CanvasTexture(art)
  texture.anisotropy = 4
  const material = new T.ShaderMaterial({
    uniforms: { board: { value: texture } },
    vertexShader: `varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform sampler2D board;
   void main(){gl_FragColor=texture2D(board,st);}`
  })
  const panel = new T.Mesh(new T.PlaneGeometry(177, 46), material)
  panel.rotation.y = base
  panel.position.copy(rim(base * 1000, 142, 1012))
  let displayed = ''
  function set(city: City) {
    if (city.id === displayed) return
    const g = pen.createLinearGradient(0, 0, 0, 192)
    g.addColorStop(0, '#304050')
    g.addColorStop(0.42, '#101d29')
    g.addColorStop(1, '#070f16')
    pen.fillStyle = g
    pen.fillRect(0, 0, 768, 192)
    pen.strokeStyle = '#daaa62'
    pen.lineWidth = 5
    pen.strokeRect(4, 4, 760, 184)
    pen.fillStyle = '#edaa42'
    pen.fillRect(13, 14, 147, 164)
    pen.fillStyle = '#14202b'
    pen.font = '900 117px Arial'
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillText('A', 85, 101)
    pen.fillStyle = '#fff6dd'
    pen.font = '800 125px "PingFang SC","Microsoft YaHei",sans-serif'
    pen.fillText(city.name, 460, 99, 547)
    pen.fillStyle = 'rgba(255,255,255,.05)'
    for (let i = 7; i < 190; i += 6) pen.fillRect(6, i, 756, 1)
    texture.needsUpdate = true
    displayed = city.id
  }
  set(start)
  return { panel, set }
}
