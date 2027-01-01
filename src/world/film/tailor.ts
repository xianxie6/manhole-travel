import * as T from 'three'
import { unzlibSync } from 'fflate'
import workwear from '../../data/workwear.json'
import { group, Kit, mesh } from '../kit'
import { grain } from '../wet'

/** 16 bytes per vertex plus a uint16 index. Materials are encoded per part so
 * boots, laces, seams and fittings can move together with a single draw call. */
export function unpack(s: string, stride: number) {
  const packed = atob(s)
  const bytes = new Uint8Array(packed.length)
  for (let i = 0; i < bytes.length; i++) bytes[i] = packed.charCodeAt(i)
  const planes = unzlibSync(bytes)
  const result = new Uint8Array(planes.length)
  let k = 0
  for (let lane = 0; lane < stride; lane++) {
    let value = 0
    for (let j = lane; j < result.length; j += stride) result[j] = value = (value + planes[k++]) & 255
  }
  return result
}
const srgb = new T.Color()

function tailor(k: Kit) {
  const power = { value: 0 }
  const suit = k.own(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, metalness: 0.13 }))
  suit.onBeforeCompile = (sh) => {
    sh.uniforms.wheelPower = power
    sh.vertexShader =
      'attribute vec2 surface; varying vec2 stitch; varying vec3 cloth;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n stitch=surface; cloth=position;\n'
      )
    sh.fragmentShader =
      'uniform float wheelPower; varying vec2 stitch; varying vec3 cloth;\n' +
      grain +
      '\n' +
      sh.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        float kind=stitch.x;
        float cavity=smoothstep(.0,.77,stitch.y);
        bool canvas=kind<.5;
        bool steel=abs(kind-3.)<.5;
        bool skin=kind>.5 && kind<2.5;
        bool fire=abs(kind-6.)<.5;
        // Work gloves use the ochre leather ID, but the nap scatters more
        // broadly than the waxed satchel. Pick it before applying dirt/AO.
        bool suede=skin && diffuseColor.r>.36 && diffuseColor.g>diffuseColor.r*.305;
        vec3 localP=cloth;
        vec2 st0=vec2(localP.x+.693*localP.z,localP.y-.806*localP.z);
        vec2 grainUV=st0*(canvas?410.:540.);
        float aa=clamp(1.-length(fwidth(st0)) * 86.,.05,1.);
        float grit=mix(.5,noise(grainUV),aa);
        float clothWear=noise(st0*16.)*.49+noise(st0*87.)*.26+.16*grit+.09*noise(grainUV*1.47);
        // Rounded corduroy ribs follow the cut of the fabric. A fragment
        // covering several ribs samples their mean, preventing shimmer.
        float turn=atan(localP.x,-localP.z+.0001);
        float u=turn*17.825+.124*sin(26.*localP.y+turn*7.)+.029*sin(localP.y*74.+turn);
        float ribsAA=1.-smoothstep(.218,.49,fwidth(u));
        float rib=cos(6.283185*u);
        float cord=(.34-.82*smoothstep(.24,1.,rib))*ribsAA;
        float loose=smoothstep(.715,.924,grit*.57+.43*noise(grainUV*.35));
        float gum=mix(.5,noise(st0*237.),aa);
        float scrap=smoothstep(.748,.836,noise(st0*217.)*.62+.38*clothWear);
        diffuseColor.rgb*=.647+.353*cavity;
        diffuseColor.rgb*=(.77+clothWear*.388+.12*grit);
        if (canvas || skin) {
          diffuseColor.rgb*=.871+.257*grit+.136*clothWear;
          if(canvas) {
            // The second surface channel is Blender's per-vertex occlusion.
            // Creases and the sides of the bib darken, lit wale tips stay blue.
            float fold=smoothstep(.19,.979,stitch.y);
            float clothAO=mix(.622,1.,fold);
            diffuseColor.rgb*=vec3(1.078,1.158,1.223)*(1.+.657*cord)*clothAO;
            diffuseColor.rgb+=vec3(.006,.009,.012)*(.17+.83*fold);
          }
          if(skin) {
            // The honey-yellow gloves are brushed suede; the bag and boots
            // keep a tighter highlight and a warmer roll over the stitching.
            diffuseColor.rgb*=suede?vec3(.993,1.024,1.057):vec3(.879,.998,1.082);
            if(suede) diffuseColor.rgb*=.848+.245*grit+.061*noise(st0*107.);
          }
          diffuseColor.rgb+=vec3(.039,.029,.016)*loose*aa;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.54,.30),scrap*(skin?.045:.056)*aa);
        }
        if(kind>6.5) diffuseColor.rgb*=.83+.34*grit+.092*aa*sin(1436.*st0.x+3.*sin(41.*st0.y));
        float rainDrop=smoothstep(.884,.974,gum*.51+.49*grit)*aa*(canvas?.036:suede?.061:.459);
      `
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
        #include <roughnessmap_fragment>
        roughnessFactor=steel?.412:canvas?.94:suede?.872:skin?.523:.709;
        roughnessFactor=clamp(roughnessFactor+.26*(clothWear-.5)+.125*(grit-.5)-rainDrop*.36,.1,.95);
      `
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `
        #include <metalnessmap_fragment>
        metalnessFactor=steel?.77:skin?.017:.014;
      `
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
        #include <normal_fragment_maps>
        float relief=(grit-.5)*.5+gum*.21+scrap*.37+rainDrop*.42;
        if(canvas) relief+=1.43*cord;
        vec3 a0=dFdx(-vViewPosition), b0=dFdy(-vViewPosition);
        vec3 g0=cross(b0,normal), g1=cross(normal,a0);
        float area=dot(a0,g0);
        vec3 bump=sign(area)*(g0*dFdx(relief)+g1*dFdy(relief))/max(.00000001,abs(area));
        normal=normalize(normal-bump*(steel?.000127:canvas?.00111:.000293)*(canvas?1.:aa));
      `
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
        #include <emissivemap_fragment>
        if(fire) totalEmissiveRadiance=vec3(2.676,.417,.003)*(.436+grit*.498)*wheelPower;
        else totalEmissiveRadiance+=vec3(.88,.89,.88)*rainDrop*(.36+max(0.,normal.y));
        if(canvas || skin || kind>6.5) {
          vec3 V=normalize(vViewPosition);
          float fill=max(0.,dot(normal,normalize(V+vec3(-.37,.57,0.))));
          float edge=pow(1.-clamp(dot(normal,V),0.,1.),3.31);
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(.133,.113,.091)*fill;
          totalEmissiveRadiance+=vec3(.314,.154,.063)*edge*(kind>6.5?1.:canvas?.111:suede?.182:.084);
        }
      `
        )
  }
  suit.customProgramCacheKey = () => 'corduroy-courier-rib-v2'
  suit.userData.power = power
  return suit
}
export function costume(k: Kit, parent: T.Group) {
  const suit = tailor(k)
  const rig: Record<string, T.Group> = {}
  for (const [part, data] of Object.entries(workwear)) {
    const g = k.own(new T.BufferGeometry())
    const bytes = unpack(data.vertices, 16),
      indices = new Uint16Array(unpack(data.index, 2).buffer)
    const dv = new DataView(bytes.buffer)
    const n = bytes.length / 16
    const pos = new Float32Array(n * 3),
      norm = new Float32Array(n * 3),
      tint = new Float32Array(n * 3),
      id = new Float32Array(n * 2),
      tabs = part === 'spine' ? new Uint8Array(n * 2) : null
    for (let i = 0; i < n; i++) {
      const j = 16 * i
      for (let a = 0; a < 3; a++) {
        pos[i * 3 + a] = dv.getInt16(j + a * 2, true) / 32766
        norm[i * 3 + a] = dv.getInt8(j + a + 6) / 127
      }
      srgb
        .setRGB(bytes[j + 9] / 255, bytes[j + 10] / 255, bytes[j + 11] / 255, T.SRGBColorSpace)
        .toArray(tint, i * 3)
      id[i * 2] = bytes[j + 12]
      id[i * 2 + 1] = bytes[j + 13] / 255
      if (tabs) {
        tabs[2 * i] = bytes[j + 14]
        tabs[2 * i + 1] = bytes[j + 15]
      }
    }
    const [x, y, z] = data.point
    g.setAttribute('position', new T.BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(norm, 3))
    g.setAttribute('color', new T.BufferAttribute(tint, 3))
    g.setAttribute('surface', new T.BufferAttribute(id, 2))
    if (tabs) g.setAttribute('tab', new T.BufferAttribute(tabs, 2))
    g.setIndex(new T.BufferAttribute(indices, 1))
    const node = (rig[part] = group(data.parent ? rig[data.parent] : parent, x, y, z))
    node.name = part
    const patch = mesh(node, g, suit)
    // Resize the garments, not the joint chain. The boot soles and glove
    // targets remain in the original space for the water and letter contacts.
    const kind = part.split('.')[0]
    if (kind === 'hips') patch.scale.set(0.979, 1, 0.94)
    if (kind === 'spine') patch.scale.set(0.945, 0.976, 0.935)
    if (kind === 'thigh') {
      node.position.x *= 0.934
      patch.scale.set(1.104, 1.052, 1.022)
    }
    if (kind === 'sleeve') {
      node.position.x *= 0.84
      patch.scale.set(1, 1, 1)
    }
    if (kind === 'bag') node.scale.set(0.81, 0.899, 0.875)
    if (kind === 'shin') patch.scale.set(1.11, 0.958, 1.116)
    if (kind === 'palm') patch.scale.set(0.974, 1, 0.985)
    if (kind === 'boot' || kind === 'truck') patch.scale.x = 1.116
    patch.castShadow = true
    patch.receiveShadow = true
  }
  return rig
}

// Bend each stitched strap along the chest (in spine coordinates). Linear
// skinning cuts through the body when the satchel slides onto the back.
export function bindSatchel(rig: Record<string, T.Group>) {
  const patch = rig.spine.children[0] as T.Mesh
  const g = patch.geometry
  const tab = g.getAttribute('tab')
  const positions = g.getAttribute('position') as T.BufferAttribute
  const normals = g.getAttribute('normal') as T.BufferAttribute
  const rest = positions.array.slice()
  const base = normals.array.slice()
  const groups = [new Map<number, number[]>(), new Map<number, number[]>()]
  for (let j = 0; j < tab.count; j++) {
    const end = tab.getX(j),
      w = tab.getY(j) / 255
    if (!end || !w) continue
    const buckets = groups[end - 1]
    if (!buckets.has(w)) buckets.set(w, [])
    buckets.get(w)!.push(j * 3)
  }
  positions.setUsage(T.DynamicDrawUsage)
  normals.setUsage(T.DynamicDrawUsage)
  const target = new T.Vector3()
  const previous = new T.Matrix4().makeScale(0, 0, 0)
  const bag = rig.bag
  const p = positions.array,
    n = normals.array
  return () => {
    bag.updateMatrix()
    if (previous.equals(bag.matrix)) return
    previous.copy(bag.matrix)
    for (let j = 0; j < 2; j++) {
      target
        .set(j ? -0.15 : 0.15, 0.211, 0.074)
        .applyMatrix4(bag.matrix)
        .divide(patch.scale)
      const theta = Math.atan2(target.z - 0.015, target.x)
      const rise = target.y + 0.051
      const radial = Math.hypot(target.z - 0.015, target.x) / 0.329 - 1
      for (const [w, indices] of groups[j]) {
        const c = Math.cos(theta * w),
          s = Math.sin(theta * w)
        const r = 1 + radial * w ** 8 + (j === 1 ? 0.038 * Math.sin(Math.PI * w) : 0),
          lift = rise * w ** 1.17
        for (const i of indices) {
          const x = rest[i],
            z = rest[i + 2] - 0.015
          p[i] = (c * x - s * z) * r
          p[i + 1] = rest[i + 1] + lift
          p[i + 2] = (s * x + c * z) * r + 0.015
          n[i] = c * base[i] - s * base[i + 2]
          n[i + 2] = s * base[i] + c * base[i + 2]
        }
      }
    }
    positions.needsUpdate = normals.needsUpdate = true
  }
}
