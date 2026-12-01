import { ELEMENT_STORIES } from './daily.mjs'
import { encodeReading } from './engine.mjs'

export function equipmentFor(selection) {
  if (!selection || !Number.isInteger(selection.elementIndex) || !Number.isInteger(selection.itemIndex)) return null
  const story = ELEMENT_STORIES[selection.elementIndex]
  const item = story?.items[selection.itemIndex]
  return item ? { elementIndex: selection.elementIndex, itemIndex: selection.itemIndex, item, emoji: story.emoji, color: story.color } : null
}

export function playStorageKey(reading) {
  return 'simply:saju-play:v1:' + encodeReading(reading)
}

const empty = () => ({ equipment: null, completedDay: null })
export function readPlayState(storage, reading) {
  try {
    const value = JSON.parse(storage.getItem(playStorageKey(reading)))
    if (!value || typeof value !== 'object') return empty()
    const equipped = equipmentFor(value.equipment)
    const validDay = typeof value.completedDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.completedDay) &&
      new Date(value.completedDay + 'T00:00:00Z').toISOString().slice(0, 10) === value.completedDay
    return { equipment: equipped ? { elementIndex: equipped.elementIndex, itemIndex: equipped.itemIndex } : null,
      completedDay: validDay ? value.completedDay : null }
  } catch { return empty() }
}

export function writePlayState(storage, reading, value) {
  try {
    const equipped = equipmentFor(value.equipment)
    // 출생정보·원국·생활 상황·이전 날짜의 완료 이력은 쓰지 않는다.
    storage.setItem(playStorageKey(reading), JSON.stringify({
      equipment: equipped ? { elementIndex: equipped.elementIndex, itemIndex: equipped.itemIndex } : null,
      completedDay: value.completedDay,
    }))
    return true
  } catch { return false }
}
