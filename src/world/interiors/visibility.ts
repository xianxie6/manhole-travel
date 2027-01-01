import * as T from 'three'

/** Per-bank clipping for the straight reservoir rooms. An ordinary instanced
 * batch can still draw every tree when just one leaf is in the frustum.
 * Keep the initial full bounds for conservative camera and mirror tests.
 * Only the visible prefix of the matrix buffer is replaced, in original order.
 * The first frame is left intact so all materials can be uploaded at entry. */
export function roomBays(parts: T.Object3D[]) {
  const boxes = new T.Box3()
  const matrix = new T.Matrix4()
  const rows = parts.flatMap((obj) => {
    if (
      !(obj instanceof T.InstancedMesh) ||
      obj.count < 2 ||
      obj.instanceColor ||
      obj.morphTexture ||
      !obj.visible
    )
      return []
    const geometry = obj.geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    const pre = new Float32Array(obj.count)
    const post = new Float32Array(obj.count)
    for (let i = 0; i < obj.count; i++) {
      obj.getMatrixAt(i, matrix)
      boxes.copy(geometry.boundingBox!).applyMatrix4(matrix)
      pre[i] = boxes.min.z
      post[i] = boxes.max.z
    }
    const src = obj.instanceMatrix.array.slice()
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    return [{ obj, pre, post, src }]
  })
  let previous = Infinity,
    orientation = 0,
    initialized = false
  return (z: number, direction: number) => {
    if (!initialized) {
      initialized = true
      return
    }
    if (Math.abs(z - previous) < 3 && direction === orientation) return
    previous = z
    orientation = direction
    // The track only bends beyond the doors. The camera boom, water mirror
    // and photo lens all fit inside the margin behind the skater. Open both
    // ends during the U turn. Visibility beyond 116 m is lost in the mist.
    const back = z - (direction < 0 ? 26 : 116)
    const front = z + (direction > 0 ? 26 : 116)
    for (const { obj, pre, post, src } of rows) {
      let n = 0
      const buffer = obj.instanceMatrix
      for (let i = 0; i < pre.length; i++) {
        if (pre[i] > front || post[i] < back) continue
        const dst = n++ * 16
        for (let k = 0; k < 16; k++) buffer.array[dst + k] = src[i * 16 + k]
      }
      obj.visible = n > 0
      obj.count = n
      if (n) buffer.needsUpdate = true
    }
  }
}
