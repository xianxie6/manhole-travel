import * as T from 'three'
import {
  type Beacons,
  type Stock,
  type SceneMaps,
  type NumberField,
  v,
  tau,
  surface,
  random
} from './construction'
import { dusk, east } from './aerial'

// The low twin lanterns across the Huangpu sit in front of the tall financial
// district. A pitched grid follows the normals of the glass, including the
// two reflected views. The joists fade out before the pixels start sparkling.
const lantern =
  dusk +
  `
uniform sampler2D sky;
void main(){
 vec3 normal=normalize(N);
 vec3 ray=reflect(normalize(pos-cameraPosition),normal);
 vec2 grid=vec2(st.x*30.,st.y*16.);
 vec2 axes=vec2(grid.x-grid.y,grid.x+grid.y);
 vec2 w=abs(fract(axes)-.5);
 float fade=1.-smoothstep(.3,1.16,length(fwidth(axes)));
 float stud=1.-smoothstep(.016,.124,min(w.x,w.y));
 vec3 cloud=texture2D(sky,vec2(.25+ray.x*.276,.176+ray.y*.529)).rgb;
 float rim=smoothstep(-.4,.05,ray.y);
 vec3 rgb=mix(vec3(.048,.083,.148),vec3(.137,.253,.359),rim);
 rgb+=cloud*.253+.17*fade*vec3(stud);
 rgb+=vec3(1.,.528,.182)*(.47*exp(-abs(normal.y+.284)*22.)+.795*pow(max(.0,dot(ray,keyAxis)),19.));
 gl_FragColor=vec4(air(rgb),1.);
}`

export function eastBank(b: Stock, lights: Beacons, maps: SceneMaps, time: NumberField, glass: T.Material) {
  const k = b.kit
  const shell = surface(k, maps, time, lantern, { sky: { value: maps['bund-air'] } })
  const accent = 0xffc784
  const seed = random(44173)
  // River terrace, service level, and an asymmetric pair of roof lights.
  const hall = (x: number, y: number, z: number) => v(east(z - 191) + x, y, z - 191)
  for (const [width, height, depth, y, x] of [
    [50, 8, 147, 4, 51],
    [38, 11, 106, 13, 48],
    [33, 9, 85, 21, 56]
  ]) {
    b.box(0x576070, width, height, depth, hall(x, y, 0), 0.1, glass)
    b.box(0xb59f8f, width + 0.83, 1.28, depth + 1.22, hall(x, y + height / 2, 0), 0.1)
    b.box(accent, width + 0.911, 0.468, depth + 1.26, hall(x, y + height / 2 - 0.91, 0), 0.1)
  }
  for (let j = -11; j <= 11; j++) {
    const z = j * 5.76
    b.bar(0xbab2a7, 0.573, hall(26, 0, z), hall(26.8, 8.388, z))
    lights.add(hall(25.2, 7, z), 10.6, 0xffb759, 0.923)
  }
  for (const [dz, r, y] of [
    [-47.3, 20.6, 24.29],
    [41.38, 15.11, 21.94]
  ]) {
    const p = (t: number, a = 0, rad = 0) => hall(42.83 + Math.sin(a) * rad, y + t, dz + Math.cos(a) * rad)
    b.ball(0x456286, p(0), r, r, r, 32, shell)
    b.bar(0x414d5d, r * 1.068, p(-y + 0.4), p(-r * 0.521), 24, glass)
    for (const ratio of [-0.525, -0.456, 0.0, 0.804]) {
      const w = r * Math.sqrt(1 - ratio * ratio) + 0.398
      b.bar(ratio === -0.456 ? accent : 0xb1a99a, w, p(r * ratio - 0.199), p(r * ratio + 0.198), 28)
    }
    for (let j = 0; j < 19; j++) {
      const a = (tau * j) / 19
      b.bar(0x87847a, 0.594, p(-y + 1, a, r), p(-r * 0.542, a, r * 0.981), 5)
      if (j % 3 !== 0) lights.add(p(-r * 0.444, a, r), 13.9, 0xffac52, 1.31)
    }
  }
  // Material piers break the long line of reflected lamps. The gangways
  // land on the actual curved bank and remain outside the ferry corridor.
  for (const [z, len] of [
    [-599, 68],
    [-103, 47],
    [162, 85]
  ]) {
    const at = (x: number, y: number, d: number) => v(east(z + d) + x, y, z + d)
    const yaw = Math.atan2(east(z + 10) - east(z - 10), 20)
    b.box(0x534739, 16.16, 2.61, len, at(-14.5, -1.61, 0), yaw)
    b.box(0x8f857d, 16.67, 0.481, len + 0.884, at(-14.5, -0.128, 0), yaw)
    for (const dir of [-1, 1]) {
      b.beam(0x5e544f, 4.779, 0.581, at(-11, 0.244, dir * len * 0.31), at(6, 0.481, dir * len * 0.272))
      for (const sign of [-1, 1])
        b.bar(
          0x776d60,
          0.114,
          at(-10, 1.334, dir * len * 0.31 + sign * 1.97),
          at(5, 1.58, dir * len * 0.272 + sign * 1.97),
          6
        )
    }
    b.box(0x463f33, 6, 3.332, len * 0.851, at(-13.747, 1.741, 0), yaw)
    for (let j = -5; j <= 5; j++) {
      const d = j * len * 0.071
      b.box(j === 3 || j === 1 ? 0x64849a : 0xffc27d, 0.274, 1.949, len * 0.062, at(-16.832, 1.957, d), yaw)
      b.bar(0x534b40, 0.291, at(-20, 0.156, d), at(-20, 4.731, d), 5)
      b.beam(0xa5abab, len * 0.079, 0.289, at(-21, 4.788, d), at(-9.8, 3.861, d))
      lights.add(at(-20.516, 4.381, d), 11, 0xeab080, 0.67)
    }
  }
  // Uneven groups of park trees take the place of a row of regular towers.
  for (const [z, length] of [
    [-425, 67],
    [-285, 82],
    [-99, 38],
    [39, 81],
    [228, 104]
  ]) {
    for (let j = 0; j < 36; j++) {
      const d = z + (seed() - 0.5) * length
      const r = 2.5 + 4.31 * seed()
      const tone = [0x3b5036, 0x4c5737, 0x415341, 0x365141][j % 4]
      const x = east(d) + 20.6 + seed() * 26
      b.ball(tone, v(x, r * 0.819 + 1.933, d), r * 1.12, r * 0.874, r, 5)
    }
  }
}
