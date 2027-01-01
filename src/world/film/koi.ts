import * as T from 'three'
import { random, triangles, tau, v } from '../kit'
import { grain, colors } from '../wet'
import type { Tunnel } from '../tunnel'
import { refraction } from './waterlight'
const { sin, cos, PI } = Math

/** A carp faces local -X. All the surfaces, including its two pairs of barbels,
 * are bound to the same moving spine. The skin coordinates stay in the rest pose. */
function nishiki(fine: boolean) {
  const points: number[] = [],
    st: number[] = [],
    idx: number[] = [],
    parts: number[] = []
  function patch(kind: number, n: number, m: number, sample: (u: number, t: number) => T.Vector3) {
    const start = points.length / 3
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          t = j / m
        const p = sample(u, t)
        points.push(p.x, p.y, p.z)
        st.push(u, t)
        parts.push(kind)
        if (i < n && j < m) {
          const a = start + j * (n + 1) + i,
            b = a + n + 1
          idx.push(a, b, a + 1, b, a + 1 + n + 1, a + 1)
        }
      }
  }
  const body = new T.CatmullRomCurve3([
    v(-0.481, -0.012, 0.018),
    v(-0.453, 0.005, 0.061),
    v(-0.385, 0.023, 0.106),
    v(-0.308, 0.041, 0.146),
    v(-0.202, 0.05, 0.172),
    v(-0.094, 0.047, 0.168),
    v(0.008, 0.037, 0.141),
    v(0.14, 0.028, 0.092),
    v(0.238, 0.021, 0.057),
    v(0.292, 0.02, 0.047),
    v(0.327, 0.015, 0.002)
  ])
  patch(0, fine ? 36 : 16, fine ? 26 : 10, (u, t) => {
    const p = body.getPoint(u)
    return v(p.x, p.y + p.z * cos(t * tau), p.z * (0.719 + 0.107 * (1 - u)) * sin(t * tau))
  })
  // Forked tail and swept dorsal fin. The open edges are scalloped.
  patch(1, fine ? 14 : 7, fine ? 24 : 10, (u, t) => {
    const f = t * 2 - 1
    return v(
      0.238 + u * (0.16 + 0.112 * Math.abs(f) ** 1.39) + 0.037 * sin(PI * u),
      0.018 + f * (0.042 + 0.143 * u) + 0.015 * sin(f * PI) * u + f * 0.016 * sin(u * PI),
      0.016 * u * sin(14 * t + u * 4) + 0.012 * cos(t * 4)
    )
  })
  patch(1, 5, fine ? 20 : 8, (u, t) =>
    v(
      -0.206 + 0.373 * t + 0.077 * u,
      0.206 - 0.103 * t * t - 0.022 * t + 0.078 * u * sin(t * PI) ** 0.49,
      0.007 * sin(t * 8) * u
    )
  )
  for (const h of [-1, 1]) {
    // Pectoral and pelvic fins fan out from behind the gill and abdomen.
    patch(1, 9, fine ? 16 : 6, (u, t) =>
      v(
        -0.264 + t * 0.075 + 0.211 * u - 0.038 * u * cos(t * PI),
        -0.006 - 0.042 * t - u * (0.026 + 0.105 * sin(t * PI * 0.66)),
        h * (0.108 + (0.149 - 0.074 * t) * u + 0.036 * sin(PI * u))
      )
    )
    patch(1, 5, 7, (u, t) =>
      v(-0.042 + 0.089 * t + u * 0.134, -0.072 - 0.048 * u * (0.83 + sin(t * PI)), h * (0.051 + 0.078 * u))
    )
    if (fine) {
      // A glass iris, a gold limbal ring, a black pupil, with a physical catchlight.
      const orb = (k: number, x: number, y: number, z: number, a: number, b: number, c: number) =>
        patch(k, 10, 10, (u, t) =>
          v(x + a * cos(u * PI), y + b * sin(u * PI) * cos(t * tau), h * (z + c * sin(u * PI) * sin(t * tau)))
        )
      orb(2, -0.383, 0.055, 0.075, 0.027, 0.026, 0.015)
      orb(3, -0.387, 0.055, 0.087, 0.017, 0.016, 0.007)
      orb(4, -0.394, 0.063, 0.092, 0.0048, 0.0048, 0.0037)
      for (let i = 0; i < 2; i++)
        patch(5, 10, 4, (u, t) =>
          v(
            -0.457 + u * (0.097 - 0.051 * i) - 0.016 * sin(PI * u),
            -0.033 - 0.052 * sin(PI * 0.763 * u) - i * 0.01 + 0.003 * cos(t * tau),
            h * (0.031 + 0.064 * sin(u * 2.077) + i * 0.017 * u + 0.003 * sin(t * tau))
          )
        )
    }
  }
  if (fine)
    patch(5, 6, 18, (u, t) =>
      v(
        -0.473 - 0.007 * cos(t * tau) + 0.007 * cos(u * tau),
        -0.021 + (0.017 + 0.006 * sin(u * tau)) * cos(t * tau),
        (0.032 + 0.005 * sin(u * tau)) * sin(t * tau)
      )
    )
  const geo = triangles(points, st, idx)
  geo.setAttribute('anatomy', new T.Float32BufferAttribute(parts, 1))
  return geo
}

const vertex = `
attribute float anatomy;
attribute vec3 breed;
uniform float time;
varying float part;
varying vec3 typeOfFish,P,N,rest;
varying vec2 st;
void main() {
  st=uv; rest=position; part=anatomy; typeOfFish=breed;
  float u=position.x+.491;
  float turn=time*breed.x+12.72*breed.y-u*5.41;
  float arc=.026+.119*u*u;
  vec3 p=position;
  p.z += (sin(turn)*arc+.031*cos(turn*.71)*u);
  p.y+=.021*u*u*sin(turn*1.16);
  if(anatomy==1.)p.z+=.009*uv.x*sin(turn*2.+uv.y*13.);
  vec3 n=normal;
  n.x+= n.z*(5.41*arc*cos(turn)-.238*u*sin(turn));
  mat4 world=modelMatrix*instanceMatrix;
  N=normalize(mat3(world)*n);
  P=(world*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
`
const fragment = `
uniform float time;
varying float part;
varying vec3 typeOfFish,P,N,rest;
varying vec2 st;
${grain}
${refraction}
void main(){
  vec3 E=normalize(cameraPosition-P);
  vec3 n=normalize(N);
  if(dot(n,E)<0.) n=-n;
  float lambert=clamp(dot(n,normalize(vec3(.48,1.,-.269)))*.81+.34,.0,1.);
  float sheen=1.-abs(dot(n,E));
  float seed=typeOfFish.y;
  float variety=typeOfFish.z;
  vec3 persimmon=vec3(1.56,.059,.004), gold=vec3(1.514,.489,.038);
  vec3 pearl=vec3(.947,.884,.673);
  vec3 color;
  float gloss=0.;
  if(part<.5) {
    vec2 lateral=rest.xy+.32*abs(rest.zx)*vec2(1.,-.27);
    float stains=noise(lateral*6.23+seed*86.)*.8+noise(lateral*15.+seed*31.)*.14+noise(lateral*36.)*.06;
    float warm=smoothstep(-.14,.11,rest.y);
    float spot=smoothstep(.471,.504,stains+.151*warm-.062);
    vec3 red=mix(gold,persimmon,smoothstep(.02,.93,stains+.2*warm));
    color=mix(pearl,red,spot);
    if(variety<.28)color=mix(pearl,gold,.186+.814*warm);
    if(variety>.76)color=mix(vec3(.21,.48,.664),vec3(1.1,1.31,1.19),warm*.52+spot*.48);
    if(variety>.59 && variety<.73)color=mix(color,vec3(.069,.074,.117),smoothstep(.69,.81,noise(lateral*9.+seed)));
    // Overlapping rows follow the curve of each flank.
    vec2 q=vec2(rest.x-.163*rest.y,st.y*1.02)*vec2(29.,30.);
    q.x+=.5*mod(floor(q.y),2.);
    float f=fract(q.x+.63*pow(fract(q.y)-.5,2.));
    float scales=smoothstep(-.327,-.226,rest.x);
    color*=1.-scales*(.142*smoothstep(.812,.99,f)+.105*(1.-smoothstep(.014,.121,fract(q.y))));
    gloss+=scales*(.076+.23*hash(floor(q)))*pow(max(0.,cos((f+.144)*6.283)),6.);
    float gill=abs(rest.x+.269+.055*pow((rest.y-.034)*7.8,2.));
    color*=1.-.476*(1.-smoothstep(.0,.009,gill));
    color*=1.-.65*(1.-smoothstep(.001,.006,abs(rest.y+.02+.11*(rest.x+.467))))*(1.-smoothstep(-.46,-.429,rest.x));
  }else if(part<1.5) {
    float thread=pow(.5+.5*cos(st.y*104.+st.x*2.),4.);
    color=mix(variety>.76?vec3(.195,.485,.616):vec3(1.53,.316,.062),pearl,st.x*.77);
    color*=.65+.4*thread;
  }else if(part<2.5)color=gold;
  else if(part<3.5)color=vec3(.002,.008,.016);
  else if(part<4.5)color=vec3(3.);
  else color=vec3(1.43,.55,.236);
  float dist=distance(cameraPosition,P);
  vec3 light=vec3(.296,.316,.324)+lambert*vec3(.893,.825,.808);
  float band=shimmer(P.xz*.83+.53*P.y,time);
  light+=vec3(.47,.868,.68)*band*(.17+.82*lambert);
  float sparkle=.57*pow(max(0.,dot(n,normalize(E+vec3(.36,.89,.19)))),53.);
  vec3 lit=color*light+vec3(.84,1.,.971)*(pow(max(sheen,0.),3.)*.238 + sparkle + gloss);
  float veil=1.-exp(-max(0.,dist-7.)*.046);
  vec3 water=mix(vec3(.005,.044,.079),vec3(.026,.276,.319),smoothstep(-.6,16.,P.y));
  gl_FragColor=vec4(mix(lit,water,veil),1.);
  ${colors}
}`

type Fish = {
  x: number
  y: number
  s: number
  len: number
  yaw: number
  phase: number
  family: number
  top: boolean
}
/** Advance the schools along the outside of the cylinder, never in camera space.
 * Only fish near a sight line are submitted, even on the reflected pass. */
export function school(h: Tunnel, clock: { value: number }) {
  const { track, k, scene } = h,
    rng = random(91143)
  const paint = k.own(
    new T.ShaderMaterial({
      uniforms: { time: clock },
      vertexShader: vertex,
      fragmentShader: fragment,
      side: T.DoubleSide
    })
  )
  function shoal(fine: boolean) {
    const fish: Fish[] = []
    function add(x: number, y: number, s: number, len: number, yaw: number, family: number, top = false) {
      fish.push({ x, y, s, len, yaw, phase: rng(), family, top })
    }
    for (let i = 0; i < 15; i++) {
      const s = track.inlet + 8 + 17.86 * i,
        side = [1, -1, 1, 1, -1, -1, 1, 1][i % 8]
      if (fine) {
        const drift = i % 3 === 0
        const yaw = side * (drift ? 2.485 : -0.714)
        add(
          side * (7.06 + 0.42 * rng()),
          2.92 + rng() * 1.34,
          s,
          4.61 + 1.76 * rng(),
          yaw,
          i % 5 === 1 ? 0.19 : 0.41
        )
        if (i % 2 === 0) add(side * 9.36, 5.79 + rng(), s + 4.862, 2.86, yaw + 0.356, 0.674)
        if (i % 2 === 1) add(0.297 * side, 9.61, s + 1.04, 5.76, side * 0.29, 0.478, true)
      } else {
        const fy = 2.331 + 3.22 * rng()
        for (let j = 0; j < 12; j++) {
          add(
            -side * (7.22 + rng() * 4.94),
            fy + sin(j) * 1.264,
            s + 4.643 * cos(j * 3.65) + 0.73 * j,
            0.71 + 1.34 * rng(),
            side * (1.331 + 0.3 * rng()),
            rng() < 0.5 ? 0.21 : 0.85
          )
        }
        for (let j = 0; j < 6; j++)
          add(
            (rng() - 0.5) * 9.5,
            10.94 + 0.86 * rng(),
            s + 9.43 * rng(),
            1.36 + 1.61 * rng(),
            side * 0.14,
            0.82,
            true
          )
      }
    }
    const geo = k.own(nishiki(fine))
    const school = k.own(new T.InstancedMesh(geo, paint, fish.length))
    school.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const traits = new T.InstancedBufferAttribute(new Float32Array(fish.length * 3), 3)
    geo.setAttribute('breed', traits)
    school.frustumCulled = false
    scene.add(school)
    if (!fine) h.mirror.special.push(school)
    const anchor = new T.Object3D()
    return (s: number, heading: number, time: number) => {
      let count = 0
      for (const f of fish) {
        const d = (f.s - s) * heading
        if (d < -16 || d > (fine ? 57 : 43)) continue
        const tick = f.phase * tau + time * (fine ? 0.423 : 0.732)
        const along = f.s + sin(tick) * (fine ? 2.49 : 1.47)
        const x = f.x + cos(tick * 0.76) * (f.top ? 4.65 : 0.327)
        // Each instance starts with its own horizontal frame, independent of
        // which other carp were visible in this frame.
        anchor.rotation.set(0, 0, 0)
        track.put(anchor, along, x, f.y + 0.396 * sin(tick * 0.97))
        anchor.rotateY(f.yaw + 0.18 * sin(tick))
        anchor.rotateZ(0.112 * sin(tick * 0.87))
        anchor.rotateX(f.top ? 0.4 * sin(tick * 0.84) : 0.13 * sin(tick))
        anchor.scale.setScalar(f.len)
        anchor.updateMatrix()
        school.setMatrixAt(count, anchor.matrix)
        traits.setXYZ(count, fine ? 2.48 + f.phase : 4.87 + f.phase * 1.58, f.phase, f.family)
        count++
      }
      school.count = count
      school.visible = !!count
      school.instanceMatrix.needsUpdate = traits.needsUpdate = true
    }
  }
  const close = shoal(true),
    far = shoal(false)
  return (s: number, heading: number, time: number) => {
    close(s, heading, time)
    far(s, heading, time)
  }
}
