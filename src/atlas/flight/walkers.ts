import * as T from 'three'
import {
  type Kit,
  Stock,
  group,
  v,
  tau,
  triangles,
  surface,
  type SceneMaps,
  type NumberField
} from './construction'
import { dusk } from './aerial'

const { sin, cos, max, sqrt } = Math

// The umbrella is stitched from ten curved gores. In a gust the ferrule,
// canopy and handle rock together about the hand, also in the wet reflection.
function umbrella(k: Kit, root: T.Group, cloth: T.Material) {
  const b = new Stock(k, cloth)
  const gores = 10
  const point = (i: number, x: number, r: number) => {
    const a = ((i + x) * tau) / gores
    const w = 0.644 * r * (1 - 0.033 * sin(Math.PI * x))
    return v(sin(a) * w, 0.974 - 0.24 * r * r - 0.044 * r + 0.034 * sin(Math.PI * x) * r * r, cos(a) * w)
  }
  const arc = k.shape('umbrella-gore', () => {
    const p: number[] = [],
      idx: number[] = []
    for (let j = 0; j < 7; j++)
      for (let x = 0; x < 6; x++) {
        p.push(...point(0, x / 5, j / 6).toArray())
        const n = j * 6 + x
        if (j !== 6 && x !== 5) idx.push(n, n + 6, n + 1, n + 1, n + 6, n + 7)
      }
    return triangles(p, undefined, idx)
  })
  b.bar(0x2e2825, 0.008, v(0, -0.106, 0), v(0, 1.035, 0))
  b.bar(0x795345, 0.018, v(0, -0.161, 0), v(0, 0.07, 0))
  b.ball(0xa58460, v(0, 1.013, 0), 0.017, 0.046, 0.017, 6)
  for (let j = 0; j < gores; j++) {
    b.put(arc, cloth, [0xb43a29, 0x903728, 0xb54534, 0xa43e2e][j % 4], v(), v(1, 1, 1), (j * tau) / gores)
    for (let i = 0; i < 6; i++) {
      b.bar(0x792518, 0.004, point(j, 0, i / 6), point(j, 0, (i + 1) / 6), 5)
      b.bar(0xdf8a65, 0.004, point(j, i / 6, 1), point(j, (i + 1) / 6, 1), 5)
    }
    b.bar(0x513a38, 0.006, v(0, 0.534, 0), point(j, 0, 0.72), 5)
    b.ball(0x42373a, point(j, 0, 1), 0.01, 0.019, 0.01, 5)
  }
  b.bake(root)
}

export function pedestrians(k: Kit, scene: T.Scene, maps: SceneMaps, time: NumberField) {
  const cloth = surface(
    k,
    maps,
    time,
    dusk +
      `
  void main(){
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    float sun=visibility(pos,n);
    float direct=max(0.,dot(n,keyAxis));
    float rim=pow(1.-abs(dot(n,normalize(cameraPosition-pos))),3.);
    vec3 c=C*(vec3(.36,.412,.504)+vec3(.944,.727,.493)*sun*direct+n.y*.086);
    c+=C*vec3(.732,.453,.129)*max(0.,dot(-n,keyAxis))*.44;
    c+=vec3(.619,.393,.22)*rim*max(.13,direct);
    gl_FragColor=vec4(air(c),1.);
  }`,
    {},
    { side: T.DoubleSide }
  )
  const cast = group(scene)
  cast.userData.dynamic = true
  const person = group(cast)
  const torso = group(person)
  const parasol = group(torso, -0.15, 1.104, -0.147)
  umbrella(k, parasol, cloth)
  const coat = 0xb79b74,
    pants = 0x2e333e,
    dark = 0x28242a,
    skin = 0x986550
  const b = new Stock(k, cloth)
  const profile = [
    [0.04, 0.597],
    [0.212, 0.597],
    [0.218, 0.621],
    [0.193, 0.853],
    [0.159, 1.087],
    [0.185, 1.229],
    [0.191, 1.312],
    [0.167, 1.353],
    [0.093, 1.407],
    [0.08, 1.431]
  ]
  const gabardine = k.shape(
    'trench-coat',
    () =>
      new T.LatheGeometry(
        profile.map(([x, y]) => new T.Vector2(x, y)),
        18
      )
  )
  b.put(gabardine, cloth, coat, v(), v(1, 1, 0.723))
  b.ball(skin, v(0, 1.53, -0.021), 0.096, 0.131, 0.108)
  b.ball(0x392a23, v(0, 1.567, 0.018), 0.108, 0.132, 0.114)
  b.ball(dark, v(0.04, 1.509, 0.116), 0.059, 0.059, 0.054, 7)
  b.ball(0x984737, v(0, 1.396, 0), 0.136, 0.072, 0.111)
  b.ball(0x624434, v(0, 1.049, 0), 0.167, 0.04, 0.121)
  b.bar(0x5a4232, 0.017, v(-0.134, 1.369, 0.074), v(0.156, 0.93, 0.13))
  b.ball(0x553829, v(0.176, 0.882, 0.119), 0.105, 0.137, 0.067)
  b.box(0x764331, 0.188, 0.086, 0.045, v(0.178, 0.908, 0.166))
  b.box(0xd79154, 0.031, 0.027, 0.044, v(0.166, 0.878, 0.169))
  b.bar(coat, 0.072, v(-0.166, 1.304, 0), v(-0.246, 1.019, 0.026))
  b.bar(coat, 0.064, v(-0.246, 1.019, 0.026), v(-0.157, 1.097, -0.139))
  b.ball(skin, v(-0.148, 1.102, -0.147), 0.043, 0.054, 0.043)
  b.bake(torso)
  const arm = group(torso, 0.178, 1.298, 0)
  const sleeve = new Stock(k, cloth)
  sleeve.bar(coat, 0.069, v(), v(0.05, -0.286, 0.021))
  sleeve.ball(coat, v(0.05, -0.281, 0.02), 0.069, 0.082, 0.071)
  sleeve.bar(coat, 0.059, v(0.05, -0.277, 0.021), v(0.063, -0.509, -0.081))
  sleeve.ball(skin, v(0.057, -0.565, -0.101), 0.036, 0.068, 0.047)
  sleeve.bake(arm)
  const limbs = k.own(
    new T.InstancedMesh(
      k.shape('wool-trousers', () => new T.CylinderGeometry(0.91, 0.65, 1, 10)),
      cloth,
      4
    )
  )
  const soles = k.own(
    new T.InstancedMesh(
      k.shape('loafers', () => new T.SphereGeometry(1, 9, 6)),
      cloth,
      2
    )
  )
  person.add(limbs, soles)
  for (let i = 0; i < 4; i++) {
    limbs.setColorAt(i, new T.Color().setHex(pants, T.LinearSRGBColorSpace))
    if (i < 2) soles.setColorAt(i, new T.Color().setHex(dark, T.LinearSRGBColorSpace))
  }
  // Matrices are local to the hips. This extent covers both strides.
  for (const m of [limbs, soles]) {
    m.boundingSphere = new T.Sphere(v(0, 0.5, 0), 0.96)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  }
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    axis = v(1, 0, 0),
    up = v(0, 1, 0)
  const connect = (i: number, a: T.Vector3, b: T.Vector3, r: number) => {
    const dir = a.clone().sub(b)
    const length = dir.length()
    m.compose(a.clone().lerp(b, 0.5), q.setFromUnitVectors(up, dir.normalize()), v(r, length + 0.034, r))
    limbs.setMatrixAt(i, m)
  }
  const shade = surface(
    k,
    maps,
    time,
    `
   void main(){
    vec2 d=st-.5;
    float a=1.-smoothstep(.0,.5,length(d));
    gl_FragColor=vec4(.023,.015,.019,.47*a);
   }`,
    {},
    { transparent: true, depthWrite: false }
  )
  const contact = new T.Mesh(k.own(new T.PlaneGeometry(1.18, 1.09)), shade)
  contact.rotation.x = -Math.PI / 2
  contact.position.y = 0.017
  person.add(contact)
  return (t: number) => {
    const run = t - 3.55
    person.position.set(-3.644 + 0.091 * sin(run), 0, 1.083 - run * 1.287)
    const phase = run * 1.018
    torso.position.y = 0.019 * sin(phase * tau * 2 - 0.43)
    torso.rotation.y = 0.082 * sin(phase * tau)
    arm.rotation.x = 0.286 * cos(phase * tau)
    parasol.rotation.z = -0.191 + 0.042 * sin(t * 4.3)
    parasol.rotation.x = 0.107 + 0.043 * cos(phase * tau)
    for (let i = 0; i < 2; i++) {
      // Each foot travels backwards at ground speed during its support phase.
      const u = (phase + i * 0.5 + 8) % 1
      const swing = max(0, (u - 0.55) / 0.45)
      const z = u < 0.55 ? (u - 0.275) * 1.264 : 0.3476 * cos(swing * Math.PI)
      const rise = 0.128 * sin(swing * Math.PI)
      const x = i ? 0.086 : -0.086
      const hip = v(x, 0.818 + torso.position.y, 0),
        foot = v(x, 0.082 + rise, z)
      const dir = foot.clone().sub(hip)
      const bend = sqrt(max(0.00001, 0.424 ** 2 - dir.lengthSq() * 0.25))
      const knee = foot
        .clone()
        .lerp(hip, 0.5)
        .addScaledVector(v(0, -dir.z, dir.y).normalize(), bend)
      connect(i * 2, hip, knee, 0.097)
      connect(i * 2 + 1, knee, foot, 0.076)
      m.compose(
        v(x, 0.061 + rise, z - 0.046),
        q.setFromAxisAngle(axis, -0.43 * sin(swing * Math.PI)),
        v(0.064, 0.062, 0.139)
      )
      soles.setMatrixAt(i, m)
    }
    soles.instanceMatrix.needsUpdate = limbs.instanceMatrix.needsUpdate = true
  }
}
