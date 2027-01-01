import { dive } from './timing'

// Non-uniform monotone Hermite interpolation: positions settle without overshoot
// at a hold, with continuous velocity, even as metres become centimetres.
function track(points: number[][]) {
  const tangents = points.map((p, i) =>
    p.map((x, j) => {
      const a = points[i - 1],
        b = points[i + 1]
      const l = a ? (x - a[j]) / (p[0] - a[0]) : 0
      const r = b ? (b[j] - x) / (b[0] - p[0]) : 0
      return i === 0 ? r : l * r <= 0 ? 0 : (2 * l * r) / (l + r)
    })
  )
  return (s: number) => {
    let i = 0
    while (i < points.length - 2 && points[i + 1][0] < s) i++
    const a = points[i],
      b = points[i + 1],
      d = b[0] - a[0]
    const t = Math.max(0, Math.min(1, (s - a[0]) / d))
    return a
      .map(
        (x, j) =>
          x +
          (b[j] - x) * t * t * (3 - 2 * t) +
          d * t * (1 - t) * ((1 - t) * tangents[i][j] - t * tangents[i + 1][j])
      )
      .slice(1)
  }
}

// Measured from the lid, in metres. The rail, the dome, and the promenade
// each pass the camera on the left. Separate heading from travel: the lens
// can linger on Pudong while the carriage keeps moving down the west bank.
// seconds, height, lateral, upstream, pitch, clockwise heading, roll, vertical FOV
export const riversideTrack = track([
  [dive.cloud, 774, -348, 1047, -0.597, 0.445, 0.199, 70],
  [1.435, 446, -216, 658, -0.416, 0.506, 0.154, 63],
  [1.76, 259, -136, 425, -0.241, 0.555, 0.075, 60.5],
  [2.021, 180, -105, 300, -0.169, 0.58, 0.047, 59],
  [2.283, 118, -82, 202, -0.174, 0.59, 0.015, 59.4],
  [dive.roof, 89, -69, 162, -0.205, 0.551, -0.019, 60.7],
  [2.639, 54.8, -47.3, 105, -0.264, 0.453, -0.08, 64],
  [2.81, 37.2, -31.5, 73, -0.31, 0.384, -0.104, 66.5],
  [3, 20.3, -15.7, 48, -0.301, 0.322, -0.073, 68.5],
  [dive.quay, 10.6, -6.7, 32.7, -0.216, 0.235, -0.023, 68.9],
  [3.428, 4.49, -3.15, 19.8, -0.098, 0.208, 0.02, 67.7],
  [3.626, 2.92, -2.65, 12.4, -0.128, 0.258, 0.028, 66.3],
  [dive.unlock, 2.637, -2.31, 6.61, -0.283, 0.413, 0.008, 65],
  [4.037, 2.506, -1.787, 3.306, -0.508, 0.658, -0.014, 63],
  [4.235, 2.28, -1.253, 1.611, -0.733, 0.923, -0.006, 61],
  [dive.open, 2.162, -1.135, 1.168, -0.825, 1.067, 0.009, 60.8],
  [4.608, 2.116, -1.139, 1.039, -0.849, 1.19, 0.018, 61.1],
  [dive.drop, 1.908, -1.028, 0.754, -0.935, 1.264, 0.005, 62.2],
  [5.003, 0.894, -0.22, 0.1, -1.314, 1.415, -0.073, 68.3],
  [dive.under, -0.97, -0.031, 0.02, -1.55, 1.465, -0.154, 75],
  [dive.finish, -6.61, -0.013, 0, -1.56, 1.537, -0.304, 83]
])
