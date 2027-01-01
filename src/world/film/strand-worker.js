import { Group } from 'three'
import { Kit } from '../kit'
import { recordGeometry } from './sculpt'
import { makeHead, makeMole, makeSleeve } from './mole'
import { makeKitten } from './kitten'
import { materials } from './details'

// No WebGL context in this worker. Both the player and the close-up actors
// use the exact same surface and grooming code as the synchronous fallback.
self.onmessage = ({ data: part }) => {
  const k = new Kit()
  const bank = recordGeometry(k)
  const paint = Object.fromEntries(
    'yellow aged black iron steel copper leather nose glass'.split(' ').map((key) => [key, k.mat(0x543121)])
  )
  const buffers = []
  const coatings = new Map()
  if (part === 'traveller') {
    makeHead(k, new Group(), paint, {}, false)
    for (const side of ['L', 'R']) {
      makeSleeve(k, new Group(), side, {})
    }
    const finish = materials(k)
    for (const [key, material] of Object.entries(finish)) {
      if (!material.bumpMap) continue
      const canvas = material.map.image
      const color = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
      const height = material.bumpMap.image.data
      coatings.set(key === 'nose' ? 'skin' : key, { paint: color, height })
      buffers.push(color.data.buffer, height.buffer)
    }
  } else {
    makeMole(k, new Group(), paint, {})
    makeKitten(k, new Group(), paint, {})
  }
  for (const { attrs, index } of bank.values()) {
    buffers.push(index.buffer, ...attrs.map((a) => a.values.buffer))
  }
  self.postMessage(part === 'traveller' ? { bank, coatings } : bank, buffers)
  self.close()
}
