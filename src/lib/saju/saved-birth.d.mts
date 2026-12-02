import type { BirthInput } from './engine.mjs'
export const SAVED_BIRTH_KEY: string
export function readSavedBirth(storage: Pick<Storage, 'getItem'>): BirthInput | null
export function saveBirthToDevice(storage: Pick<Storage, 'setItem'>, input: BirthInput): boolean
export function deleteSavedBirth(storage: Pick<Storage, 'removeItem'>): boolean
