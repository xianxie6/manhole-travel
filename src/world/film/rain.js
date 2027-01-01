import * as T from 'three'
import { grain } from '../wet'
import { v, pi, tau, group, mesh, random, drawTex } from '../kit'
const { sin, cos, abs } = Math
// Dusk sky uses the game's panorama. Clouds are shaded toward blue skylight
// rather than casting the purple of a sunset into every reflective surface.
export function blueHour(scene, stage, k) {
  const dome = mesh(
    scene,
    k.own(new T.SphereGeometry(190, 64, 32)),
    k.own(
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { clouds: { value: stage.sources.evening } },
        vertexShader: `varying vec3 d;
   void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `
   varying vec3 d;
   uniform sampler2D clouds;
   void main(){
     vec3 n=normalize(d);
     vec3 cloud=texture2D(clouds,vec2(atan(n.z,n.x)*.159155+.5,.575+asin(n.y)*.31)).rgb;
     float key=dot(cloud,vec3(.37,.43,.2));
     vec3 sky=mix(vec3(1.117,.539,.296),vec3(.069,.147,.361),smoothstep(.023,.196,n.y));
     vec3 col=sky*(.54+1.3*key)+vec3(.069,.107,.169)*cloud.z;
     gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
      })
    )
  )
  dome.position.set(-4.6, 0, 28)
  dome.renderOrder = -2
  scene.background = null
}

// Reflection normals are filtered in screen space, keeping the cobbles stable in motion.
// The masks follow each foot, the companion and the shopfronts in world coordinates.
export function glazePaving(mat, root, pools, step) {
  Object.assign(mat.uniforms, {
    worldToLocal: { value: root.matrixWorld.clone().invert() },
    facade: { value: pools },
    toeA: { value: step[0] },
    toeB: { value: step[1] },
    cat: { value: step[2] },
    spots: { value: step.slice(3) }
  })
  mat.fragmentShader = `
    uniform mat4 worldToLocal;
    uniform sampler2D reflectTex,paving,facade;
    uniform vec3 toeA,toeB,cat;
    uniform vec3 spots[4];
    uniform float now;
    uniform bool simple;
    varying vec4 projected;
    varying vec3 world;
    ${grain}
    float touch(vec3 point,vec2 p){
      float y=max(0.,point.y);
      vec2 d=point.xz-p;
      return 1.-exp(-dot(d,d)*32.-y*9.)*.927;
    }
    void main(){
      vec3 view=world-cameraPosition;
      float dist=length(view);
      vec3 eye=-view/dist;
      vec2 grid=world.xz;
      vec3 shore=(worldToLocal*vec4(world,1.)).xyz;
      float res=max(length(dFdx(grid)),length(dFdy(grid)));
      vec4 room=texture2D(facade,grid/128.+.5);
      vec3 bounce=room.xyz;
      float rough=noise(grid*1.8);
      float fine=noise(grid*17.);
      vec2 chip=grid*78.;
      vec2 cracks=vec2(noise(chip),noise(chip+11.3));
      vec2 edged=mix(vec2(.5),vec2(noise(grid*235.),noise(grid*251.+3.82)),1.-smoothstep(.005,.024,res));
      float grit=mix(.5,hash(floor(grid*511.)),1.-smoothstep(.002,.012,res));
      float damp=noise(grid*3.)*.244+.127*fine+.077*cracks.x+.322*noise(grid*.635)+.23*noise(grid*1.837+17.);
      float flooded=smoothstep(.387,.597,damp);
      vec3 rock=texture2D(paving,grid*.211).rgb;
      float pit=1.-smoothstep(.067,.185,length(rock));
      float wet=.28+.72*flooded;
      vec2 scatter=(cracks-.5)*.015+(edged-.5)*.009+vec2(grit-.5)*.004;
      vec2 ripple=scatter*(1.37-.96*flooded)*(1.-smoothstep(2.,19.,dist));
      ripple+=(vec2(rough+.61*fine,noise(grid*3.4)+fine*.68)-.82)*vec2(.008,.014);
      ripple+=vec2(rock.r-.116,rock.b-.19)*vec2(.009,.016);
      // Circular waves trace the last four foot plants, even as the camera moves.
      for(int i=0;i<4;i++){
        vec2 diff=grid-spots[i].xz;
        float age=now-spots[i].y;
        float phase=length(diff)-age*.684;
        float ring=exp(-phase*phase*268.)*max(0.,1.-age*1.785)*step(0.,age);
        ripple+=diff*sin(phase*118.)*ring*.098;
      }
      vec2 uvProj=clamp(projected.xy/projected.w*.5+.5+ripple,.002,.998);
      vec3 cool=vec3(.46,.69,1.);
      vec3 fire=vec3(1.,.461,.174);
      vec3 reflected=texture2D(reflectTex,uvProj).rgb;
      float fresnel=pow(clamp(1.-eye.y,0.,1.),3.);
      if(simple)reflected=cool*.21+fire*bounce.r*.66*noise(grid*vec2(5.,.5));
      vec3 stone=rock*vec3(.257,.327,.423)*(.69+fine*.24+edged.y*.271+grit*.34);
      stone+=rock*bounce*bounce*vec3(.746,.559,.314);
      vec3 base=mix(stone,reflected,wet*(.33+.538*fresnel));
      base*=.91+.19*noise(chip*.33);
      // A continuous, rough microfacet lobe catches lamps even just outside the screen.
      vec2 s=(cracks-.5)*.102+(edged-.5)*.116+vec2(grit-.5)*.129;
      vec3 bn=normalize(vec3(s.x,1.,s.y));
      float twinkle=pow(edged.y*.4+grit*.32+cracks.x*.28,12.);
      base+=cool*(.014+twinkle*.86)*(.37+wet)*(1.-pit*.82);
      float shopX=grid.x<7.?-7.02:21.61;
      float pitch=grid.x<7.?13.25:15.6;
      float center=grid.x<7.?26.9:28.97;
      float closest=center+pitch*floor((grid.y-center)/pitch+.5);
      for(int i=0;i<5;i++){
        vec3 lightPos=i==0?vec3(.53,.48,.13):i==1?vec3(.48,1.9,-4.1):i==2?vec3(1.74,3.,-7.8):vec3(-.78,1.38,-5.47);
        vec3 tint=i==0?fire*2.47:i==1?cool*.39:i==2?cool*.65:fire*2.46;
        vec3 ray=lightPos-shore;
        vec3 E=normalize(mat3(worldToLocal)*eye);
        if(i>=2){
          float dz=i==2?-2.234:i==3?2.693:(eye.z<0.?pitch-2.3:-pitch+2.3);
          tint=fire*(i==2?7.:i==3?4.63:5.57);
          ray=vec3(shopX,2.1,closest+dz)-world;
          E=eye;
        }
        vec3 H=normalize(normalize(ray)+E);
        float lobe=max(.0,dot(H,bn));
        float spec=.105*pow(lobe,37.)+.82*pow(lobe,267.);
        base+=tint*spec*(.13+.84*wet)/(1.+.056*dot(ray,ray))*(.47+grit*grit*1.82);
      }
      float occl=1.-.76*exp(-pow(abs(length(shore.xz)-.762)*18.,2.));
      occl*=.176+.824*room.a;
      occl*=touch(toeA,grid)*touch(toeB,grid);
      vec2 paw=grid-cat.xz;
      occl*=1.-.721*exp(-dot(paw,paw)*6.-max(0.,cat.y)*2.);
      base*=occl*(1.-.72*pit);
      gl_FragColor=vec4(mix(base,vec3(.116,.161,.196),1.-exp(-dist*dist*.000133)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
}

// Cast iron at the rim has pitting in three dimensions. UVs on a cylinder alone
// stretch fine scratches into strips when looking at the edge of the cover.
export function weather(material, scale, distress, enamel = false) {
  if (enamel) material.defines = { ...material.defines, COURIER_ENAMEL: 1 }
  material.onBeforeCompile = (sh) => {
    sh.uniforms.wear = { value: distress }
    sh.uniforms.granularity = { value: scale }
    sh.vertexShader =
      'varying vec3 vRelief;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   vec3 dim=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
   vRelief=position;
   #ifdef USE_INSTANCING
   vRelief=(instanceMatrix*vec4(vRelief,1.)).xyz;
   #endif
   vRelief*=dim;
  `
      )
    sh.fragmentShader =
      'varying vec3 vRelief;uniform float wear,granularity;\n' +
      grain +
      '\n' +
      sh.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   #include <color_fragment>
   vec3 surf = vRelief*granularity;
   vec2 g=vec2(surf.x+surf.z*.622,surf.y-surf.z*.749);
   float m=noise(g*.162)*.34+noise(g*.59)*.27+noise(g*1.39)*.25+noise(g*2.91)*.14;
   float pits=1.-smoothstep(.319,.416,m);
   float chipping=1.-smoothstep(.23,.351,m*.61+.39*noise(g*1.4));
   float crust=noise(g*4.8);
   #ifdef COURIER_ENAMEL
     float wearPx=length(fwidth(g));
     crust=mix(crust,.5,smoothstep(.15,.83,wearPx));
     chipping*=1.-smoothstep(.47,1.12,wearPx);
     pits*=1.-.74*smoothstep(.45,1.23,wearPx);
   #endif
   diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.284,.165),pits*(wear>.7?.77:.37));
   diffuseColor.rgb*=.85+.34*crust;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.024,.017,.017),chipping*(wear>.7?.89:.28));
   `
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
   #include <normal_fragment_maps>
   vec3 mineral=vec3(noise(g*1.38),noise(vec2(surf.z-surf.y,surf.x+surf.y*.5)*1.63),crust)-.5;
   #ifdef COURIER_ENAMEL
     mineral*=1.-smoothstep(.28,1.19,wearPx);
     roughnessFactor=max(.417,roughnessFactor);
   #endif
   normal=normalize(normal+mat3(viewMatrix)*mineral*(.38+1.06*pits+.74*chipping)*wear);
   `
        )
  }
  material.customProgramCacheKey = () => 'metal' + distress + (enamel ? '-enamel' : '')
}
export function showers(k, root) {
  const rng = random(3128)
  const metal = k.mat(0xa0bace, 0.123, 0.91)
  const lit = k.lit(0xffe8ab, 2.07)
  const ice = k.lit(0xb3daff, 1.81)
  const jewels = group(root)
  const shard = k.own(new T.OctahedronGeometry(1))
  for (let j = 0; j < 1750; j++) {
    const a = rng() * tau,
      r = 0.79 + 1.94 * rng() ** 2
    const x = r * sin(a),
      z = r * cos(a)
    const b = 0.0008 + 0.0059 * rng() ** 4
    mesh(jewels, shard, metal, x, b * 0.26, z).scale.set(b, 0.52 * b, b)
    if (rng() > 0.34)
      mesh(jewels, shard, x > 0.35 ? ice : lit, x - 0.07 * b, b * 0.674, z + 0.21 * b).scale.set(
        0.34 * b,
        0.165 * b,
        b * 0.37
      )
  }
  k.batch(jewels)
  const p = new Float32Array(1300 * 3)
  const phase = Array.from({ length: 1300 }, () => [
    rng() * 18 - 9,
    rng() * 9,
    rng() * 12 - 11.6,
    0.8 + rng() * 0.4
  ])
  const geo = k.own(new T.BufferGeometry())
  const attr = new T.BufferAttribute(p, 3)
  geo.setAttribute('position', attr)
  const rain = new T.Points(
    geo,
    k.own(
      new T.PointsMaterial({
        color: 0xb4d6ff,
        size: 0.024,
        opacity: 0.46,
        depthWrite: false,
        transparent: true,
        map: k.softMap(),
        blending: T.AdditiveBlending
      })
    )
  )
  rain.frustumCulled = false
  root.add(rain)
  return (t) => {
    for (const [i, [x, y, z, rate]] of phase.entries()) {
      const drop = (y + t * rate * 3.56) % 9
      attr.setXYZ(i, x - drop * 0.059, 9 - drop, z + 0.07 * drop)
    }
    attr.needsUpdate = true
  }
}
