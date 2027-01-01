import * as T from 'three'
import { Kit, v, random, hash, type NumberField, type SceneMaps } from './construction'

export function sky(k: Kit, scene: T.Scene, maps: SceneMaps, city = false) {
  // Sun and skyline live at optical infinity. Use a directional background so
  // changing focal length, roll and heading all share one perspective.
  const material = k.own(
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { mapTex: { value: city ? maps['bund-air'] : maps.estuaries } },
      vertexShader: `
      varying vec3 ray;
      void main(){
        vec2 p=(position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        ray=vec3(p,-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`,
      fragmentShader: `
      varying vec3 ray;
      uniform sampler2D mapTex;
      void main(){
        vec3 r=normalize(ray);
        vec2 tc=${
          city
            ? 'vec2(.198+atan(r.x,-r.z)*.356,.118+asin(r.y)*.772)'
            : 'vec2(.5)+vec2(.477,.846)*r.xy/max(.1,-r.z)'
        };
        float s=2.*(max(tc.x-1.,0.)+min(tc.x,0.));
        float m=tc.x-s;
        vec3 sky=texture2D(mapTex,vec2(m,clamp(tc.y+s*(.08+.445*m),.001,.999))).rgb;
        float w=max(smoothstep(.54,.97,abs(tc.x-.5)),smoothstep(.49,.6,abs(tc.y-.5)));
        float a=smoothstep(-.02,.249,r.y);
        vec3 color=${city ? 'mix(vec3(.31,.375,.49),vec3(.31,.443,.61),a)' : 'mix(vec3(.217,.343,.488),vec3(.004,.015,.049),a)'};
        sky=mix(sky,color,w*.989);
        ${
          city
            ? `
        // The camera rises above the horizon line in the sky photograph.
        // Replace its lower strip with the same scattering as the distant lots.
        vec3 vapour=mix(vec3(.361,.449,.586),vec3(.743,.579,.516),smoothstep(-.67,.537,-r.x+.49));
        float edge=1.-smoothstep(-.082,.071,r.y);
        sky=mix(sky,vapour,.94*edge);
        float light=max(.0,dot(r,normalize(vec3(.289,.173,-.943))));
        sky+=vec3(.21,.118,.053)*pow(light,12.)+vec3(.391,.224,.091)*pow(light,97.);
        sky+=vec3(.614,.539,.432)*pow(light,1399.);
        sky+=vec3(1.,.86,.61)*smoothstep(.999892,.999965,light);
        `
            : ''
        }
        gl_FragColor=vec4(sky,1.);
      }`
    })
  )
  const quad = new T.Mesh(k.own(new T.PlaneGeometry(2, 2)), material)
  quad.frustumCulled = false
  quad.renderOrder = -22
  scene.add(quad)
}

// Separate banks at many depths, sampled in world space. No foreground clouds
// stuck to the screen when the camera rolls under a bridge.
export function vapour(k: Kit, scene: T.Scene, time: NumberField, city = false) {
  const rng = random(45416)
  const rows: number[][] = []
  if (!city) {
    for (let i = 0; i < 88; i++) {
      const z = 20 + 151 * rng()
      rows.push([
        (rng() - 0.34) * z * 1.9,
        -z * (0.206 + rng() * 0.5) - 7.6,
        -z,
        8 + z * 0.37,
        z * (0.088 + rng() * 0.09),
        rng() * 0.54 + 0.34
      ])
    }
    for (let i = 0; i < 26; i++)
      rows.push([
        rng() * 355 - 112,
        -4 - 46 * rng(),
        -220 - 186 * rng(),
        47 + 117 * rng(),
        15 + 43 * rng(),
        0.42 + rng() * 0.36
      ])
  } else {
    for (let i = 0; i < 17; i++) {
      const s = i % 2 ? 1 : -1
      rows.push([
        s * (333 + rng() * 410),
        126 + rng() * 272,
        298 - rng() * 1642,
        229 + 413 * rng(),
        44 + 98 * rng(),
        0.22 + rng() * 0.45
      ])
    }
  }
  const geo = k.own(new T.InstancedBufferGeometry())
  const quad = new T.PlaneGeometry(1, 1)
  geo.setAttribute('position', quad.getAttribute('position'))
  geo.setIndex(quad.getIndex())
  geo.setAttribute(
    'bank',
    new T.InstancedBufferAttribute(new Float32Array(rows.flatMap((r) => r.slice(0, 3))), 3)
  )
  geo.setAttribute(
    'wh',
    new T.InstancedBufferAttribute(new Float32Array(rows.flatMap((r) => r.slice(3, 6))), 3)
  )
  geo.instanceCount = rows.length
  const mat = k.own(
    new T.ShaderMaterial({
      uniforms: { time },
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      vertexShader: `
    attribute vec3 bank,wh;
    uniform float time;
    varying vec2 uv2d;
    varying float strength,seed;
    void main(){
      vec3 w=bank;
      seed=fract(bank.x*.127);
      w.x+=sin(time*.066+seed*6.28)*wh.x*.059;
      vec4 p=modelViewMatrix*vec4(w,1.);
      p.xy+=position.xy*wh.xy;
      uv2d=position.xy;
      strength=wh.z*smoothstep(0.,wh.x*.48,-p.z);
      gl_Position=projectionMatrix*p;
    }`,
      fragmentShader: `
    varying vec2 uv2d;
    varying float strength,seed;
    uniform float time;
    ${hash}
    void main(){
      vec2 p=uv2d*vec2(5.73,2.21)+24.*seed;
      float h=fbm(p+vec2(.012*time,.018*time));
      float dd=length(uv2d+vec2(.114,.116)*(h-.5));
      float d=clamp(1.-dd*2.,0.,1.);
      float n=fbm(p*3.52+2.71*h);
      float a=smoothstep(.031,.61,d*(.36+.9*h+1.15*(n-.5)));
      vec3 c=mix(vec3(.292,.396,.529),vec3(.907,.91,.932),clamp(h*.46+n*.47+uv2d.y*.85,.0,1.));
      gl_FragColor=vec4(c,a*strength);
    }`
    })
  )
  const field = new T.Mesh(geo, mat)
  field.renderOrder = 6
  field.frustumCulled = false
  scene.add(field)
}

export const terminal = v(545, 151, -948)
export function pin(p: T.Vector3, camera: T.PerspectiveCamera) {
  const pt = p.clone().project(camera)
  return { x: (pt.x + 1) / 2, y: (1 - pt.y) / 2 }
}
