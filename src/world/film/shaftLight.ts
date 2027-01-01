import * as T from 'three'
import { daylight, seep } from './daylight'
import { v, group, random } from '../kit'
import { colors } from '../wet'
import type { Tunnel } from '../tunnel'

// Narrow beams fall through individual gaps in the grate. Hang a mist of tiny
// moving specks in the same local volume, so that parallax survives a U-turn.
export function shaftLight(h: Tunnel, s: number, time: { value: number }) {
  const { k, scene, track } = h
  const warm = h.ride.ochre || h.ride.stone || (!track.art.legacy && track.art.reach(s).family === 'sun')
  const beams = group(scene)
  const height = 7.376
  track.put(beams, s, 0, height)
  const rng = random(191 + s * 5)
  const clock = h.stage.settings.gentle ? { value: 0 } : time
  daylight(k, beams, clock, height - 0.025, 0.891, 2.167, new T.Vector2(-1.21, 0.37), warm, 1.37)
  if (!h.ride.ochre && !h.stage.low) seep(k, beams, clock, height, 0.837, 31, 177 + s)
  const dust: number[] = []
  for (let i = 0; i < 180; i++) dust.push(rng(), rng(), rng())
  const g = k.own(new T.BufferGeometry())
  g.setAttribute('position', new T.Float32BufferAttribute(dust, 3))
  const motes = new T.Points(
    g,
    k.own(
      new T.ShaderMaterial({
        uniforms: { time: clock },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `
      uniform float time;
      varying float alpha;
      void main(){
        float t=fract(position.y+time*(.214+.376*position.x));
        vec3 p=vec3((position.x-.5)*(1.774+t*3.)-t*1.21,-5.3*t,(position.z-.5)*(1.77+t*2.3));
        p.x+=.092*sin(time*1.91+position.z*17.);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((11.+42.*position.z*position.z)/max(-eye.z,.01),1.,18.);
        alpha=(1.-t)*(.41+.59*position.z);
      }`,
        fragmentShader: `
      varying float alpha;
      void main(){
        vec2 p=gl_PointCoord-.5;
        gl_FragColor=vec4(${warm ? '1.6,.77,.23' : '.56,.83,1.32'},alpha*exp(-13.*dot(p,p)));
        ${colors}
      }`
      })
    )
  )
  g.boundingSphere = new T.Sphere(v(0, -2.7, 0), 5.12)
  beams.add(motes)
  h.mirror.special.push(beams)
  beams.userData.s = s
  h.shafts.push(beams)
}
