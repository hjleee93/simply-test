import type { ReadingCard } from './engine.mjs'
export type EquipmentSelection = { elementIndex: number; itemIndex: number }
export type Equipment = EquipmentSelection & { item: string; emoji: string; color: string }
export type SajuPlayState = { equipment: EquipmentSelection | null; completedDay: string | null }
export function equipmentFor(selection: EquipmentSelection | null): Equipment | null
export function playStorageKey(reading: ReadingCard): string
export function readPlayState(storage: Pick<Storage, 'getItem'>, reading: ReadingCard): SajuPlayState
export function writePlayState(storage: Pick<Storage, 'setItem'>, reading: ReadingCard, value: SajuPlayState): boolean
