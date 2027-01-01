import * as T from 'three'
import { Kit, tau, v, Stock, Beacons, group, surface, type NumberField, type SceneMaps } from './construction'

import { foundry } from '../../world/architecture/casting'

const casting = `
uniform sampler2D casting;
void main(){
  vec3 eye=normalize(cameraPosition-pos);
  vec3 norm=normalize(N);
  vec2 uv=st;
  vec2 dx=vec2(.0028,0.);
  vec2 relief=texture2D(casting,uv).rg;
  float h=relief.r;
  float a=texture2D(casting,uv-dx).r;
  float b=texture2D(casting,uv+dx).r;
  float d=texture2D(casting,uv-dx.yx).r;
  float e=texture2D(casting,uv+dx.yx).r;
  // Sample the bevel in the local tangent frame. Its highlights then follow
  // the hinged plate, including the backs of the letters near grazing angles.
  vec3 dp=dFdx(pos),dq=dFdy(pos);
  vec2 ds=dFdx(uv),dt=dFdy(uv);
  float orient=sign(ds.x*dt.y-ds.y*dt.x);
  vec3 tangent=normalize(dp*dt.y-dq*ds.y)*orient;
  vec3 bitangent=normalize(dq*ds.x-dp*dt.x)*orient;
  float m=texture2D(steel,uv*1.377).r;
  vec3 granite=texture2D(basalt,uv*1.88).rgb;
  float wear=granite.r*1.31+m*.72;
  vec3 n=emboss(pos,norm,wear*.009,.83);
  vec3 slope=tangent*(a-b)+bitangent*(d-e);
  n=normalize(n+slope*1.17);
  vec3 r=reflect(-eye,n);
  float patina=clamp(wear*.94-.19+h*.47,.0,1.);
  vec3 iron=mix(vec3(.036,.047,.068),vec3(.318,.253,.211),patina);
  iron+=vec3(.376,.276,.158)*relief.g;
  float ao=clamp(1.+(h*4.-a-b-d-e)*1.12,.106,1.11);
  float fres=pow(max(.0,1.-max(.0,dot(n,eye))),2.);
  float key=max(.0,dot(n,normalize(vec3(-.07,.44,-.91))));
  float glint=pow(max(0.,dot(r,normalize(vec3(-.237,.49,-.42)))),17.);
  float sky=pow(max(0.,dot(r,normalize(vec3(.318,.826,.368)))),7.);
  vec3 c=iron*ao*(.392+key*.449+.141*abs(n.y)+.641*h);
  c+=vec3(.993,.607,.247)*(.638*glint+max(.0,dot(n,vec3(-.57,.35,-.164)))*.167)*(.092+h)*ao;
  c+=vec3(.554,.667,.876)*(.08*max(.0,r.y)+fres*.149+sky*.31)*(.27+wear)*ao;
  c*=1.-.29*smoothstep(.397,.49,length(uv-.5));
  c+=.126*relief.g*vec3(.983,.687,.32);
  gl_FragColor=vec4(c,1.);
}`

export const ironwork = `
void main(){
 vec3 n=normalize(N),eye=normalize(cameraPosition-pos);
 float s=triPlanar(basalt,pos*3.,n).g;
 vec3 g=triPlanar(steel,pos*.732,n);
 n=emboss(pos,n,s*.0015+g.r*.0044,.83);
 vec3 r=reflect(-eye,n);
 float f=pow(max(.0,1.-dot(n,eye)),2.);
 float a=max(.0,dot(r,normalize(vec3(-.332,.919,-.51))));
 float t=max(.0,dot(r,normalize(vec3(.4,-.3,-.471))));
 float inside=1.-smoothstep(-.62,.0,pos.y);
 vec3 base=C*(.312+g.r*.912+s*.766)*(.673+.167*n.y+.122*n.z);
 base+=vec3(.446,.567,.796)*(.235*max(0.,r.y)+pow(a,9.)*.523+f*.185);
 base+=vec3(1.,.529,.146)*(.76*pow(t,8.)+.103*max(0.,r.z));
 base=mix(base,base*(vec3(.223,.287,.362)+.49*vec3(1.,.533,.227)*exp(-abs(mod(-pos.y+.31,2.51)-1.255)*1.661)),inside);
 if(C.r>.943)base=C*1.52;
 gl_FragColor=vec4(base,1.);
}`

export function hatch(
  k: Kit,
  parent: T.Group,
  maps: SceneMaps,
  time: NumberField,
  metal: T.Material,
  lights: Beacons
) {
  const plate = group(parent, 0.902, 0.046, 0)
  const lid = group(plate, -0.902, 0, 0)
  const normal = v(0, 1, 0)
  const pattern = foundry(k)
  const mat = surface(k, maps, time, casting, { casting: { value: pattern } })
  const lidSteel = new Stock(k, metal)
  const rim = new Stock(k, metal)
  lidSteel.bar(0x544940, 0.867, v(0, -0.034, 0), v(0, 0.035, 0), 96)
  for (const sign of [-1, 1]) {
    const face = new T.Mesh(
      k.shape('engraving', () => new T.CircleGeometry(0.856, 100)),
      mat
    )
    face.position.y = sign * 0.036
    face.rotation.x = (-sign * Math.PI) / 2
    if (sign < 0) face.rotateZ(Math.PI - 0.701)
    lid.add(face)
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * tau) / 12
      const p = v(0.758 * Math.sin(a), 0.037 * sign, 0.758 * Math.cos(a))
      lidSteel.bar(0x957052, 0.0192, p, p.clone().addScaledVector(normal, 0.0122 * sign), 6)
    }
    lidSteel.collar(
      0x665846,
      v(0, 0.036 * sign, 0),
      normal,
      0.851,
      [
        [0.99, -0.006],
        [1, -0.006],
        [1, 0.006],
        [0.989, 0.008],
        [0.98, 0],
        [0.99, -0.006]
      ],
      88
    )
  }
  lidSteel.bake(lid)
  rim.collar(
    0x544639,
    v(),
    normal,
    1,
    [
      [1.055, -0.123],
      [1.055, 0.003],
      [1.037, 0.019],
      [0.906, 0.019],
      [0.883, 0.012],
      [0.849, -0.017],
      [0.838, -0.117],
      [0.87, -0.16],
      [1.055, -0.123]
    ],
    108
  )
  rim.collar(
    0xff8318,
    v(),
    normal,
    1,
    [
      [0.851, -0.003],
      [0.849, -0.008],
      [0.844, -0.006],
      [0.844, 0.002],
      [0.851, -0.003]
    ],
    108
  )
  rim.collar(
    0x342d25,
    v(),
    normal,
    1,
    [
      [0.969, 0.019],
      [0.968, 0.021],
      [0.962, 0.021],
      [0.961, 0.019]
    ],
    108
  )
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24,
      r = 0.999,
      p = v(Math.sin(a) * r, 0.018, Math.cos(a) * r)
    rim.bar(0xb59866, 0.025, p, p.clone().setY(0.038), 6)
    if (i % 2 === 0) lights.add(v(0.841 * Math.sin(a), -0.01, 0.841 * Math.cos(a)), 0.313, 0xff7119, 0.177)
  }
  for (const side of [-1, 1]) {
    rim.box(0x564842, 0.201, 0.034, 0.147, v(0.961, 0.044, 0.208 * side))
    rim.bar(0x89745c, 0.053, v(0.903, 0.052, 0.15 * side), v(0.903, 0.052, 0.287 * side), 16)
    rim.bar(0x473e36, 0.041, v(0.903, 0.052, 0.287 * side), v(0.903, 0.052, 0.307 * side), 8)
    rim.bar(0x8c6745, 0.059, v(0.903, 0.052, 0.134 * side), v(0.903, 0.052, 0.153 * side), 16)
  }
  rim.bar(0x71543a, 0.041, v(0.903, 0.052, -0.225), v(0.903, 0.052, 0.225), 18)
  rim.bake(parent)
  return plate
}
