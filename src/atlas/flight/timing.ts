// Seconds after committing to the station. Keep sound, display state, geometry and
// the short black interval in the shaft on a single clock even when frames drop.
export const dive = {
  cloud: 1.154,
  clear: 1.445,
  roof: 2.42,
  quay: 3.18,
  unlock: 3.85,
  open: 4.367,
  drop: 4.81,
  under: 5.106,
  finish: 5.218
} as const

export const beats = [0, dive.cloud + 0.043, dive.roof, dive.quay, dive.unlock, dive.drop] as const

export const flightPhase = (t: number) =>
  t < dive.cloud ? 'flyover' : t < dive.unlock ? 'river' : t < dive.drop ? 'cover' : 'shaft'
