import { calculateSaju } from './engine.mjs'

export const SAVED_BIRTH_KEY = 'simply:saju-birth:v1'

function cleanBirth(input) {
  if (!input || typeof input !== 'object' || typeof input.date !== 'string' ||
      !(input.time === null || typeof input.time === 'string') || typeof input.leapMonth !== 'boolean') throw Error('출생정보를 확인해주세요.')
  const clean = { date: input.date, time: input.time, calendar: input.calendar, leapMonth: input.leapMonth,
    gender: input.gender, dayBoundary: input.dayBoundary }
  calculateSaju(clean)
  return clean
}

export function readSavedBirth(storage) {
  try {
    const saved = JSON.parse(storage.getItem(SAVED_BIRTH_KEY))
    return saved?.version === 1 ? cleanBirth(saved.input) : null
  } catch { return null }
}

// 이 함수는 사용자가 직접 저장을 선택한 이벤트에서만 호출한다.
export function saveBirthToDevice(storage, input) {
  const clean = cleanBirth(input)
  try { storage.setItem(SAVED_BIRTH_KEY, JSON.stringify({ version: 1, input: clean })); return true }
  catch { return false }
}

export function deleteSavedBirth(storage) {
  try { storage.removeItem(SAVED_BIRTH_KEY); return true } catch { return false }
}
