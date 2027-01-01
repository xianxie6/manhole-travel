import type { Group } from 'three'
import type { Repair } from '../../game/repair'
import type { Hardware } from './hardware'
import type { Spray } from './flow'

export type Rig = { k: Hardware; fixed: Group; moving: Group; spray: Spray; m: Repair }
export type Motion = (dt: number, time: number, closed: number, gentle: boolean) => void
export const smooth = (t: number) => {
  const u = Math.max(0, Math.min(1, t))
  return u * u * (3 - 2 * u)
}
