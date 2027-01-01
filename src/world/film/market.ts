import * as T from 'three'
import { group, v, pi, random, tau, type Kit } from '../kit'
import { Carpentry, STONE, METAL, PAPER, FIRED } from './carpentry'
import type { Layout } from '../../game/street'
import { colors, grain } from '../wet'

function vapour(k: Kit, root: T.Group, origins: T.Vector3[]) {
  const opts = { now: { value: 0 } }
  const pos: number[] = [],
    info: number[] = [],
    rng = random(617)
  for (const base of origins)
    for (let i = 0; i < 96; i++) {
      pos.push(...base.toArray())
      info.push(rng(), rng(), rng())
    }
  const geo = k.own(new T.BufferGeometry())
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('seed', new T.Float32BufferAttribute(info, 3))
  const steam = k.own(
    new T.ShaderMaterial({
      uniforms: opts,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
    attribute vec3 seed;
    uniform float now;
    varying float strength;
    varying vec2 phase;
    void main(){
      float u=fract(now*(.58+seed.z*.224)+seed.x);
      vec3 q=position;
      q.y+=1.08*u;
      q.x+=(seed.y-.5)*.263+.162*u*sin(2.38*now+u*4.1);
      q.z+=(seed.z-.5)*.416+.13*u*sin(5.98*u+1.826*now);
      vec4 p=modelViewMatrix*vec4(q,1.);
      gl_Position=projectionMatrix*p;
      gl_PointSize=min(159.,(146.+267.*u)/max(1.,-p.z));
      strength=smoothstep(0.,.13,u)*(1.-u)*(1.-smoothstep(13.,22.,-p.z))*.156;
      phase=seed.xy*70.;
    }`,
      fragmentShader: `
    varying float strength;
    varying vec2 phase;
    ${grain}
    void main(){
      vec2 uv=gl_PointCoord-.5;
      float w=exp(-dot(uv,uv)*19.);
      float a=w*strength*(.39+.52*noise(uv*7.+phase));
      gl_FragColor=vec4(vec3(.955,.722,.438),a);
      ${colors}
    }`
    })
  )
  const p = new T.Points(geo, steam)
  root.add(p)
  return (t: number) => (opts.now.value = t)
}

export function market(c: Carpentry, parent: T.Group, l: Layout) {
  const k = c.k
  const origins: T.Vector3[] = []
  const wood = c.paint(0x5b311c),
    beam = c.paint(0x391a0d),
    iron = c.paint(0x45332d, METAL)
  const gold = c.paint(0xaa7647, METAL),
    bamboo = c.paint(0xeaac58),
    clay = c.paint(0xb2c5c4, FIRED)
  const lamp = c.paint(0xffc471, PAPER, 4.8)
  const stalls: T.Group[] = []
  for (const s of l.markets) {
    if (s.index % 2 !== 0) continue
    const p = group(parent, s.front + s.side * 1.05, 0, s.z - 1.81)
    p.rotation.y = (s.side * pi) / 2
    stalls.push(p)
    for (const sign of [-1, 1]) {
      k.box(p, wood, 2.567, 0.119, 0.116, 0, 0.315, sign * 0.635)
      k.box(p, wood, 2.59, 0.278, 0.094, 0, 0.684, sign * 0.643)
      k.box(p, beam, 0.124, 0.123, 1.31, sign * 1.151, 0.253, 0)
      for (const face of [-1, 1]) {
        const x = sign * 1.167,
          z = face * 0.626
        k.box(p, beam, 0.126, 0.931, 0.131, x, 0.474, z)
        k.box(p, c.paint(0x67604f, STONE), 0.173, 0.161, 0.172, x, 0.086, z)
        k.box(p, iron, 0.137, 0.071, 0.141, x, 0.669, z)
        k.box(p, gold, 0.154, 0.021, 0.161, x, 0.672, z)
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = i * 0.377 - 1.134
      k.box(p, i % 2 ? wood : beam, 0.374, 0.108, 1.558, x, 0.868, 0)
      k.box(p, wood, 0.079, 0.673, 0.065, x * 0.83, 0.459, 0.649)
      k.cyl(p, gold, 0.017, 0.017, 0.012, x, 0.928, 0.647, 9)
    }
    for (let i = 0; i < 3; i++) {
      const x = -0.813 + 0.723 * i
      const z = i === 2 ? -0.063 : 0.212
      const n = i === 1 ? 3 : i === 0 ? 5 : 2
      const r = i === 2 ? 0.242 : 0.317
      k.cyl(p, iron, r + 0.021, r + 0.043, 0.092, x, 0.963, z, 24)
      for (let j = 0; j < n; j++) {
        const y = 1.064 + j * 0.1
        k.cyl(p, bamboo, r, r + 0.004, 0.093, x, y, z, 28)
        k.cyl(p, gold, r + 0.006, r + 0.008, 0.018, x, y + 0.043, z, 28)
        k.cyl(p, wood, r + 0.003, r + 0.007, 0.01, x, y - 0.037, z, 27)
        for (const a of [0.57, 1.08, 2.11, 3.64, 5.71])
          k.box(p, gold, 0.014, 0.043, 0.008, x + r * Math.sin(a), y, z + r * Math.cos(a)).rotation.y = a
      }
      const top = 1.017 + n * 0.1
      if (i !== 1) {
        k.cyl(p, bamboo, r * 0.743, r, 0.067, x, top + 0.031, z, 24)
        k.box(p, wood, 0.126, 0.045, 0.037, x, top + 0.084, z)
        for (const f of [-1, 1]) k.box(p, wood, 0.03, 0.049, 0.032, x + f * 0.049, top + 0.068, z)
      } else {
        for (let j = 0; j < 8; j++) {
          const a = (tau * j) / 8
          k.ball(
            p,
            c.paint(0xffdeb2, FIRED),
            0.071,
            0.061,
            0.067,
            x + 0.217 * Math.sin(a),
            top + 0.019,
            z + 0.217 * Math.cos(a),
            10
          )
        }
        origins.push(p.localToWorld(v(x, top + 0.04, z)))
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = 0.627 + 0.16 * i
      k.cyl(p, clay, 0.074, 0.042, 0.073, x, 0.975, 0.473, 12)
      k.cyl(p, gold, 0.065, 0.072, 0.013, x, 1.013, 0.473, 12)
    }
    const chain = v(-0.359, 2.373, 0.246)
    k.bar(p, beam, 0.015, chain, v(-0.359, 2.606, 0.246), 6)
    k.cyl(p, iron, 0.086, 0.23, 0.117, -0.359, 2.373, 0.246)
    k.ball(p, lamp, 0.115, 0.113, 0.115, -0.359, 2.284, 0.246, 12)
    k.glow(p, '#ffb552', -0.359, 2.224, 0.368, 1.28, 1.457, 0.87)
    c.pack(p)
  }
  const vapourUpdate = vapour(k, parent, origins)
  return (p: T.Vector3, t: number) => {
    vapourUpdate(t)
    for (const stall of stalls) stall.visible = stall.position.distanceToSquared(p) < 42 ** 2
  }
}
