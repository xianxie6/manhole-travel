import * as T from 'three'

// Only rigid Stock instances are eligible. Each batch keeps the original
// order (including the tint) even when a mirror or a second visit reveals
// objects previously behind the camera. Never shrink its full-scene bounds.
function partition(mesh: T.InstancedMesh) {
  const count = mesh.count
  const color = mesh.instanceColor!
  const matrix = mesh.instanceMatrix
  const transforms = matrix.array.slice(),
    paint = color.array.slice()
  const bounds = new Float32Array(count * 4)
  const original = new T.Matrix4(),
    box = new T.Box3(),
    centre = new T.Vector3()
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
  if (!mesh.boundingSphere) mesh.computeBoundingSphere()
  for (let i = 0; i < count; i++) {
    mesh.getMatrixAt(i, original)
    box.copy(mesh.geometry.boundingBox!).applyMatrix4(original)
    box.getCenter(centre)
    centre.toArray(bounds, i * 4)
    bounds[i * 4 + 3] = centre.distanceTo(box.max) + 0.158 // room for the animated sprigs
  }
  const previous = Int32Array.from({ length: count }, (_, i) => i)
  color.setUsage(T.DynamicDrawUsage)
  matrix.setUsage(T.DynamicDrawUsage)
  const local = new T.Matrix4(),
    frustum = new T.Frustum()
  return (view: T.Matrix4) => {
    frustum.setFromProjectionMatrix(local.multiplyMatrices(view, mesh.matrixWorld))
    let n = 0,
      changed = false
    const planes = frustum.planes
    next: for (let i = 0; i < count; i++) {
      const x = bounds[i * 4],
        y = bounds[i * 4 + 1],
        z = bounds[i * 4 + 2],
        r = -bounds[i * 4 + 3]
      for (let j = 0; j < 6; j++) {
        const p = planes[j],
          d = p.normal
        if (d.x * x + d.y * y + d.z * z + p.constant < r) continue next
      }
      if (previous[n] !== i) {
        const start = i * 16,
          target = n * 16
        for (let j = 0; j < 16; j++) matrix.array[target + j] = transforms[start + j]
        for (let j = 0; j < 3; j++) color.array[n * 3 + j] = paint[i * 3 + j]
        previous[n] = i
        changed = true
      }
      n++
    }
    mesh.count = n
    if (changed) {
      for (const buffer of [matrix, color]) {
        // A hidden parent can skip the upload for one pass. Keep any
        // dirty tail until the renderer has actually consumed that range.
        const length = Math.max(buffer.updateRanges[0]?.count ?? 0, n * buffer.itemSize)
        buffer.clearUpdateRanges()
        buffer.addUpdateRange(0, length)
        buffer.needsUpdate = true
      }
    }
  }
}

export function skylineClip(scene: T.Scene) {
  const groups: ReturnType<typeof partition>[] = []
  scene.traverse((o) => {
    if (
      !(o instanceof T.InstancedMesh) ||
      !o.userData.stock ||
      o.count < 22 ||
      !o.instanceColor ||
      o.morphTexture
    )
      return
    if (Object.values(o.geometry.attributes).some((a) => a instanceof T.InstancedBufferAttribute)) return
    groups.push(partition(o))
  })
  const view = new T.Matrix4()
  return (camera: T.Camera) => {
    view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    for (const update of groups) update(view)
  }
}
