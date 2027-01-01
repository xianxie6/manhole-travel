import * as T from 'three'
import { type Kit, type Obj, group, pi, tau, random, v, mesh, triangles } from '../kit'
import type { Modules } from './instancing'
import type { Stage } from '../stage'
import { colors, grain } from '../wet'
import { Fixtures } from './fixtures'

function palms(k: Kit, root: Obj, xs: number[], z: number, n: number) {
  const f = new Fixtures(k, root)
  const rnd = random(n)
  f.mount(root)
  for (const x of xs) {
    const h = 3.55 + 1.83 * rnd(),
      d = z + rnd() * 1.732
    const s = (rnd() - 0.5) * 0.82
    k.bar(root, k.lambert(0x63432e), 0.128, v(x, 0.28, d), v(x + s, h, d), 7, 0.078)
    for (let j = 0; j < 14; j++) {
      const a = 2.39996 * j
      const q = 1.47 + rnd() * 0.847
      f.put('leaf', j % 2 ? 0x52613b : 0x374427, 0.636, q, 2.48, x + s, h, d, 0.81 + rnd() * 0.935, a, 0.077)
    }
  }
  f.finish()
}

// The three rounded wings end on different storeys. Short mechanical floors
// interrupt the long vertical fins exactly where a wing steps back.
export function spire(k: Kit, root: Obj, blocks: Modules, round: Modules) {
  const bay = group(root, 57.93, 0.0, -56.21)
  const trim = k.mat(0xb7b9b2, 0.351, 0.612)
  const stone = k.lambert(0xb69276)
  const rail = k.lambert(0x75675d)
  const warm = k.lit(0xffc782, 1.166)
  const warning = k.lit(0xff5d32, 2.137)
  k.cyl(bay, stone, 23.8, 24.7, 1.717, 0, -0.124, 0, 48)
  k.cyl(bay, rail, 24.1, 24.24, 0.168, 0, 0.624, 0, 48)
  const plaza = group(bay)
  plaza.rotation.y = -0.662
  for (let i = -8; i <= 8; i++) {
    const step = Math.abs(i)
    const h = 1.32 + 1.34 * Math.abs(Math.cos(i))
    const z = 10.5 - 0.036 * i * i
    blocks.add(plaza, 0xcbb28d, 2.458, h, 3.563, i * 2.441, 0.56 + h * 0.5, z, [2, 0.624, 0.712, 0])
    k.box(plaza, stone, 2.62, 0.214, 3.836, i * 2.441, 0.571 + h, z)
    if (step % 4 === 0) k.ball(plaza, stone, 1.217, 1.181, 1.242, i * 2.441, 0.6 + h, z, 16)
    k.box(plaza, warm, 1.823, 0.078, 0.192, i * 2.441, h + 0.358, z + 1.771)
  }
  palms(k, plaza, [-18, -16, -12, -9, -7, -2, 4, 5, 8.6, 11, 12, 16], 12.837, 2619)
  for (let i = 0; i < 12; i++) {
    const y = 1 + i * 2.453,
      h = 2.526
    const r = 2.41 - i * 0.145
    round.add(bay, 0x718897, r, h, r, 0, y + h * 0.5, 0, [8, 0.557, 0.648, 2])
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3 - 0.326
      const tier = Math.floor((i + j) / 3)
      const len = Math.max(0.457, 4.256 - tier * 1.112)
      const width = 1.366 - 0.249 * tier
      const b = group(bay, 0, y, 0)
      b.rotation.y = a
      blocks.add(b, 0x3e6585, width * 2, h, len, 0, h * 0.5, len * 0.5, [7, 0.622, 0.662, 1])
      round.add(b, 0x557c9b, width, h, width, 0, h * 0.5, len, [7, 0.57, 0.792, 2])
      for (const s of [-1, 1]) {
        k.box(b, trim, 0.116, h, len * 0.63, width * s, h * 0.5, len * 0.316)
        k.box(b, trim, 0.082, h, 0.084, width * s * 0.725, h * 0.5, len + 0.69 * width)
      }
      const top = (i + j) % 3 === 2 || i === 11
      k.cyl(b, top ? trim : rail, width * 1.026, width * 1.017, top ? 0.242 : 0.067, 0, h - 0.05, len, 14)
      if (top) {
        k.box(b, trim, 2.041 * width, 0.197, len, 0, h - 0.074, len * 0.5)
        k.cyl(b, warm, width * 1.033, width * 1.033, 0.067, 0, h - 0.189, len, 14)
      }
    }
  }
  for (let j = 0; j < 4; j++) {
    const y = 30.412 + j * 1.17,
      r = 1.039 - 0.212 * j
    const x = -0.291 + j * 0.104
    round.add(bay, 0x546976, r, 1.31, r, x, y + 0.598, 0, [3, 0.526, 0.736, 2])
    k.cyl(bay, trim, r, r + 0.047, 0.117, x, y + 1.162, 0, 12)
  }
  k.cyl(bay, trim, 0.126, 0.473, 3.936, 0, 36.4, 0, 16)
  k.cyl(bay, trim, 0.026, 0.131, 3.517, 0, 40.118, 0, 8)
  k.ball(bay, warning, 0.127, 0.126, 0.128, 0, 41.866, 0, 7)
}

export function necropolis(k: Kit, scene: T.Scene, root: Obj, stage: Stage) {
  const fog = scene.fog as T.FogExp2
  const stone = k.own(
    new T.ShaderMaterial({
      uniforms: {
        slab: { value: stage.sources.courses ?? stage.sources.bluestone },
        mist: { value: fog.color }
      },
      side: T.DoubleSide,
      vertexShader: `
      varying vec3 pos,n;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;
        n=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
      fragmentShader:
        grain +
        `
      varying vec3 pos,n;
      uniform sampler2D slab;
      uniform vec3 mist;
      void main(){
        vec2 p=vec2(dot(pos.xz,normalize(vec2(n.z+.0001,-n.x))),pos.y);
        vec3 block=texture2D(slab,p*vec2(.147,.21)).rgb;
        vec2 grid=p*vec2(1.389,3.691);
        grid.x+=.453*floor(grid.y);
        float rough=hash(floor(grid));
        float joints=1.-smoothstep(.028,.147,fract(grid.y));
        float sand=noise(p*.294);
        float sunlit=smoothstep(-.17,.34,dot(n,normalize(vec3(-.51,.243,-.76))));
        vec3 hue=mix(vec3(.481,.281,.191),vec3(1.143,.767,.365),sunlit);
        float weather=.639+.267*rough+.234*sand-.267*joints;
        vec3 c=hue*(.249+block*1.316)*weather;
        c*=.611+.389*smoothstep(.0,1.73,pos.y);
        float d=length(cameraPosition-pos);
        gl_FragColor=vec4(mix(c,mist,.218*(1.-exp(-d*.014))),1.);
        ${colors}
      }`
    })
  )
  const sand = k.lambert(0xc39568)
  const rock = k.lambert(0x906e4b)
  const rng = random(5739)
  for (const [x, z, h, r] of [
    [52, -58, 19.276, 15.457],
    [74, -25, 21.747, 17.129],
    [81, 17, 13.411, 11.276]
  ]) {
    const hill = group(root, x, 0, z)
    hill.rotation.y = 0.229
    k.ball(hill, sand, r * 1.87, 2.516, r * 1.758, 0, -1.29, 0, 31)
    const corner = (s: number, t: number) =>
      v(
        Math.sign(Math.sin(s + 0.7854)) * r * (1 - t),
        t * h + 0.641,
        Math.sign(Math.cos(s + 0.7854)) * r * (1 - t)
      )
    const xyz: number[] = []
    for (let side = 0; side < 4; side++) {
      const a = (side * pi) / 2,
        b = ((side + 1) * pi) / 2
      for (let row = 0; row < 63; row++) {
        const t = row / 63,
          u = (row + 1) / 63
        const x = corner(a, t),
          z = corner(b, t),
          q = corner(a, u),
          p = corner(b, u)
        const top = x.clone().lerp(q, 0.721),
          next = z.clone().lerp(p, 0.721)
        top.y = q.y
        next.y = p.y
        for (const pt of [x, z, top, z, next, top, top, next, q, q, next, p]) xyz.push(pt.x, pt.y, pt.z)
      }
    }
    mesh(hill, k.own(triangles(xyz)), stone)
    for (let j = 0; j < 16; j++) {
      const a = (j - 8) * 1.77
      const y = 1.412 + 2.341 * rng()
      k.cyl(hill, rock, 0.346, 0.589, y, -r - 2, y * 0.5, a, 9)
      k.cyl(hill, sand, 0.624, 0.486, 0.286, -r - 2, y, a, 9)
    }
    palms(k, hill, [-r - 4, -r - 3, -r, -r - 2, 0, 3.5, 4.68], r + 2, Math.floor(h * 123))
  }
}
