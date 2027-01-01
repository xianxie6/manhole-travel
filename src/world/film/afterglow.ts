import * as T from 'three'
import { Kit, mesh, v, tau, random, triangles } from '../kit'
import type { Stage } from '../stage'
import { grain, colors } from '../wet'

// One world-space vector aligns the disc, the reflected glitter, the mist
// between ridges and the amber rim along the backs of leaves.
export const sunset = v(0.81, 0.147, -0.568).normalize()
const { cos, sin, pow } = Math
export function evening(scene: T.Scene, stage: Stage, k: Kit) {
  const sky = mesh(
    scene,
    k.own(new T.SphereGeometry(269, 48, 26)),
    k.own(
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { clouds: { value: stage.sources.evening }, sun: { value: sunset } },
        vertexShader: `varying vec3 dir;
    void main(){
      dir=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
        fragmentShader: `
      varying vec3 dir;
      uniform sampler2D clouds;
      uniform vec3 sun;
      ${grain}
      void main(){
        vec3 n=normalize(dir);
        vec2 uv=vec2(atan(n.z,n.x)*.159155+.5,.548+asin(clamp(n.y,-.999,.999))*.356);
        vec3 cumulus=texture2D(clouds,uv).rgb;
        vec2 c=n.xz/max(.071,n.y+.044);
        float f=noise(c*1.2)*.56+noise(c*2.7)*.27+noise(c*6.2)*.12+noise(c*13.7)*.05;
        float range=length((sun-n)*vec3(.94,1.,.94));
        float hot=exp(-range*2.76);
        float height=max(.0,n.y);
        float light=dot(cumulus,vec3(.36,.42,.22));
        float spread=pow(1.-smoothstep(.03,.413,height),1.66);
        vec3 zenith=mix(vec3(.144,.41,.76),vec3(.018,.107,.302),smoothstep(.23,.77,height));
        vec3 lavender=mix(vec3(.84,.509,.451),vec3(1.55,.619,.232),hot);
        vec3 air=mix(zenith,lavender,spread);
        float streak=smoothstep(.32,.71,.4*f+.6*light);
        vec3 edge=mix(vec3(1.2,.653,.407),vec3(.57,.63,.815),smoothstep(.13,.49,height));
        edge*=.48+1.1*light;
        air=mix(air,edge,streak*.84);
        air+=vec3(1.,.434,.113)*hot*(.57+1.1*streak+.57*light);
        air+=vec3(1.,.392,.143)*exp(-abs(n.y-.065)*14.)*.363;
        air+=vec3(1.,.478,.159)*exp(-range*12.)*2.21;
        air+=vec3(1.,.75,.431)*(1.-smoothstep(.026,.028,range))*12.;
        air+=vec3(1.,.407,.157)*exp(-range*54.)*3.;
        gl_FragColor=vec4(air,1.);
        ${colors}
      }`
      })
    )
  )
  sky.renderOrder = -6
  scene.background = null
  const rng = random(67)
  // Four distinct, irregular mountain chains, each with its own foothills.
  // The different parallax at the two wells keeps them from looking like a skybox.
  for (let band = 0; band < 4; band++) {
    const pos: number[] = [],
      idx: number[] = []
    const size = 184 - band * 26,
      n = 976,
      m = 13
    for (let i = 0; i <= n; i++) {
      const a = (tau * i) / n
      const q = band * 17.43
      const ridge =
        0.68 +
        0.23 * sin(8 * a + q) +
        0.15 * sin(13 * a - 2 * q) +
        0.109 * cos(24 * a + q) +
        0.09 * cos(6 * a - 4 * q) +
        0.046 * sin(49 * a + 3 * q) +
        0.016 * sin(92 * a + q)
      const gap = pow(Math.max(0, cos(a - 0.951)), 27)
      const maxHeight = [44, 30, 20, 11][band] * (1 - 0.497 * gap)
      for (let j = 0; j <= m; j++) {
        const u = j / m
        const y = -2.67 + maxHeight * ridge * (1 - u * u) + (0.4 + rng()) * (band === 3 ? 0.76 : 0.43)
        const r =
          size -
          (15 + 3 * cos(6 * a + q) + 3 * sin(14 * a + 3 * q)) * u +
          (2 + sin(37 * a + q)) * sin(10 * a + u * 1.3 + q)
        pos.push(r * sin(a), y, -r * cos(a))
        if (!i || !j) continue
        const n = i * (m + 1) + j
        idx.push(n, n - 1, n - m - 1, n - 1, n - m - 2, n - m - 1)
      }
    }
    const hills = mesh(
      scene,
      k.own(triangles(pos, undefined, idx)),
      k.own(
        new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: { sun: { value: sunset }, band: { value: band } },
          vertexShader: `varying vec3 wp,norm;
      void main(){
        norm=normal;wp=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
          fragmentShader: `
      ${grain}
      uniform vec3 sun;uniform float band;
      varying vec3 wp,norm;
      void main(){
        vec3 d=normalize(wp-cameraPosition);
        float f=1.-band*.333;
        float heat=exp(-length(d-sun)*3.7);
        float low=exp(-max(0.,wp.y)*.157);
        vec2 cell=wp.xz+wp.y*vec2(.271,.3);
        float detail=.42*noise(cell*.31)+.38*noise(cell*1.6)+.2*noise(cell*4.5);
        float side=.7+.16*sin(wp.z*.38+noise(cell*.26)*1.27)+.12*abs(dot(norm,sun))+.23*detail;
        vec3 ink=mix(vec3(.024,.081,.103),vec3(.332,.254,.312),pow(f,1.43))*side;
        ink+=vec3(.076,.056,.03)*detail*detail*detail;
        vec3 haze=mix(vec3(.24,.318,.36),vec3(1.26,.51,.214),heat);
        float mist=clamp(.087+.22*f+.34*low+.11*detail*low,0.,.83);
        vec3 o=mix(ink,haze,mist);
        o+=vec3(1.34,.543,.17)*heat*(.11+.45*f);
        gl_FragColor=vec4(o,1.);
        ${colors}
      }`
        })
      )
    )
    hills.renderOrder = -4 + band
  }
}

export function lakeWater(mat: T.ShaderMaterial, ferry: T.Vector3) {
  Object.assign(mat.uniforms, { sun: { value: sunset }, launch: { value: ferry } })
  mat.fragmentShader = `
    uniform sampler2D reflectTex;
    uniform vec3 sun,launch;
    uniform bool simple;
    uniform float now;
    varying vec4 projected;
    varying vec3 world;
    ${grain}
    void main(){
      vec3 eye=cameraPosition-world;
      float d=length(eye);
      vec3 V=normalize(eye);
      vec2 p=world.xz;
      vec2 q=vec2(p.x*.625+p.y*.78,p.x*.78-p.y*.625);
      float fade=1./(1.+d*.039);
      float a=noise(q*vec2(.694,3.15)+now*vec2(.16,.902))-.5;
      float b=noise(q*vec2(1.286,8.145)-now*vec2(.29,1.37))-.5;
      float c=noise(q*vec2(2.167,17.56)+now*.916)-.5;
      float f=noise(p*vec2(18.41,32.17)+now*1.311)-.5;
      float r=length((p-launch.xz)*vec2(.79,1.));
      float wake=sin(12.44*r-now*3.11)*exp(-max(0.,r-1.4)*.64);
      vec2 rip=vec2(.013*a+.009*b,.041*b+.028*a+.021*c+.008*f+.014*wake)*(.4+fade);
      vec2 uv=projected.xy/projected.w*.5+.5;
      vec3 R=reflect(-V,normalize(vec3(.09*b+.035*c,1.,.091*a+.063*b+.047*c)));
      vec3 horizon=mix(vec3(.261,.448,.598),vec3(1.,.443,.173),exp(-length(R-sun)*3.41));
      vec3 reflected=simple?horizon:texture2D(reflectTex,clamp(uv+rip,.002,.998)).rgb;
      float water=.267+.19*a+.142*b+.094*c;
      vec3 bed=vec3(.016,.122,.147)*(.43+water);
      float fresnel=pow(1.-abs(V.y),2.3);
      vec3 col=mix(bed,reflected,.324+.49*fresnel);
      float along=dot(normalize(-V.xz),normalize(sun.xz));
      float lane=exp(-max(0.,1.-along)*113.);
      float fleck=smoothstep(.17,.71,b+.71*c+.36*f+.16*a);
      float glint=pow(max(0.,dot(R,sun)),172.)*.69+lane*fleck*3.7;
      col+=vec3(1.,.431,.108)*(glint+.17*lane)*(.17+.83*fresnel);
      col+=vec3(.29,.53,.482)*pow(max(0.,a+b*.65+c*.49),4.)*.29;
      col=mix(col,vec3(.247,.353,.413)+vec3(.76,.28,.068)*lane,1.-exp(-.000038*d*d));
      col*=.71+.29*smoothstep(0.,1.18,world.x);
      gl_FragColor=vec4(col,1.);
      ${colors}
    }`
}
