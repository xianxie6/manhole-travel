import * as T from 'three'
import { type Kit, mesh, triangles, random, tau } from '../kit'
import type { Layout } from '../../game/street'
import { grain, colors } from '../wet'
import { glassSky } from './sky'
import type { Stage } from '../stage'

/** A silhouette at each depth. The heights close at 2π and share their
 * endpoints so the view also holds up on the return from the second well. */
export function ranges(k: Kit, stage: Stage, scene: T.Scene, l: Layout) {
  const { city } = l
  const sand = city.style === 'sun' || ['开罗', '敦煌', '嘉峪关', '张掖', '喀什'].includes(city.name)
  const snowy =
    city.style === 'alpine' ||
    [
      '温哥华',
      '莫斯科',
      '林芝',
      '拉萨',
      '日喀则',
      '大理',
      '丽江',
      '伊宁',
      '格尔木',
      '乌鲁木齐',
      '西宁',
      '廷布'
    ].includes(city.name)
  const valley = (l.canal && !snowy) || city.name === '悉尼'
  const fog = scene.fog as T.FogExp2
  const rng = random(237721 + city.i * 7739)
  const light = glassSky(stage, l).sunRay
  const mat = k.own(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        tint: { value: fog.color },
        sun: light,
        leaf: { value: new T.Color(sand ? 0xbf8c5f : snowy ? 0x415362 : 0x34574d) },
        rock: { value: new T.Color(sand ? 0xf7cd9a : snowy ? 0x76839a : 0x596d63) },
        snow: { value: snowy ? 1 : 0 },
        dry: { value: sand ? 1 : 0 }
      },
      vertexShader: `
      varying vec3 pos,n;
      void main(){
        pos=position;n=normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
      fragmentShader:
        grain +
        `
      uniform vec3 tint,sun,leaf,rock;
      uniform float snow,dry;
      varying vec3 pos,n;
      void main(){
        vec3 ray=normalize(pos-cameraPosition);
        vec3 dir=normalize(n);
        if(dir.y<0.)dir=-dir;
        float d=length(pos-cameraPosition);
        float grain=noise(pos.xz*.537)+.41*noise(pos.yz*1.27);
        float strata=noise(vec2(pos.x*.05+pos.z*.138,pos.y*1.64));
        float sunlit=max(.0,dot(dir,normalize(sun+vec3(.0,.313,.0))));
        vec3 soil=mix(leaf,rock,smoothstep(.52,1.34,grain+strata*.52));
        float cap=snow*smoothstep(17.,27.,pos.y+dir.y*4.8+grain*4.);
        soil=mix(soil,vec3(.947,.956,.944),cap);
        vec3 c=soil*vec3(.422,.499,.709)+soil*vec3(1.32,1.071,.647)*sunlit;
        float sunset=pow(max(0.,dot(sun,ray)),8.);
        vec3 haze=mix(tint,vec3(.779,.521,.39),sunset*.677);
        c=mix(c,haze,clamp(.168+.519*smoothstep(61.,261.,d)-dry*.151,.13,.865));
        gl_FragColor=vec4(c,1.);
        ${colors}
      }
    `
    })
  )
  for (let row = 0; row < 3; row++) {
    const offset = tau * rng()
    const n = 438,
      m = 9
    const pts: number[] = [],
      idx: number[] = []
    const h = (valley ? 7.6 : snowy ? (l.lake ? 39 : 21.36) : sand ? 14.9 : 18.5) * (0.64 + 0.277 * row)
    const ridge = (a: number) =>
      0.82 +
      0.216 * Math.sin(a * 9 + offset) +
      0.187 * Math.cos(a * 3 + offset) +
      0.173 * Math.sin(a * 17 - offset) +
      0.091 * Math.cos(a * 39) +
      0.034 * Math.sin(a * 93 + offset) +
      0.024 * Math.sin(a * 148)
    for (let i = 0; i <= n; i++) {
      const a = (tau * i) / n
      const quiet = 0.96 - 0.632 * Math.pow(Math.max(0, Math.cos(a - l.facing - 0.152)), 17)
      const top = h * ridge(a) * quiet
      for (let j = 0; j <= m; j++) {
        const t = j / m
        const r =
          96 + row * 41 + 35 * t + 6 * Math.sin(a * 12 + offset) + 4 * Math.cos(a * 16 + offset + t * 2.134)
        const elevation = top * (0.63 * ridge(a + 0.123 * (1 - t)) + 0.5) * t ** 1.43
        const y =
          -4.78 +
          4.78 * t +
          elevation +
          1.41 * (0.1 + t) * Math.sin(44 * a + offset + 3 * t) +
          0.574 * Math.sin(191 * a + row + t * 17)
        pts.push(Math.sin(a) * r, y, -Math.cos(a) * r)
        const q = i * (m + 1) + j
        if (i && j) idx.push(q, q - 1, q - m - 1, q - m - 1, q - 1, q - m - 2)
      }
    }
    mesh(scene, k.own(triangles(pts, undefined, idx)), mat)
  }
}
