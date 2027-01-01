import * as T from 'three'
import { Kit, group, v, mesh, pi, tau, triangles, random, drawTex } from '../kit'
import { colors, grain } from '../wet'
import type { SetPiece, Stage } from '../stage'
import { type City, type Well } from '../../game/network'
import { enamel } from './portals'
import { clamp, lerp } from '../../game/travel'
import { ease } from './sculpt'
import { region } from './regions'
import { courses } from './strata'
import { foundry } from './works'
import { blueHour } from './rain'

const { sin, cos } = Math

function dragonfly(k: Kit, scene: T.Scene) {
  const bug = group(scene)
  const wings: T.Group[] = []
  const shell = k.mat(0x11575a, 0.174, 0.71),
    dots = k.lit(0x65ebd9, 1.711),
    black = k.mat(0x16180e, 0.167, 0.58)
  k.ball(bug, shell, 0.021, 0.019, 0.047, 0, 0, 0, 16)
  for (let i = 0; i < 8; i++) {
    k.cyl(bug, shell, 0.009, 0.011, 0.026, 0, 0.007 + i * 0.003, 0.059 + 0.022 * i, 9).rotation.x = 1.423
    k.cyl(bug, dots, 0.011, 0.011, 0.006, 0, 0.009 + i * 0.003, 0.066 + 0.022 * i, 9).rotation.x = 1.42
  }
  const glass = k.own(
    new T.MeshPhysicalMaterial({
      color: 0xe6ffff,
      opacity: 0.46,
      metalness: 0.26,
      roughness: 0.128,
      clearcoat: 0.836,
      emissive: 0x85eeff,
      emissiveIntensity: 0.8,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide
    })
  )
  const rib = k.lit(0x83c5c4, 0.933)
  for (const sign of [-1, 1]) {
    k.ball(bug, black, 0.018, 0.021, 0.022, 0.013 * sign, 0, -0.052)
    k.ball(bug, dots, 0.008, 0.008, 0.011, 0.02 * sign, 0.007, -0.063)
    for (let i = 0; i < 3; i++) {
      const a = v(0, -0.011, -0.033 + i * 0.026),
        b = v(0.031 * sign, -0.028, a.z - 0.016)
      k.bar(bug, black, 0.0021, a, b, 4)
      k.bar(bug, black, 0.0017, b, v(0.011 * sign, -0.052, a.z - 0.023), 4)
    }
    const wing = group(bug, 0, 0.003, 0)
    wings.push(wing)
    for (let j = 0; j < 2; j++) {
      const pane = group(wing, 0, 0, j === 0 ? -0.019 : 0.001)
      pane.rotation.y = sign * (j === 0 ? 0.13 : -0.339)
      k.ball(pane, glass, 0.133, 0.004, 0.027, 0.134 * sign, 0, 0, 19)
      k.tube(
        pane,
        rib,
        0.0018,
        [v(0, 0, 0), v(sign * 0.126, 0.005, -0.025), v(sign * 0.245, 0.003, -0.016), v(sign * 0.262, 0.002, 0)],
        4,
        16
      )
      k.bar(pane, rib, 0.001, v(0, 0.005, 0), v(sign * 0.239, 0.005, 0.009), 5)
      for (let h = 1; h < 8; h++)
        k.bar(
          pane,
          rib,
          0.00083,
          v(0.031 * h * sign, 0.004, -0.02),
          v((0.031 * h + 0.03) * sign, 0.004, 0.017),
          4
        )
    }
    k.batch(wing, false)
  }
  k.glow(bug, '#40fcff', 0, 0, 0, 0.29, 0.21, 0.53)
  return (t: number, at: T.Vector3, rest: number) => {
    const r = 1 - rest
    bug.position.copy(at).add(
      v(
        // Keep the free flight in the gap below the address plate.
        // r is zero for the contact pose on the traveller’s finger.
        0.025 + r * (0.274 + 0.171 * sin(t * 2.43)),
        0.053 + r * (0.093 + 0.113 * cos(t * 3.58)),
        0.013 + r * 0.23 * sin(4.29 * t)
      )
    )
    bug.rotation.set(0.209 * r + 0.088, -0.744 - 0.321 * cos(t * 2.43), 0.217 * r * sin(2.43 * t))
    wings.forEach(
      (a, i) => (a.rotation.z = (i ? 1 : -1) * (0.114 + 0.632 * (0.348 + 0.649 * r) * sin(62.86 * t)))
    )
  }
}

function brickwork(k: Kit, stage: Stage, scene: T.Scene) {
  const lining = group(scene)
  const source = stage.sources
  const granite = k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        tile: { value: source.bluestone },
        wear: { value: source.steel },
        weathering: { value: stage.weathering }
      },
      vertexShader: `varying vec3 pt,orient;
      void main(){
        vec4 p=vec4(position,1.);
        orient=normal;
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
          orient=transpose(inverse(mat3(instanceMatrix)))*normal;
        #endif
        orient=normalize(mat3(modelMatrix)*orient);
        pt=(modelMatrix*p).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
      }`,
      fragmentShader: `
      varying vec3 pt,orient;
      uniform sampler2D tile,wear,weathering;
      ${grain}
      ${courses}
      void main(){
        float a=atan(pt.z,pt.x);
        vec2 uv=vec2(a*2.171,pt.y);
        vec3 grit=texture2D(tile,uv*.23).rgb;
        vec3 oxide=texture2D(wear,uv*.176).rgb;
        vec3 crust=texture2D(weathering,uv*vec2(.491,.5)).rgb;
        vec3 flow=texture2D(weathering,uv*vec2(.726,.296)+.413).rgb;
        vec3 V=normalize(cameraPosition-pt);
        vec3 n=normalize(orient);
        if(dot(V,n)<.0)n=-n;
        float age=noise(uv*1.73)*.41+noise(uv*5.41)*.35+crust.g*.24;
        float dry=.63*crust.b+.37*noise(uv*vec2(14.12,1.564));
        float drip=smoothstep(.421,.832,.66*flow.b+.42*dry+.09*crust.r);
        float moss=smoothstep(.476,.752,age+.162*drip);
        float band=min(abs(pt.y-3.003),abs(mod(pt.y-.819+.561,1.122)-.561));
        float joint=abs(mod(pt.y+.143,.286)-.143);
        float seam=1.-smoothstep(.003,.035,joint);
        float wet=clamp(.093+.225*crust.g+.58*drip+.24*flow.b+.19*seam,0.,.98);
        float height=grit.r*.012+crust.g*.0038+crust.r*.0032+drip*.00081-.0039*seam;
        vec3 N=relief(pt,n,height*(1.-.57*drip));
        vec3 R=reflect(-V,N);
        float strata=.611*crust.r+.24*flow.r+.149*age;
        vec3 stone=vec3(.073,.092,.104)+grit*.486+oxide*.275;
        stone*=.515+.93*strata;
        stone=mix(stone,vec3(.033,.073,.029)*(.36+.91*dry),moss*.813);
        stone*=1.-.367*wet-.359*seam;
        float high=smoothstep(-.74,3.51,pt.y);
        float key=pow(high,2.77);
        float k=pow(max(.0,dot(normalize(pt.xz),normalize(vec2(.51,-.81)))),2.1);
        float lip=.613+.54*max(0.,N.y);
        vec3 sky=vec3(.443,.704,1.);
        vec3 rgb=stone*lip*(vec3(.116,.181,.258)+key*sky*3.76*(.51+wet)*(.256+k));
        float top=pow(max(.0,R.y),6.)*.25;
        float streak=pow(max(.0,1.-abs(R.y-.84)),16.)*.091;
        float fresnel=pow(1.-clamp(dot(N,V),0.,1.),4.);
        rgb+=sky*wet*(top+streak+fresnel*.18)*(.333+key)*(.337+.731*strata);
        vec3 bulb=vec3(-1.694,1.413,-.664)-pt;
        float d2=dot(bulb,bulb);
        float lambert=max(0.,dot(N,normalize(bulb)));
        float spec=pow(max(.0,dot(R,normalize(bulb))),27.);
        rgb+=vec3(.99,.437,.118)*(.061*lambert+.027+spec*.319*wet)/(.23+d2*1.09);
        float shade=1.-.418*exp(-abs(band-.019)*11.3);
        // Brackets and rails darken the brick directly behind them.
        float shadow=exp(-abs(abs(pt.x)-.371)*9.6)*smoothstep(1.6,2.,-pt.z);
        rgb*=shade*(1.-.48*shadow);
        gl_FragColor=vec4(rgb,1.);
        ${colors}
      }`
    })
  )
  const joints = k.mat(0x171719, 0.79, 0.13),
    rng = random(9357)
  const wall = k.cyl(lining, joints, 2.308, 2.308, 8.012, 0, -0.812, 0, 76, true)
  wall.material.side = T.BackSide
  const each = 24
  for (let i = -8; i < 12; i++) {
    for (let j = 0; j < each; j++) {
      const a = ((j + 0.5 * (i % 2)) * tau) / each
      const r = 2.246 + 0.029 * rng()
      const block = k.box(
        lining,
        granite,
        0.579,
        0.274,
        0.172,
        r * sin(a),
        0.286 * i - 0.148,
        r * cos(a),
        0.022
      )
      block.rotation.y = a
    }
  }
  // Bake the instancing explicitly for custom materials.
  const chunks = lining.children.filter((n): n is T.Mesh => n instanceof T.Mesh && n !== wall)
  const bricks = k.own(new T.InstancedMesh(chunks[0].geometry, granite, chunks.length))
  chunks.forEach((o, i) => {
    o.updateMatrix()
    bricks.setMatrixAt(i, o.matrix)
    o.removeFromParent()
  })
  lining.add(bricks)
  k.ring(lining, stage.paint.iron, 2.19, 0.151, 0, 3.118, 0, 96).rotation.x = pi / 2
  return lining
}

function* trailing(k: Kit, scene: T.Scene) {
  const leaves = group(scene)
  const stem = k.mat(0x342c15, 0.77, 0.04),
    rng = random(8045)
  const points: number[] = [],
    idx: number[] = [],
    tints: number[] = []
  const tones = [0x485e19, 0x728b1b, 0x375e27, 0x42651a, 0x255129, 0x45791c, 0x929c23].map(
    (n) => new T.Color(n)
  )
  for (let i = 0; i < 127; i++) {
    if (i && i % 32 === 0) yield
    const a = i * 2.399
    const gap = Math.abs(sin(a * 0.5 - pi * 0.5))
    if (gap < 0.196 && rng() > 0.131) continue
    if (sin(a) > 0.298 && sin(a) < 0.925 && cos(a) < -0.267) continue
    // Leave the low portrait camera a window under the trailing plants.
    // Keep the random stream stable so the far wall foliage stays identical.
    const foreground = cos(a) > 0.43 && sin(a) > -0.19 && sin(a) < 0.83
    const n = 4 + Math.floor((gap < 0.21 ? 4 : 32) * rng() ** 2)
    const at: T.Vector3[] = []
    for (let j = 0; j <= n; j++) {
      const r = 1.774 + 0.234 * sin(0.0145 * j + i * 1.67) - 0.193 * Math.exp(-j * 0.38)
      const b = a + 0.061 * sin(j * 0.287 + 2.33 * i)
      const q = v(r * sin(b), 3.476 - j * 0.119 + 0.221 * sin(i * 5.473), r * cos(b))
      at.push(q)
      for (let sign of [-1, 1]) {
        const dx = 0.088 + 0.13 * rng()
        const size = dx * (0.168 + rng() * 0.204)
        const d = b + 0.971 * sign + 0.63 * rng()
        const tip = q.clone().add(v(-dx * sin(d), -0.049 - rng() * 0.169, -dx * cos(d)))
        const side = v(cos(d), rng() - 0.58, -sin(d))
        const n0 = points.length / 3
        const col = tones[Math.floor(rng() * tones.length)]
        if (foreground && j > 10) continue
        for (let l = 0; l <= 6; l++) {
          const u = l / 6
          const center = q.clone().lerp(tip, u)
          center.y += 0.046 * sin(u * pi)
          const width = size * sin(Math.pow(u, 0.721) * pi) ** 0.761
          for (const s of [-1, 0, 1]) {
            const leaf = center.clone().addScaledVector(side, s * width)
            if (s) leaf.y -= width * 0.34
            points.push(...leaf.toArray())
            const tint = 0.426 + 0.661 * u + (s === 0 ? 0.274 : 0.081 * s)
            tints.push(col.r * tint, col.g * tint, col.b * tint)
          }
          if (l) {
            const a = n0 + 3 * l
            idx.push(a - 3, a, a + 1, a + 1, a - 2, a - 3, a - 2, a + 1, a + 2, a + 2, a - 1, a - 2)
          }
        }
      }
    }
    if (foreground) at.splice(11)
    k.tube(leaves, stem, 0.006, at, 5, at.length * 2)
  }
  yield
  k.batch(leaves, false)
  const geo = k.own(triangles(points, undefined, idx))
  geo.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  const leaf = k.own(
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.49, metalness: 0.092, side: T.DoubleSide })
  )
  const wind = { value: 0 }
  leaf.onBeforeCompile = (s) => {
    s.uniforms.wind = wind
    s.vertexShader =
      'uniform float wind;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      transformed.x+=.014*sin(1.274*wind+position.y*3.44+position.z*1.79);
      transformed.y+=.006*sin(1.937*wind+position.z*4.31);`
      )
  }
  mesh(leaves, geo, leaf)
  return wind
}

function fittings(k: Kit, scene: T.Scene, stage: Stage, well: Well, city: City) {
  const g = group(scene)
  const mat = stage.paint
  const iron = foundry(k, 0x63584a, stage.weathering, 1.14, 0.68)
  const rust = foundry(k, 0x8e5629, stage.weathering, 1.03, 0.72)
  const chrome = foundry(k, 0x939eaa, stage.weathering, 0.842, 0.36)
  for (let s of [-1, 1]) {
    k.cyl(g, iron, 0.055, 0.055, 7.2, s * 0.373, -0.233, -1.814, 21)
    for (let i = -2; i <= 4; i++) {
      k.cyl(g, rust, 0.068, 0.07, 0.076, s * 0.373, 0.17 + i * 0.69, -1.814, 18)
      k.bar(g, iron, 0.047, v(s * 0.373, 0.17 + i * 0.69, -1.814), v(s * 0.395, 0.17 + i * 0.69, -2.16))
    }
  }
  for (let i = -9; i <= 12; i++) {
    const height = 0.207 + i * 0.272
    k.bar(g, chrome, 0.036, v(-0.42, height, -1.812), v(0.42, height, -1.812), 16)
  }
  for (const y of [-1.43, -0.306, 0.819, 1.939, 3.003]) {
    k.ring(g, iron, 2.107, 0.039, 0, y, 0, 72).rotation.x = pi / 2
    for (let a = 0; a < 23; a++) {
      const t = (a * tau) / 23
      const bracket = group(g, 2.081 * sin(t), y, 2.081 * cos(t))
      bracket.rotation.y = t
      k.box(bracket, rust, 0.112, 0.215, 0.072, 0, 0, 0, 0.016)
      for (const h of [-0.074, 0.074])
        k.cyl(bracket, iron, 0.022, 0.023, 0.026, 0, h, -0.042, 6).rotation.x = pi / 2
    }
  }
  for (const a of [-0.892, -0.748, 1.122, 1.454, 1.577, 2.659]) {
    const x = sin(a) * 1.936,
      z = -cos(a) * 1.936,
      r = 0.087 + 0.032 * sin(a * 5.14)
    k.cyl(g, iron, r, r, 6.815, x, -0.214, z)
    for (let j = -4; j <= 4; j++) {
      const h = j * 0.664 + 0.223 * cos(a)
      k.cyl(g, rust, r + 0.022, r + 0.022, 0.174, x, h, z, 18)
      k.cyl(g, chrome, r + 0.032, r + 0.032, 0.035, x, h - 0.041, z, 18)
      if (j % 2 === 0) k.bar(g, iron, 0.033, v(x, h, z), v(x * 1.134, h, z * 1.134))
    }
  }
  // A caged utility lamp at the position of the warm pool on the bricks.
  const cage = group(g, -1.694, 1.413, -0.664)
  k.bar(cage, iron, 0.032, v(-0.389, 0.183, -0.16), v(0, 0.183, 0))
  k.cyl(cage, k.lit(0xffcb87, 4.77), 0.078, 0.082, 0.274, 0, 0, 0, 14)
  for (const side of [-1, 1]) {
    k.cyl(cage, iron, 0.116, 0.12, 0.061, 0, side * 0.151, 0, 14)
    k.ring(cage, rust, 0.096, 0.009, 0, side * 0.066, 0, 16).rotation.x = pi / 2
  }
  for (let j = 0; j < 8; j++)
    k.cyl(cage, iron, 0.007, 0.006, 0.316, 0.099 * sin((tau * j) / 8), 0, 0.099 * cos((tau * j) / 8), 5)
  k.glow(scene, '#ffbf59', -1.613, 1.41, -0.577, 0.773, 0.809, 0.329)
  const wheel = group(g, -1.154, 1.527, -1.114)
  wheel.rotation.y = 0.418
  k.cyl(wheel, iron, 0.152, 0.157, 0.091, 0, 0, -0.246, 20).rotation.x = pi / 2
  k.cyl(wheel, rust, 0.137, 0.143, 0.041, 0, 0, -0.193, 20).rotation.x = pi / 2
  k.cyl(wheel, chrome, 0.089, 0.109, 0.099, 0, 0, -0.135, 12).rotation.x = pi / 2
  for (let j = 0; j < 8; j++) {
    const a = (tau * j) / 8
    k.cyl(wheel, chrome, 0.012, 0.015, 0.053, 0.117 * sin(a), 0.117 * cos(a), -0.184, 6).rotation.x = pi / 2
  }
  k.cyl(wheel, iron, 0.051, 0.042, 0.48, 0, 0, -0.144).rotation.x = pi * 0.5
  k.ring(wheel, rust, 0.244, 0.029, 0, 0, 0.024, 44)
  k.cyl(wheel, mat.aged, 0.041, 0.053, 0.06, 0, 0, 0.118, 6).rotation.x = pi * 0.5
  for (let j = 0; j < 6; j++)
    k.bar(wheel, rust, 0.018, v(0, 0, 0.064), v(0.24 * sin((j * pi) / 3), 0.24 * cos((j * pi) / 3), 0.024))
  k.batch(g, false)
  const stamp = group(scene, 1.142, 1.817, -1.3)
  stamp.rotation.y = -0.21
  k.box(stamp, iron, 0.908, 0.481, 0.056, 0, 0, 0, 0.031)
  const plaque = k.own(
    drawTex(768, 384, (ctx, w, h) => {
      ctx.fillStyle = '#112d31'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#efc36f'
      ctx.lineWidth = 6
      ctx.strokeRect(13, 13, w - 26, h - 26)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#ffcd77'
      ctx.font = '600 49px "PingFang SC","Microsoft YaHei",sans-serif'
      ctx.fillText(city.country + '  ·  ' + city.lids[well], 384, 85, 584)
      ctx.fillStyle = '#fff0bf'
      ctx.font = 'bold 118px "Songti SC","PingFang SC",serif'
      ctx.fillText(city.name.length <= 3 ? [...city.name].join(' ') : city.name, 384, 218, 680)
      ctx.font = 'bold 57px "DIN Alternate",sans-serif'
      ctx.fillText(city.en.toUpperCase() + '   /   ' + well, 384, 305, 684)
    })
  )
  k.plane(
    stamp,
    k.own(
      new T.MeshStandardMaterial({
        map: plaque,
        emissiveMap: plaque,
        emissive: 0xffc076,
        emissiveIntensity: 0.57
      })
    ),
    0.865,
    0.437,
    0,
    0,
    0.032
  )
  for (let s of [-1, 1])
    for (let r of [-1, 1]) {
      k.cyl(stamp, mat.aged, 0.016, 0.019, 0.027, s * 0.385, r * 0.172, 0.04, 6).rotation.x = pi * 0.5
    }
  // Keep the mounting feet behind the enamel in both portrait and landscape.
  for (const side of [-1, 1]) {
    k.cyl(stamp, iron, 0.028, 0.036, 0.842, 0.285 * side, 0, -0.435, 10).rotation.x = pi / 2
    k.box(stamp, rust, 0.126, 0.34, 0.038, 0.285 * side, 0, -0.049)
  }
  k.batch(stamp, false)
  return stamp
}

function lumens(k: Kit, scene: T.Scene) {
  const rng = random(2178)
  const data: number[] = [],
    as: number[] = [],
    elements: number[] = []
  for (let i = 0; i < 34; i++) {
    const x = -0.81 + rng() * 1.85,
      z = 0.45 - 0.71 * rng()
    const w = i === 0 ? 1.549 : rng() ** 3 * 0.22 + 0.031
    for (let j = 0; j <= 8; j++) {
      const a = j * pi * 0.25
      const id = data.length / 3
      for (const p of [0, 1]) {
        const r = w * (p ? 1.86 : 1)
        data.push(x * 1.14 + r * sin(a) + p * 0.264, 3.48 - p * 5.37, z + r * cos(a) - p * 2.835)
        as.push(p, i === 0 ? 0.044 : 0.0147)
      }
      if (j) elements.push(id - 2, id - 1, id, id - 1, id + 1, id)
    }
  }
  const t = { value: 0 }
  const rays = k.own(
    new T.ShaderMaterial({
      uniforms: { time: t },
      transparent: true,
      side: T.DoubleSide,
      forceSinglePass: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 st;varying vec3 dust;
    void main(){st=uv;dust=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float time;varying vec2 st;varying vec3 dust;
    ${grain}
    void main(){
      float q=noise(dust.xy*4.6+vec2(0.,time*.484));
      float amount=st.y*(.74+.427*q)*pow(max(0.,1.-st.x),2.46);
      gl_FragColor=vec4(.68,.87,1.28,amount);
      ${colors}
    }`
    })
  )
  mesh(scene, k.own(triangles(data, as, elements)), rays)
  const points: number[] = []
  for (let i = 0; i < 788; i++) points.push(rng(), rng(), rng())
  const drops = k.own(new T.BufferGeometry())
  drops.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const sparkle = new T.Points(
    drops,
    k.own(
      new T.ShaderMaterial({
        uniforms: { time: t },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `uniform float time; varying float shine;
    void main(){
      float y=fract(position.y+time*(.041+position.z*position.z*.27));
      vec3 p=vec3((position.x-.5)*3.98+.04*sin(2.1*time+position.y*15.),3.74-5.17*y,position.z*3.447-2.038);
      vec4 q=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*q;
      gl_PointSize=clamp((3.+6.*position.x)/max(.211,-q.z),1.,28.);
      shine=(1.-y*.86)*(.147+.76*pow(position.y,4.))*smoothstep(.08,.644,-q.z);
    }`,
        fragmentShader: `varying float shine;
    void main(){
      vec2 p=gl_PointCoord-.5;
      gl_FragColor=vec4(.761,.89,1.,shine*exp(-15.*dot(p,p)));
      ${colors}
    }`
      })
    )
  )
  sparkle.frustumCulled = false
  scene.add(sparkle)
  return t
}

// The enamel arrows are bolted to the riser. The well plaque on the other
// side of the ladder always identifies the current city, never a destination.
function directionSigns(k: Kit, scene: T.Scene, city: City, pair: [City, City]) {
  const mount = group(scene)
  const metal = k.mat(0x785038, 0.41, 0.59)
  const bolt = k.mat(0xc09050, 0.31, 0.72)
  for (const x of [-0.33, 0.33]) {
    k.box(mount, metal, 0.037, 0.79, 0.043, x, 0, -0.046)
    k.cyl(mount, metal, 0.016, 0.018, 0.66, x, 0.69, -0.053, 10)
    k.cyl(mount, bolt, 0.028, 0.028, 0.062, x, 0.375, -0.053, 10)
    k.bar(mount, metal, 0.023, v(x, 1, -0.053), v(x, 1, -0.69))
  }
  const signs = pair.map((dest, i) => {
    const y = i === 0 ? 0.174 : -0.174
    const make = (d: City) => enamel(k, d.name, i === 1, city.area === d.area ? '' : d.country)
    const ink = k.own(new T.MeshBasicMaterial({ map: make(dest), color: 0xf4eace }))
    k.box(mount, metal, 1.04, 0.332, 0.05, 0, y, -0.009, 0.016)
    const face = k.plane(mount, ink, 1.012, 0.311, 0, y, 0.018)
    for (const x of [-0.461, 0.461]) k.cyl(mount, bolt, 0.014, 0.015, 0.015, x, y, 0.023, 8).rotation.x = pi / 2
    return {
      face,
      set(d: City) {
        if (dest === d) return
        dest = d
        ink.map?.dispose()
        ink.map = make(d)
      },
      highlight(on: boolean) {
        ink.color.setScalar(on ? 1.58 : 1.21)
      }
    }
  })
  return { mount, signs }
}
export class Landing implements SetPiece {
  readonly k = new Kit()
  readonly scene = new T.Scene()
  readonly optics = { blur: 3.036, focus: 2.6, exposure: 1.121, shadows: true, occlusion: 0.78 }
  private fly!: ReturnType<typeof dragonfly>
  private wind!: { value: number }
  private plate!: ReturnType<typeof fittings>
  private arrows?: ReturnType<typeof directionSigns>
  private motes!: ReturnType<typeof lumens>
  private t = 0
  private sun = new T.DirectionalLight(0xffdf9d, 2.33)
  private constructor(
    public stage: Stage,
    readonly city: City,
    readonly well: Well
  ) {}

  directions(pair: [City, City]) {
    if (this.well !== 'A') return
    this.arrows ??= directionSigns(this.k, this.scene, this.city, pair)
    this.arrows.signs.forEach((sign, i) => sign.set(pair[i]))
  }

  project(actions: NodeListOf<HTMLElement>) {
    if (!this.arrows || !actions.length) return
    const cam = this.stage.camera
    this.arrows.signs.forEach(({ face, highlight }, i) => {
      const el = actions[i]
      if (!el) return
      const middle = v(0, 0, 0).applyMatrix4(face.matrixWorld).project(cam)
      const left = v(-0.5, 0, 0).applyMatrix4(face.matrixWorld).project(cam)
      const right = v(0.5, 0, 0).applyMatrix4(face.matrixWorld).project(cam)
      const top = v(0, 0.5, 0).applyMatrix4(face.matrixWorld).project(cam)
      // The camera sways even when parked. Snap tiny shifts so a pointer can
      // rest on a sign and so hover does not cause continuous subpixel layout.
      const px = (a: number) => Math.round(a) + 'px'
      el.style.left = px(((1 + middle.x) * innerWidth) / 2)
      el.style.top = px(((1 - middle.y) * innerHeight) / 2)
      el.style.width = px((Math.abs(right.x - left.x) * innerWidth) / 2)
      el.style.height = px(Math.abs(top.y - middle.y) * innerHeight * 0.98)
      el.style.rotate =
        Math.round((Math.atan2((left.y - right.y) / cam.aspect, right.x - left.x) * 180) / pi) + 'deg'
      highlight(el.matches(':hover'))
    })
  }

  // When the player detours, closing this generator releases even a partially
  // built landing. No caller ever receives an unfinished set.
  static *prepare(stage: Stage, well: Well, city: City) {
    const landing = new Landing(stage, city, well)
    let complete = false
    try {
      yield* landing.populate(well, city)
      complete = true
      return landing
    } finally {
      if (!complete) landing.dispose()
    }
  }
  static create(stage: Stage, well: Well, city: City) {
    const steps = Landing.prepare(stage, well, city)
    let step = steps.next()
    while (!step.done) step = steps.next()
    return step.value
  }
  private *populate(well: Well, city: City) {
    const { k, scene, sun, stage } = this
    blueHour(scene, stage, k)
    brickwork(k, stage, scene)
    yield
    this.plate = fittings(k, scene, stage, well, city)
    this.fly = dragonfly(k, scene)
    yield
    this.wind = yield* trailing(k, scene)
    this.motes = lumens(k, scene)
    const fill = new T.PointLight(0xffb056, 5.69, 5.78)
    fill.position.set(-1.396, 1.446, -0.379)
    const bounce = new T.PointLight(0x8eccff, 2.84, 5)
    bounce.position.set(0.877, 1.824, 0.999)
    const top = new T.PointLight(0xc4e9ff, 9.92, 5.12)
    if (city.name === '杭州') {
      top.color.set(0xffe0ab)
      bounce.color.set(0x5ee4d5)
      fill.color.set(0xf0793e)
      sun.color.set(0xffb876)
      sun.intensity = 3.1
    }
    if (!['杭州', '苏州'].includes(city.name)) {
      const local = region(city)
      top.color.set(local.sky)
      bounce.color.set(local.sky)
      fill.color.set(local.glow)
      sun.color.set(local.sky).lerp(new T.Color(0xffdaac), 0.55)
      if (city.name === '蒙特利尔') {
        top.color.set(0x66dcff)
        fill.color.set(0x9784ff)
      }
      if (city.name === '马拉喀什') {
        sun.color.set(0xffb953)
        top.color.set(0xffdd83)
      }
    }
    top.position.set(0.711, 2.791, -1.016)
    const key = new T.PointLight(0xffc979, 1.49, 2.87)
    key.position.set(1.417, 1.447, -1.311)
    sun.position.set(0.054, 5.76, -2.361)
    sun.target.position.set(0, 0.567, -1.477)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, {
      left: -2.6,
      right: 2.6,
      top: 2.59,
      bottom: -2.59,
      near: 0.22,
      far: 9.38
    })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias = 0.005
    sun.shadow.bias = -0.00019
    sun.shadow.mapSize.set(1024, 1024)
    scene.add(fill, bounce, top, key, sun, sun.target, new T.HemisphereLight(0xc3e6ff, 0x6e4126, 0.677))
  }
  update(dt: number) {
    const { stage } = this,
      { camera: cam, mole } = stage
    const t = (this.t += dt)
    this.wind.value = this.motes.value = t
    this.scene.environmentIntensity = 0.181
    const reach = 0.5 + 0.5 * sin(t * 1.246 - 0.744)
    mole.root.position.set(0.018, 0.056, -1.424)
    mole.root.rotation.y = -0.032
    const finger = mole.ladder(t, reach)
    this.fly(t, finger, ease(0.41, 0.91, reach))
    const mobile = clamp((1.49 - cam.aspect) / 0.93, 0, 1)
    const push = stage.settings.gentle ? 1 : ease(0, 1.7, t)
    const sway = stage.settings.gentle ? 0 : 0.097 * sin(0.536 * t)
    cam.position.set(
      lerp(0.449, 0.755, push) + sway,
      0.329 + 0.044 * push,
      1.347 - 0.416 * push + 0.446 * mobile
    )
    const target = v(0.077 + 0.165 * mobile, 1.495 + 0.031 * reach - mobile * 0.278, -1.414)
    this.plate.position.set(1.142 - 0.34 * mobile, 1.842 + 0.255 * mobile, -1.3 - 0.36 * mobile)
    this.plate.scale.setScalar(1 - 0.271 * mobile)
    if (this.arrows) {
      const { mount } = this.arrows
      mount.position.set(-0.83 + 0.77 * mobile, 2.32 + 0.3 * mobile, -1.111 - 0.554 * mobile)
      mount.rotation.set(0.15, 0.45 - 0.25 * mobile, 0)
      mount.scale.setScalar(0.94 - 0.21 * mobile)
    }
    cam.lookAt(target)
    cam.fov = 51.37 + mobile * 13 + 2 * (1 - push)
    this.optics.focus = cam.position.distanceTo(target) - 0.115
  }
  reflective(r: T.WebGLRenderer) {
    r.shadowMap.needsUpdate = true
  }
  dispose() {
    this.sun.shadow.dispose()
    this.k.dispose()
    this.scene.clear()
  }
}
