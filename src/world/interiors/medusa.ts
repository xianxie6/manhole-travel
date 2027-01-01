import * as T from 'three'
import { triangles, random, tau, pi, v } from '../kit'
import { colors, grain } from '../wet'
import type { Workshop, ClockUniform } from '../chambers'

/** A translucent bell with a scalloped edge, four oral arms and trailing
 * filaments. Their phase lags the contraction of the bell down the strand. */
function moonJelly(fine: boolean) {
  const pos: number[] = [],
    st: number[] = [],
    idx: number[] = [],
    part: number[] = []
  function sheet(n: number, m: number, id: number, point: (u: number, t: number) => T.Vector3) {
    const base = part.length
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          t = j / m,
          p = point(u, t)
        pos.push(...p.toArray())
        st.push(u, t)
        part.push(id)
        const a = base + j * (n + 1) + i
        if (i && j) idx.push(a - n - 2, a - n - 1, a, a - n - 2, a, a - 1)
      }
  }
  sheet(fine ? 86 : 36, fine ? 17 : 10, 0, (u, t) => {
    const a = u * tau,
      b = 0.001 + t * 1.832
    const r = Math.sin(b) * (1 + 0.019 * Math.sin(16 * a) * t * t)
    return v(Math.cos(a) * r, 0.82 * Math.cos(b) + 0.041 * Math.cos(16 * a) * t ** 4, Math.sin(a) * r)
  })
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2
    sheet(fine ? 8 : 4, fine ? 38 : 17, 1, (u, t) => {
      const r = 0.116 + u * (0.211 + 0.171 * Math.sin(t * pi)) * (1 - 0.716 * t ** 6)
      const az = a + 4.16 * t + 0.717 * u * Math.sin(41 * t) + 0.214 * Math.sin(63 * t + u * 4)
      return v(Math.cos(az) * r, 0.261 - (1.916 + (i % 3) * 0.146) * t, Math.sin(az) * r)
    })
    if (fine)
      sheet(4, 28, 3, (u, t) => {
        const b = pi * (0.2 + t * 1.6)
        const r = 0.174 + u * 0.042,
          x = 0.329 + r * Math.cos(b),
          z = r * Math.sin(b)
        return v(
          x * Math.cos(a) - z * Math.sin(a),
          0.36 + Math.cos(b) * 0.031,
          x * Math.sin(a) + z * Math.cos(a)
        )
      })
  }
  const count = fine ? 34 : 12
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count
    const fall = 1.436 + 1.322 * (0.5 + 0.5 * Math.cos(i * 1.486)) ** 3
    sheet(1, fine ? 22 : 10, 2, (u, t) => {
      const r = 0.968 - t * 0.154 + 0.042 * Math.sin(14 * t)
      const az = a + 0.173 * t + 0.044 * Math.sin(16 * t + 2 * i)
      const w = (u - 0.5) * (fine ? 0.017 : 0.027)
      return v(Math.cos(az) * r + w, -0.139 - t * fall, Math.sin(az) * r + w * 0.632)
    })
  }
  const g = triangles(pos, st, idx)
  g.setAttribute('kind', new T.Float32BufferAttribute(part, 1))
  return g
}

export function medusae(host: Workshop, clock: ClockUniform, from: number) {
  const { scene, k, mirror } = host
  const rnd = random(host.track.art.route + 116)
  const mat = k.own(
    new T.ShaderMaterial({
      uniforms: { clock },
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      forceSinglePass: true,
      vertexShader: `
    uniform float clock;
    attribute float kind;
    varying float species,dist,cosine,type;
    varying vec2 st;
    void main(){
      float id=instanceMatrix[3].z;
      float phase=clock*1.81+id*1.316;
      float follow=max(0.,-position.y);
      float contraction=cos(phase-follow*1.235);
      vec3 p=position;
      p.xz*=.937+.105*contraction;
      p.y*=1.-.102*contraction;
      p.x+=.126*follow*sin(phase*.726-1.64*follow)+.043*follow*follow;
      p.z+=.164*follow*cos(phase*.59-1.42*follow);
      vec4 q=instanceMatrix*vec4(p,1.);
      q.xyz+=vec3(sin(.363*clock+id*.514)*.69,.641*sin(.511*clock-id)+.114*sin(phase),.79*cos(.418*clock+.29*id));
      vec3 eye=q.xyz-cameraPosition;
      cosine=clamp(abs(dot(normalize(eye),normalize(mat3(instanceMatrix)*normal))),0.,1.);
      st=uv;type=kind;dist=length(eye);
      species=instanceMatrix[3].y>17.?(.766+.21*cos(id)):fract(sin(id)*123.115);
      gl_Position=projectionMatrix*viewMatrix*q;
    }`,
      fragmentShader: `varying float species,dist,cosine,type;
    varying vec2 st;uniform float clock;
    ${grain}
    void main(){
      float a=st.x*6.283185, t=st.y;
      vec3 color=mix(vec3(.196,1.111,1.231),vec3(1.262,.281,.653),smoothstep(.19,.91,species));
      float glow;
      if(type<.5){
        float arms=pow(max(0.,cos(a*8.+.281*sin(t*8.))),27.);
        float fine=pow(max(0.,cos(a*32.+1.94*sin(t*17.+a*4.))),18.);
        float rim=pow(max(0.,1.-cosine),3.);
        float spray=smoothstep(.697,.831,noise(vec2(a*41.,t*137.)));
        float cuff=smoothstep(.928,.993,t);
        glow=.063+.272*rim+.049*(1.-t)+.264*cuff+.108*arms+.078*fine*t+.25*spray;
        color=mix(color,vec3(1.18,1.21,1.28),.43*cuff+.27*arms);
      }else if(type<1.5) {
        glow=(.061+.066*noise(st*vec2(61.,128.)+clock*.12))*(1.-t);
        color=mix(color,vec3(.866,.849,1.),.414);
      }else if(type<2.5)glow=.381*(1.-t);
      else{glow=.504;color=mix(color,vec3(1.),.73);}
      gl_FragColor=vec4(color*(.806+species*.62),glow*(1.-smoothstep(17.,54.,dist)));
      ${colors}
    }`
    })
  )
  for (const fine of [true, false]) {
    const geo = k.own(moonJelly(fine)),
      count = fine ? 9 : 52
    const batch = k.own(new T.InstancedMesh(geo, mat, count))
    const o = new T.Object3D()
    for (let j = 0; j < count; j++) {
      const side = j % 2 === 0 ? 1 : -1
      const hero = fine && j % 3 === 1
      let x = side * (14.88 + 3.1 * rnd()),
        y = 5.64 + rnd() * 8.6
      let scale = 0.391 + 0.866 * rnd()
      let z = from - 4 - rnd() * 112
      if (fine) {
        const high = j % 3 === 1
        x = -side * 3.97
        y = high ? 18.937 : 7.26 + rnd() * 2.574
        scale = high ? 4.236 : 3.946
        z = from - 10 - 13.021 * j
        if (!high) x = side * 15.79
        if (high) z -= 2.517
      }
      o.position.set(x, y, z)
      o.scale.setScalar(scale)
      o.rotation.set(
        hero ? -0.232 : rnd() * 0.637 - 0.312,
        rnd() * tau,
        side * (hero ? 1.478 : 0.113 + rnd() * 0.318),
        'ZXY'
      )
      o.updateMatrix()
      batch.setMatrixAt(j, o.matrix)
    }
    batch.computeBoundingSphere()
    scene.add(batch)
    if (!fine) mirror.special.push(batch)
  }
}
