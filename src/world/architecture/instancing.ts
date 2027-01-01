import { glassSky, streetScattering } from './sky'
import type { Layout } from '../../game/street'
import * as T from 'three'
import { v, type Kit, type Obj } from '../kit'
import { grain, colors } from '../wet'
import type { Stage } from '../stage'

/** A facade, street window or tower carries four numbers of its own (floor
 * count, occupancy, material etc.). Each batch owns its attribute buffer;
 * it never mutates the geometry shared with a different street. */
export class Modules {
  private transforms: T.Matrix4[] = []
  private tones: T.Color[] = []
  private params: number[] = []
  constructor(
    private kit: Kit,
    private material: T.ShaderMaterial,
    private shape: () => T.BufferGeometry
  ) {}
  add(
    parent: Obj,
    color: number,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    params: readonly [number, number, number, number],
    yaw = 0
  ) {
    parent.updateWorldMatrix(true, false)
    const q = new T.Quaternion().setFromAxisAngle(v(0, 1, 0), yaw)
    const m = new T.Matrix4().compose(v(x, y, z), q, v(w, h, d))
    this.transforms.push(m.premultiply(parent.matrixWorld))
    this.tones.push(new T.Color(color))
    this.params.push(...params)
  }
  finish(root: Obj) {
    const count = this.tones.length
    if (!count) return
    const geo = this.kit.own(this.shape())
    geo.setAttribute('props', new T.InstancedBufferAttribute(new Float32Array(this.params), 4))
    const mesh = this.kit.own(new T.InstancedMesh(geo, this.material, count))
    root.updateWorldMatrix(true, false)
    const inv = root.matrixWorld.clone().invert()
    for (let i = 0; i < count; i++) {
      mesh.setMatrixAt(i, this.transforms[i].premultiply(inv))
      mesh.setColorAt(i, this.tones[i])
    }
    mesh.computeBoundingSphere()
    root.add(mesh)
    this.transforms = []
    this.tones = []
    this.params = []
  }
}

const vary = `
varying vec3 world, N, rightAxis, span, paint;
varying vec2 st;
varying vec4 info;
`
const vert =
  vary +
  `
attribute vec4 props;
void main(){
  mat4 m=modelMatrix*instanceMatrix;
  world=(m*vec4(position,1.)).xyz;
  mat3 a=mat3(m);
  span=vec3(length(a[0]),length(a[1]),length(a[2]));
  rightAxis=a[0]/span.x;
  N=normalize(a*(normal/(span*span)));
  st=uv;
  paint=instanceColor;
  info=props;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
export function treatment(k: Kit, stage: Stage, fog: T.FogExp2, l: Layout, main: string) {
  const tx = stage.sources
  return k.own(
    new T.ShaderMaterial({
      vertexShader: vert,
      uniforms: {
        courses: { value: tx.courses ?? tx.bluestone },
        masonry: { value: tx.arcade ?? tx.steel },
        curtain: { value: tx.curtain ?? tx.steel },
        rooms: { value: tx.rooms ?? tx.evening },
        patina: { value: tx.steel },
        paving: { value: tx.bluestone },
        ...glassSky(stage, l),
        fogTint: { value: fog.color },
        mist: { value: fog.density }
      },
      fragmentShader:
        vary +
        grain +
        `
    uniform sampler2D courses,masonry,curtain,rooms,patina,paving;
    uniform float mist;
    uniform vec3 fogTint;
    ${streetScattering}
    float energy(vec3 c){return dot(c,vec3(.266,.635,.099));}
    ${main}
    void main(){
      vec3 eye=cameraPosition-world;
      float d=length(eye);
      vec3 n=normalize(N);
      vec3 c=materialColor(n,eye/d,d);
      float f=1.-exp(-mist*mist*d*d);
      gl_FragColor=vec4(mix(max(c,vec3(.001)),fogTint*vec3(.694,.763,.882),f),1.);
      ${colors}
    }
    `
    })
  )
}
