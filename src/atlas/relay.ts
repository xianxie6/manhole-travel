import * as T from 'three'
import { cities, type City, HEROES } from '../game/network'
import { routes, RAD, GAP, arc } from './geo'
import type { Float } from './shell'

const project = `
 uniform float opening,asPlan,clock,mag,unit;
 uniform vec2 screen;
 vec3 realPos(vec2 pair, float r){
   float az=pair.x, lat=pair.y;
   if(asPlan>.5)return vec3(az,lat,.00016);
   float d=lat>=0.?1.:-1.;
   float lip=${GAP}+.032*sin(3.*az+d)+.024*cos(8.*az-d*2.)+.012*sin(18.*az+3.8*d)+.006*cos(34.*az+d)+.004*sin(52.*az+2.62*d);
   lat+=d*lip*opening*(1.-abs(lat)*.63661977);
   return vec3(sin(az)*cos(lat),sin(lat),cos(az)*cos(lat))*r;
 }
 float facing(vec3 p){
   if(asPlan>.5)return 1.;
   return smoothstep(-.018,.38,dot(normalize(normalMatrix*p),normalize(-(modelViewMatrix*vec4(p,1.)).xyz)));
 }
`

function polylines(lines: typeof routes, featured = false) {
  const coords: number[] = [],
    opposite: number[] = [],
    traits: number[] = [],
    tri: number[] = []
  lines.forEach(({ path, trunk, a, b }, index) => {
    // A selected line uses its own time base and a broader, unbroken filament.
    const weight = featured ? 2 : trunk ? 1 : 0
    const salt = (index * 0.4188 + a.i * 0.053 + b.i * 0.088) % 1
    const length = Math.max(1, (path.length - 1) / 64)
    for (let i = 1; i < path.length; i++) {
      let A = path[i - 1],
        B = path[i]
      const draw = (a: typeof A, b: typeof A, shift: number) => {
        const k = coords.length / 3
        for (const side of [-1, 1])
          for (const sign of [1, -1]) {
            const [s, t] = sign === 1 ? [a, b] : [b, a]
            coords.push((s.lng + shift) * RAD, s.lat * RAD, side)
            opposite.push((t.lng + shift) * RAD, t.lat * RAD, sign)
            traits.push(weight, s.t, salt, shift ? -length : length)
          }
        tri.push(k, k + 1, k + 2, k + 2, k + 1, k + 3)
      }
      // Repeat only segments crossing the planisphere seam. Reflected longitude
      // ranges belong on the opposite edge and must not double the globe's glow.
      const insert = (a: typeof A, b: typeof A) => {
        draw(a, b, 0)
        if (a.lng > 180 || b.lng > 180) draw(a, b, -360)
        if (a.lng < -180 || b.lng < -180) draw(a, b, 360)
      }
      if (A.lat < 0 !== B.lat < 0) {
        const t = A.lat / (A.lat - B.lat)
        const X = {
          lng: A.lng + (B.lng - A.lng) * t,
          t: A.t + (B.t - A.t) * t,
          lat: A.lat >= 0 ? 0.00002 : -0.00002
        }
        insert(A, X)
        insert({ ...X, lat: -X.lat }, B)
      } else insert(A, B)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  g.setAttribute('opposite', new T.Float32BufferAttribute(opposite, 3))
  g.setAttribute('traits', new T.Float32BufferAttribute(traits, 4))
  g.setIndex(tri)
  return g
}
export function relay(clock: Float, opening: Float) {
  const group = new T.Group()
  const screen = new T.Vector2()
  const unit = { value: 1 },
    mag = { value: 1 },
    asPlan = { value: 0 },
    hot = { value: -1 },
    routing = { value: 0 }
  const uniforms = { clock, opening, asPlan, mag, unit, hot, routing, screen: { value: screen } }
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms,
    vertexShader: `
   ${project}
   attribute vec3 opposite;
   attribute vec4 traits;
   varying vec4 info;
   varying vec3 edge;
   void main(){
     vec3 p=realPos(position.xy,1.0038),q=realPos(opposite.xy,1.0038);
     vec4 a=projectionMatrix*modelViewMatrix*vec4(p,1.);
     vec4 b=projectionMatrix*modelViewMatrix*vec4(q,1.);
     vec2 v=(b.xy/b.w-a.xy/a.w)*screen*opposite.z;
     vec2 axis=v/max(.00001,length(v));
     float w=mix(1.77,3.01+asPlan*1.96,step(.5,traits.x))+step(1.5,traits.x)*2.21;
     w*=mix(1.,.748,asPlan*step(screen.x/unit,690.));
     vec2 offset=(vec2(-axis.y,axis.x)*position.z*w-axis*opposite.z*.072);
     a.xy+=offset*2.*a.w*unit/screen;
     gl_Position=a;
     edge=vec3(position.z,facing(p),position.x);
     info=vec4(traits.xyz,abs(traits.w));
     if(traits.w<0.&&asPlan<.5)gl_Position=vec4(2.,2.,2.,1.);
   }`,
    fragmentShader: `
   varying vec4 info;varying vec3 edge;
   uniform float clock,mag,asPlan,routing,unit;
   uniform vec2 screen;
   void main(){
     if(asPlan>.5 && abs(edge.z)>3.14159)discard;
     float r=abs(edge.x);
     float trunk=step(.5,info.x),activeRoute=step(1.5,info.x);
     float speed=.155+info.z*.138;
     float u=fract(info.y-clock*speed/info.w+info.z);
     float spark=exp(-u*47.)*trunk;
     float line=exp(-r*r*23.)+.188*exp(-r*r*4.);
     float body=mix(.143+.054*mag+.097*asPlan,.58+.25*asPlan,trunk)+.51*activeRoute;
     vec3 mainTone=mix(vec3(.71,.794,.835),vec3(1.,.55,.17),asPlan);
     vec3 color=mix(vec3(.32,.575,.79),mainTone,trunk);
     color=mix(color,vec3(1.,.46,.066), activeRoute);
     color=color*line*body+spark*vec3(.98,.73,.38)*(.65*line+.61*exp(-r*r*3.8));
     float compact=asPlan*step(screen.x/unit,690.);
     if(asPlan>.5&&trunk>.5){
       float sleeve=smoothstep(.455,.483,abs(fract(info.y*max(1.,floor(10.*info.w)))-.5));
       color+=vec3(1.,.77,.44)*sleeve*exp(-r*r*7.)*.21;
       color*=mix(1.,.36,routing*(1.-activeRoute));
       color+=vec3(.98,.67,.27)*activeRoute*exp(-r*r*3.2)*.41;
     }
     gl_FragColor=vec4(color*edge.y*(1.-compact*.33*(1.-activeRoute)),1.);
   }`
  })
  material.forceSinglePass = true
  const lines = new T.Mesh(polylines(routes), material)
  lines.frustumCulled = false
  lines.renderOrder = 4
  group.add(lines)
  const highlight = new T.Mesh(polylines([]), material)
  highlight.frustumCulled = false
  highlight.renderOrder = 5
  group.add(highlight)
  const descent = new T.Mesh(polylines([]), material)
  descent.frustumCulled = false
  descent.renderOrder = 6
  group.add(descent)
  const geo = new T.BufferGeometry(),
    data: number[] = [],
    order: number[] = []
  for (const c of cities) {
    data.push(c.lng * RAD, c.lat * RAD, HEROES.includes(c.name) ? 1 : 0)
    order.push(c.i)
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(data, 3))
  geo.setAttribute('station', new T.Float32BufferAttribute(order, 1))
  const points = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
   ${project}
   uniform float hot;
   attribute float station;
   varying vec3 lamp;
   void main(){
    vec3 p=realPos(position.xy,1.006);
    float on=1.-step(.1,abs(station-hot)),v=facing(p);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=unit*mix(6.+asPlan*3.+min(6.,mag*1.3),21.,position.z)*(1.+on*.5);
    lamp=vec3(position.z,v*(1.-.64*asPlan*step(screen.x/unit,690.)*(1.-position.z)),on);
   }
 `,
      fragmentShader: `
   varying vec3 lamp;
   uniform float mag,asPlan;
   void main(){
     float r=length(gl_PointCoord-.5);
     float f=exp(-r*r*77.)+.18*exp(-r*r*13.);
     vec3 col=mix(vec3(.48,.709,.819),vec3(1.,.681,.342),lamp.x);
     gl_FragColor=vec4(col*lamp.y*f*mix(min(.95,.52+.06*mag-.09*asPlan),1.8,lamp.x),1.);
   }`
    })
  )
  points.frustumCulled = false
  points.renderOrder = 5
  group.add(points)
  let active = ''
  function focus(to?: City, from?: City) {
    hot.value = to?.i ?? -1
    routing.value = to && from && to !== from ? 1 : 0
    const key = (to?.id ?? '') + '/' + (from?.id ?? '')
    if (active === key) return
    active = key
    const lines = to
      ? from && from !== to
        ? [{ a: from, b: to, trunk: true, path: arc(from, to) }]
        : routes.filter((v) => (v.a === to || v.b === to) && v.trunk)
      : []
    const old = highlight.geometry
    highlight.geometry = polylines(lines, true)
    old.dispose()
  }
  function lead(c?: City) {
    const old = descent.geometry
    descent.geometry = polylines(
      c
        ? [
            {
              a: c,
              b: c,
              trunk: true,
              path: Array.from({ length: 64 }, (_, i) => {
                const t = i / 63
                return {
                  lng: c.lng + Math.sin(Math.PI * t) * 2.2,
                  lat: c.lat * (1 - t) + 0.001 * Math.sign(c.lat) * t,
                  t
                }
              })
            }
          ]
        : [],
      true
    )
    old.dispose()
  }
  return { group, mag, unit, asPlan, screen, focus, lead, descent, cables: lines, active: highlight }
}
