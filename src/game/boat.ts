import { clamp, lerp, mod } from './travel'

const { sin, cos, atan2, exp, max } = Math
const tau = 2 * Math.PI
const ascend = (x: number) => {
  const s = clamp(x, 0, 1)
  return s * s * (3 - 2 * s)
}
export const circuitDuration = 24.6

/** The skiff sits inside the centre arch until the second intervention. Once
 * restored, its path keeps the swinging bow clear of both stone abutments. */
export function paperTrip(count: number, clock: number, elapsed: number) {
  const t = count === 3 && elapsed >= 0 ? mod(elapsed, circuitDuration) : -1
  const launch = clamp((t - 0.83) / 0.77, 0, 1),
    returning = clamp((t - 22.34) / 0.77, 0, 1)
  const aboard = launch - returning
  const up = 4 * aboard * (1 - aboard)
  const wake = count === 0 ? 0 : count === 1 ? 0.56 : 1
  const lap = count === 2 ? (clock - 5.81) / 20.24 : clamp((t - 1.86) / 20.24, 0, 1)
  const phase = tau * lap
  const path = (1 - cos(phase)) * 0.5
  const x = count < 2 ? 3.95 : 1.639 + path * 3.97 + sin(phase) * 0.723
  const z = count < 2 ? 11.566 : 22.226 - path * 21.36
  const yaw = count < 2 ? -0.58 : atan2(1.985 * sin(phase) + 0.723 * cos(phase), -10.68 * sin(phase))
  const loadTime = max(0, t - 1.6)
  const fall = sin(loadTime * 9.5) * exp(-loadTime * 2.81)
  const bob = sin(clock * 2.31) * 0.017 + cos(1.137 * clock) * 0.009
  const y = -0.429 + bob * wake - aboard * 0.031 - 0.092 * fall
  const turn = ascend((t - 0.126) / 0.533) * (1 - ascend((t - 23.22) / 0.82))
  const bow = ascend((t - 21.62) / 0.56)
  const crouch =
    ascend((t - 0.473) / 0.319) -
    ascend((t - 0.791) / 0.178) +
    ascend((t - 22.054) / 0.25) -
    ascend((t - 22.336) / 0.189)
  // 0.77 s of free flight moves a small animal about 3 m forward, 0.73 m up.
  return {
    x,
    y,
    z,
    yaw,
    roll: (0.031 * cos(clock * 1.594) + 0.098 * fall) * wake,
    pitch: 0.042 * wake * sin(clock * 2.135),
    aboard,
    air: 0.726 * up,
    turn,
    bow,
    crouch,
    flight: sin(tau * aboard) * (returning > 0 ? -1 : 1),
    wake: lerp(wake, 1.8, Math.abs(fall))
  }
}
