/** An original eleven-pipe phrase. Metering by position keeps the stops
 * audible in reverse, even with variable cruise speed or a stationary skater. */
export const pipes = [293.665, 440, 587.33, 659.255, 493.883, 391.995, 329.628, 440, 369.994, 220, 293.665]
export const bayLength = 12
export const pipeCentre = (i: number) => (i + 0.5) * bayLength
export function pipeAt(position: number) {
  const i = Math.floor(position / bayLength)
  if (i < 0 || i >= pipes.length) return -1
  return Math.abs(position - pipeCentre(i)) < 3.16 ? i : -1
}
export function pipePressure(position: number, i: number) {
  const u = Math.min(1, Math.max(0, (4.169 - Math.abs(position - pipeCentre(i))) / 2.043))
  return u * u * (3 - 2 * u)
}
