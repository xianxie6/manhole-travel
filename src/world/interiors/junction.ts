import * as T from 'three'
import type { ClockUniform } from '../chambers'
import type { Tunnel } from '../tunnel'
import type { City } from '../../game/network'
import { group, pi, tau, mesh, v, type Obj } from '../kit'
import { courses } from '../film/strata'
import { foundry } from '../film/works'
import { colors, grain } from '../wet'
import { hexFlange, skylight, worldVertex } from './assembly'
import { waterfall } from './cascade'

export function bell(s: number) {
  const x = Math.max(0, Math.min(1, (s - 4) / 24))
  return 4.72 + 4.21 * x * x * (3 - 2 * x)
}
function concrete(h: Tunnel) {
  const { k, stage, fog } = h
  return k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        stone: { value: stage.sources.bluestone },
        rust: { value: stage.sources.steel },
        weathering: { value: stage.weathering },
        mist: { value: fog.color }
      },
      vertexShader: worldVertex,
      fragmentShader: `
    varying vec3 world,axis;
    uniform sampler2D stone,rust,weathering;uniform vec3 mist;
    ${grain}
    ${courses}
    void main(){
      float s=-world.z-33.;
      float face=step(.7,1.-abs(axis.z));
      float x=abs(world.x)-4.12;
      float h=world.y-2.71;
      float radius=length(vec2(x,h));
      float angle=atan(x,h);
      vec2 uv=mix(world.xy,vec2(angle*3.76,s),face);
      vec2 tile=fract(uv/vec2(1.72,2.31));
      vec3 pits=texture2D(weathering,uv*vec2(.274,.25)).rgb;
      vec3 streaksMap=texture2D(weathering,uv*vec2(.517,.142)+.622).rgb;
      float join=max(abs(tile.x-.5),abs(tile.y-.5));
      float line=smoothstep(.487,.499,join);
      float lip=smoothstep(.46,.49,join);
      float stain=.246*pits.g+.28*streaksMap.b+.276*streaksMap.g+.198*noise(uv*1.51);
      float grain=pits.r*.62+streaksMap.r*.38;
      float wear=smoothstep(.427,.713,stain);
      float damp=smoothstep(.446,.752,.26*stain+.33*streaksMap.b+.41*pits.b);
      vec3 V=normalize(cameraPosition-world);
      vec3 outward=normalize(axis);
      if(dot(outward,V)<0.)outward=-outward;
      vec3 n=relief(world,outward,.0037*grain+.004*pits.g-.013*line-.004*lip);
      vec3 highlight=reflect(-V,n);
      vec3 base=texture2D(stone,uv*.274).rgb;
      vec3 patina=texture2D(rust,uv*.19).rgb;
      vec3 rock=mix(base*vec3(.87,.875,.88),patina,wear*.766)*(.56+.69*grain);
      float stripe=(1.-smoothstep(.137,.261,abs(h-.81)))*(1.-face);
      vec3 accent=mix(vec3(.013,.101,.167),vec3(.456,.238,.067),step(0.,world.x));
      rock=mix(rock,accent,stripe*(1.-smoothstep(.54,.719,stain))*.89);
      float endLight=exp(-abs(world.y-9.)*.446);
      float seam=exp(-abs(radius-3.67)*1.8);
      float dist=mod(s+3.,6.)-3.;
      float interval=exp(-.418*dist*dist);
      float tube=interval*exp(-.211*pow(abs(abs(uv.x)-5.35),2.));
      vec3 paint=rock*(.23+1.14*endLight+.427*seam+.36*smoothstep(-2.,9.,world.y));
      paint=mix(paint,rock*(.21+.72*interval),face);
      vec3 gold=vec3(.966,.402,.112);
      vec3 flame=mix(vec3(.224,.749,1.),gold,step(0.,world.x));
      paint+=flame*(.41+.78*wear)*(.337*seam*(1.-face)+tube*.541*face);
      float grazing=pow(1.-clamp(dot(V,n),.0,1.),3.);
      float sheen=pow(max(.0,highlight.y),4.)+pow(max(.0,1.-abs(highlight.y-.124)),17.);
      paint*=1.-.23*damp;
      paint+=flame*(.23+.73*damp)*(.053+.186*grazing)*sheen*(.319+interval+seam);
      paint*=1.-.407*exp(-abs(radius-3.82)*4.67)*(1.-face);
      paint*=.56+.44*smoothstep(.08,.83,world.y);
      paint+=vec3(.746,.654,.42)*.26*exp(-abs(uv.x)*.43)*interval*face;
      paint*=1.-line*.564;
      paint*=.56+.84*grain;
      float d=distance(world,cameraPosition);
      paint*=.72+.24*face;
      gl_FragColor=vec4(mix(paint,mist*.21,1.-exp(-d*d*.00054)),1.);
      ${colors}
    }`
    })
  )
}

// Surface meets the branch wall at a real chord. Both channels reach back to
// the decision area, so water and guiding strips point to the same destination.
function raceway(host: Tunnel, p: Obj, x: number, kind: number) {
  const { k, mirror } = host
  const material = k.own(
    new T.ShaderMaterial({
      uniforms: {
        vigour: { value: kind },
        side: { value: Math.sign(x) },
        tex: { value: mirror.target.texture },
        ...mirror.params
      },
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      vertexShader: `
    uniform mat4 reflectionVP;
    uniform float now,vigour,side; varying vec4 projected;varying vec2 st;varying vec3 world;
    ${grain}
    void main(){
     float dist=uv.y*56.-10.;
     float join=smoothstep(-10.,.0,dist);
     vec3 p=position;
     float u=2.*uv.x-1.;
     p.x=u*(1.87+.745*join)-side*2.15*(1.-join);
     p.y=.026+join*.144;
     p.z=-dist;
     st=vec2(p.x,dist);
     float rolling=sin(dist*3.26+now*6.5+.79*sin(p.x*3.25))*.47+noise(st*vec2(1.391,1.33)+vec2(0.,now*3.16));
     p.y+=join*vigour*(.11+.291*rolling);
     vec4 q=modelMatrix*vec4(p,1.);
     world=q.xyz;
     projected=reflectionVP*q;
     gl_Position=projectionMatrix*viewMatrix*q;
    }`,
      fragmentShader: `
    uniform sampler2D tex;uniform bool simple;
    uniform float now,side,vigour; varying vec4 projected;varying vec2 st;varying vec3 world;
    ${grain}
    void main(){
     vec2 q=st+vec2(.092*sin(st.y*.461+now),now*(.42+3.27*vigour));
     float dig=noise(q*1.633);
     float wash=noise(q*vec2(3.74,5.21)+dig*1.86);
     float wave=noise(q*vec2(9.243,17.452)+2.537*wash);
     float white=noise(q*vec2(25.,51.)-now*1.368);
     float mobile=1.-smoothstep(.015,.14,fwidth(st.y));
     white=mix(.48,white,mobile);
     float crest=smoothstep(.431,.76,.31*dig+.28*wash+.29*wave+.12*white);
     float rim=smoothstep(1.67,2.617,abs(st.x));
     vec2 uv=projected.xy/projected.w*.5+.5;
     vec2 perturb=(vec2(dig,wave)-.5)*(vec2(.023,.059)+vec2(.042,.125)*vigour);
     vec3 reflectance=simple?vec3(.071,.135,.161):texture2D(tex,clamp(uv+perturb,.001,.999)).rgb;
     vec3 light=side<0.?vec3(.135,.691,1.):vec3(1.,.411,.098);
     float edge=pow(max(0.,cos(st.y*.795+wash)),9.);
     vec3 river=mix(reflectance,vec3(.012,.099,.137),.089+vigour*.37);
     river+=light*(.027+.452*edge*rim+.083*crest);
     river+=vec3(.788,.916,1.)*vigour*crest*(.37+1.46*rim+.51*white);
     river*=.76+.24*smoothstep(.0,.427,abs(st.y));
     float mask=smoothstep(-10.,-2.,st.y);
     gl_FragColor=vec4(river,mask);
     ${colors}
    }`
    })
  )
  const water = mesh(p, k.own(new T.PlaneGeometry(1, 1, 47, 295)), material, x, 0, 0)
  water.geometry.boundingSphere = new T.Sphere(v(0, 0, -18), 33)
  host.mirror.special.push(water)
  return water
}

type Plate = (parent: Obj, city: City, info: string, dir: number) => T.Group
export function bifurcation(h: Tunnel, g: T.Group, way: [City, City], clock: ClockUniform, sign: Plate) {
  const { ride, track, k, stage } = h
  const end = ride.length + 7,
    level = 3.19
  const face = group(g)
  track.put(face, end, 0, 0)
  const steel = foundry(k, 0x8b918e, stage.weathering)
  const iron = foundry(k, 0x3c4f62, stage.weathering)
  const brass = foundry(k, 0xc98443, stage.weathering)
  const pour = concrete(h)
  const wall = new T.Shape()
  wall.absarc(0, level, 9.19, 0, tau, false)
  for (const x of [-4.12, 4.12]) {
    const hole = new T.Path()
    hole.absarc(x, 2.71, 3.73, 0, tau, true)
    wall.holes.push(hole)
  }
  mesh(face, k.own(new T.ShapeGeometry(wall, 74)), pour, 0, 0, 0.04)
  const lights: T.MeshBasicMaterial[] = []
  for (const [i, city] of way.entries()) {
    const dir = i ? 1 : -1,
      x = dir * 4.12
    const water = ride.twin && ['利马', '蒙得维的亚'].includes(city.name)
    const swift = water && city.name === '利马'
    const lit = k.own(new T.MeshBasicMaterial({ color: i ? 0xff9428 : 0x68deff }))
    lights.push(lit)
    const tube = group(face, x, 2.71, 0)
    k.cyl(tube, pour, 3.755, 3.755, 46, 0, 0, -22.98, 60, true).rotation.x = pi * 0.5
    k.cyl(tube, k.mat(0x071017), 3.81, 3.81, 0.1, 0, 0, -45.95, 40).rotation.x = pi * 0.5
    for (let j = 0; j < 8; j++) {
      const z = -j * 6
      k.ring(tube, j ? iron : brass, 3.774, j ? 0.103 : 0.22, 0, 0, z + 0.132, 54)
      k.ring(tube, steel, 3.644, 0.084, 0, 0, z - 0.151, 48)
      if (!j) k.ring(tube, lit, 3.639, 0.043, 0, 0, 0.314, 72)
      for (const d of [-1, 1]) {
        k.box(tube, iron, 0.39, 0.93, 0.232, d * 3.44, 0.226, z + 0.1)
        k.box(tube, lit, 0.147, 0.588, 0.209, d * 3.415, 0.212, z + 0.211)
        if (j < 4) {
          for (const y of [-0.131, 0.537]) {
            k.box(tube, steel, 0.249, 0.068, 0.214, d * 3.415, y, z + 0.225)
            k.cyl(tube, brass, 0.028, 0.028, 0.066, d * 3.415, y, z + 0.334, 6).rotation.x = pi / 2
          }
          for (const y of [0.039, 0.192, 0.362]) k.box(tube, iron, 0.227, 0.016, 0.028, d * 3.415, y, z + 0.322)
          k.bar(tube, steel, 0.033, v(d * 3.409, 0.231, z), v(d * 3.74, 0.231, z))
        }
        k.box(tube, brass, 0.083, 0.094, 6.05, d * 2.972, -1.912, z - 3)
        k.box(tube, lit, 0.089, 0.055, 6.041, d * 2.911, -1.879, z - 3)
        for (const y of [-1, 1]) {
          k.box(tube, lit, 0.063, 0.139, 0.669, d * 3.315, -0.817 + y * 0.187, z - 2.97).rotation.x = -0.62 * y
        }
      }
      k.box(tube, steel, 1.91, 0.26, 0.442, 0, 3.414, z)
      k.box(tube, k.lit(0xffc681, 2.41), 1.33, 0.137, 0.432, 0, 3.278, z)
      for (const dx of [-0.69, 0.69]) {
        k.box(tube, iron, 0.098, 0.414, 0.461, dx, 3.37, z)
        k.cyl(tube, brass, 0.047, 0.044, 0.092, dx, 3.429, z + 0.215, 6).rotation.x = pi / 2
      }
    }
    for (let j = 0; j < 40; j++) {
      const a = (j * tau) / 40
      const bolt = group(tube, Math.sin(a) * 3.844, Math.cos(a) * 3.844, 0.291)
      k.cyl(bolt, iron, 0.121, 0.12, 0.084, 0, 0, -0.016, 10).rotation.x = pi / 2
      k.cyl(bolt, steel, 0.084, 0.089, 0.128, 0, 0, 0.082, 6).rotation.x = pi / 2
      k.cyl(bolt, brass, 0.051, 0.056, 0.052, 0, 0, 0.147, 8).rotation.x = pi / 2
    }
    const plaque = sign(
      face,
      city,
      water ? (swift ? '急 流' : '缓 流') : city.country + '   /   ' + city.id,
      dir
    )
    plaque.position.set(x, 7.712, 0.61)
    for (const s of [-1, 1]) {
      k.cyl(face, brass, 0.051, 0.051, 2.378, x + s * 1.677, 9.177, 0.61, 9)
      k.box(face, iron, 0.201, 0.199, 0.904, x + s * 1.677, 10.21, 0.237)
    }
    // Backing is dark and solid. The top surface carries the single shared
    // planar reflection and animated, direction-sensitive foaming currents.
    k.box(face, iron, 5.71, 0.39, 46, x, -0.19, -22.9)
    raceway(h, face, x, swift ? 1 : water ? 0.009 : i ? 0.025 : 0.141)
    if (swift) {
      for (const z of [-2.85, -11.09]) {
        const feed = group(face, -7.38, 3.107, z)
        feed.rotation.y = pi / 2
        k.cyl(feed, iron, 0.628, 0.628, 1.903, 0, 0, 0.464, 18, true).rotation.x = pi / 2
        hexFlange(k, feed, iron, brass, 0.654, 1.32, 12)
        waterfall(h, face, v(-5.996, 3.117, z), v(-3.614, 0.33, z + 3.809), 2.597, 0.621, clock, 41 - z)
      }
    }
  }
  for (let j = 0; j < 4; j++) {
    const s = 8 + 6 * j,
      r = bell(s)
    const angle = Math.acos(-3.19 / r)
    const frame = group(g)
    track.put(frame, s, 0, level)
    for (const d of [-1, 1])
      k.ring(frame, steel, r - 0.14, 0.111, 0, 0, d * 0.18, 68, 2 * angle).rotation.z = pi * 0.5 - angle
    k.ring(frame, iron, r - 0.194, 0.209, 0, 0, 0, 68, 2 * angle).rotation.z = pi * 0.5 - angle
    for (let b = 0; b < 29; b++) {
      const a = angle * (b / 14 - 1)
      const lug = group(frame, (r - 0.316) * Math.sin(a), (r - 0.316) * Math.cos(a), 0)
      lug.rotation.z = -a
      k.cyl(lug, brass, 0.079, 0.086, 0.357, 0, 0, 0, 6)
    }
    for (const side of [-1, 1]) {
      const light = group(frame, side * (r - 0.736), 0, 0.063)
      k.box(light, iron, 0.193, 1.24, 0.388, side * 0.29, 0.03, -0.04)
      k.box(light, brass, 0.443, 0.123, 0.224, side * 0.163, 0.518, -0.054)
      k.bar(light, iron, 0.047, v(0, 0.474, 0), v(side * 0.31, 0.269, 0))
      k.cyl(light, k.lit(0xffc375, 4.98), 0.161, 0.164, 0.74, 0, 0, 0, 16)
      k.cyl(light, brass, 0.156, 0.292, 0.142, 0, 0.407, 0, 16)
      k.cyl(light, iron, 0.264, 0.219, 0.118, 0, -0.412, 0, 16)
      for (const y of [-0.236, 0, 0.236]) k.ring(light, iron, 0.192, 0.019, 0, y, 0, 16).rotation.x = pi * 0.5
      for (let i = 0; i < 8; i++) {
        const a = (tau * i) / 8
        k.cyl(light, iron, 0.014, 0.011, 0.794, 0.192 * Math.sin(a), 0, 0.192 * Math.cos(a), 6)
      }
      const p = track.basis(s).xy(side * (r - 0.719), level)
      k.glow(h.scene, '#ff9d36', p.x, p.y, p.z, 3.529, 3.301, 0.86)
    }
  }
  // Transition ferrules take the wall conduits through a service rack
  // before the shaft widens. The final sockets are set into the bulkhead.
  const rack = group(g)
  track.put(rack, 4, 0, level)
  const angle = Math.acos(-level / 4.72)
  k.ring(rack, iron, 4.453, 0.224, 0, 0, 0, 64, angle * 2).rotation.z = pi / 2 - angle
  for (const d of [-1, 1])
    k.ring(rack, steel, 4.392, 0.082, 0, 0, d * 0.173, 64, angle * 2).rotation.z = pi / 2 - angle
  for (const a of [-1.351, -1.25, 1.157, 1.239, 0.627, -0.652]) {
    const R = Math.abs(a) > 0.75 ? 0.165 : 0.246
    const path = Array.from({ length: 16 }, (_, j) => {
      const s = 4 + j * 1.936,
        r = bell(s) - 0.435 - R
      return track.basis(s).xy(r * Math.sin(a), level + r * Math.cos(a))
    })
    k.tube(g, Math.abs(a) > 1.18 ? steel : brass, R, path, 12, 36)
    for (const s of [4.07, 8, 14, 20, 26, end - 0.138]) {
      const r = bell(s) - 0.435 - R
      const clamp = group(g)
      track.put(clamp, s, r * Math.sin(a), level + r * Math.cos(a))
      clamp.rotation.order = 'YXZ'
      clamp.rotation.z = -a
      clamp.rotation.x = Math.atan((bell(s + 0.15) - bell(s - 0.15)) / 0.3)
      k.cyl(clamp, iron, R + 0.071, R + 0.077, 0.231, 0, 0, 0, 14).rotation.x = pi / 2
      k.box(clamp, iron, 0.135, 0.336, 0.171, 0, R + 0.132, 0)
      for (const sign of [-1, 1]) {
        k.cyl(clamp, brass, R + 0.084, R + 0.083, 0.048, 0, 0, sign * 0.101, 16).rotation.x = pi / 2
        k.cyl(clamp, steel, 0.039, 0.043, 0.062, sign * (R + 0.026), 0, 0.128, 6).rotation.x = pi / 2
      }
    }
  }
  // Shared high clerestory, illuminating the approach instead of the labels.
  k.box(face, steel, 4.328, 0.319, 4.11, 0, 11.621, 6.171)
  k.box(face, k.lit(0xe8f5ff, 6.89), 4.081, 0.156, 3.937, 0, 11.426, 6.171)
  for (let j = -3; j <= 3; j++) k.box(face, iron, 0.107, 0.197, 3.933, 0.585 * j, 11.261, 6.171)
  skylight(h, clock, v(0, 11.087, -end + 6.171), v(-3.97, -11.12, 2.29), 3.697, 1.631, 1.67, 46)
  return (selection: number) => {
    for (const i of [0, 1])
      lights[i].color
        .setHex(i ? 0xffa444 : 0x62dfff)
        .multiplyScalar(!selection ? 2.97 : selection === (i ? 1 : -1) ? 5.82 : 0.472)
  }
}
