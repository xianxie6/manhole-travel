import * as T from 'three'

// Keep the visible skin, the projected shadow and the roots of every fibre
// on one deforming envelope, even after a second pass to track a world-space target.
export function bindMotion(k, surface, key, name, bend, transform, extra = {}) {
  const movement = new T.Vector2()
  const signals = { ...extra, [name]: { value: movement } }
  const patch = (shader) => {
    Object.assign(shader.uniforms, signals)
    shader.vertexShader =
      transform +
      shader.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=' + bend + '(position);')
  }
  const down = surface.material.onBeforeCompile
  surface.material.onBeforeCompile = (shader, renderer) => {
    down.call(surface.material, shader, renderer)
    patch(shader)
  }
  surface.material.customProgramCacheKey = () => key
  surface.customDepthMaterial = k.own(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }))
  surface.customDepthMaterial.onBeforeCompile = patch
  surface.customDepthMaterial.customProgramCacheKey = () => key + '-depth'
  for (const child of surface.children) {
    const pile = child.userData.pile
    if (!pile && !child.userData.fibre) continue
    const sh = child.material
    Object.assign(sh.uniforms, signals)
    // Only the position moves. Texture coordinates, random curl and strand
    // lengths all come from the rest pose, so the highlights don't crawl.
    const from = pile ? 'vec3 pileRoot=position;' : 'vec4(root,1.)'
    const to = pile ? 'vec3 pileRoot=' + bend + '(position);' : 'vec4(' + bend + '(root),1.)'
    if (!sh.vertexShader.includes(from)) throw Error('Missing fibre root in ' + key)
    sh.vertexShader = transform + sh.vertexShader.replace(from, to)
  }
  return movement
}

export function liftCheeks(k, face) {
  // Positive X faces forward. Leave both eyelids, the bridge, the hat
  // and all six whisker roots fixed as the corners of the smile rise.
  return bindMotion(
    k,
    face,
    'smiling-sable',
    'cheekMotion',
    'cheekLift',
    `
    uniform vec2 cheekMotion;
    vec3 cheekLift(vec3 p){
      float side=sign(p.z), s=abs(p.z);
      float outer=smoothstep(.205,.277,s);
      float lift=cheekMotion.x+side*cheekMotion.y;
      float mask=smoothstep(.087,.203,s)*smoothstep(-.057,.153,p.x);
      mask*=smoothstep(-.257,-.138,p.y)*(1.-smoothstep(-.141,-.087+.103*outer,p.y));
      float amount=mask*lift;
      p.y+=.0178*amount;
      p.z+=side*.0109*amount;
      p.x+=.0067*amount;
      return p;
    }
  `
  )
}

export function softEars(k, face, lids) {
  const turn = bindMotion(
    k,
    face,
    'listening-ears',
    'earMotion',
    'earBend',
    `
    uniform vec2 earMotion;
    uniform vec4 lidsK;
    vec3 earBend(vec3 p){
      float side=sign(p.z);
      // The pads of the cheeks compress from below on a slow blink.
      // Keep clear of the lenses, the whisker beds and the lips.
      float s=abs(p.z);
      float outer=smoothstep(.149,.192,s);
      float squeeze=.63*smoothstep(.33,1.,lidsK.w)+(.122+.248*lidsK.w)*lidsK.z;
      float mask=smoothstep(.097,.161,s)*(1.-smoothstep(-.102,.067,p.x));
      mask*=smoothstep(-.159,-.077,p.y)*(1.-smoothstep(-.097,-.047+.085*outer,p.y));
      float amount=squeeze*mask;
      p.y+=.0127*amount;
      p.z+=side*.0074*amount;
      p.x-=.0041*amount;
      float pivot=.137;
      float w=smoothstep(.132,.248,p.y)*smoothstep(.074,.148,abs(p.z));
      float tilt=(p.z<0.?earMotion.x:earMotion.y)*w;
      float co=cos(tilt),si=sin(tilt);
      vec2 q=vec2(p.y-pivot,abs(p.z)-.148);
      p.x+=tilt*q.x*.91;
      p.y=pivot+dot(q,vec2(co,-si));
      p.z=side*(.148+dot(q,vec2(si,co)));
      return p;
    }
  `,
    { lidsK: { value: lids } }
  )
  return (t, attention) => {
    // One ear pricks up a moment before the other. A flick has a brief
    // release and a low-amplitude rebound, independent of the walking cycle.
    const pulse = (at, rate) => {
      const phase = (((t + at) % 6.87) + 6.87) % 6.87
      const d = phase - 2.65
      return Math.exp(-d * d * rate) * Math.cos(d * 17.9)
    }
    const listen = -0.073 * attention
    turn.set(
      0.049 * Math.sin(2.17 * t) + 0.241 * pulse(0.04, 35) + 0.092 * pulse(-2.58, 33) + listen,
      0.036 * Math.sin(2.17 * t - 0.47) + 0.216 * pulse(-0.127, 42) + 0.229 * pulse(1.459, 47) + listen
    )
  }
}
