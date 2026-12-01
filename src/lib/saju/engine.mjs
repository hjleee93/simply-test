import lunarLibrary from 'lunar-javascript'
import KoreanLunarCalendar from 'korean-lunar-calendar'

export const STEMS = [...'甲乙丙丁戊己庚辛壬癸']
export const BRANCHES = [...'子丑寅卯辰巳午未申酉戌亥']
export const STEM_NAMES = [...'갑을병정무기경신임계']
export const BRANCH_NAMES = [...'자축인묘진사오미신유술해']
export const ELEMENTS = ['목', '화', '토', '금', '수']
const BRANCH_ELEMENTS = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]
const HARMONY = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]
const GENERATES = [1, 2, 3, 4, 0]
export const CALCULATION_VERSION = 'kst-60-v2'
const { Solar } = lunarLibrary

export function pillarForIndex(index) {
  if (!Number.isInteger(index) || index < 0 || index > 59) throw new Error('일주 번호를 확인해주세요.')
  return STEMS[index % 10] + BRANCHES[index % 12]
}

export function pillarName(pillar) {
  const stem = STEMS.indexOf(pillar?.[0])
  const branch = BRANCHES.indexOf(pillar?.[1])
  return stem < 0 || branch < 0 ? '' : STEM_NAMES[stem] + BRANCH_NAMES[branch]
}

export function pillarIndex(pillar) {
  for (let index = 0; index < 60; index++) if (pillarForIndex(index) === pillar) return index
  throw new Error('사주 계산 결과를 확인하지 못했어요.')
}

function calendarDate(input) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? '')) throw new Error('생년월일을 모두 입력해주세요.')
  const [year, month, day] = input.date.split('-').map(Number)
  if (year < 1900 || year > 2050) throw new Error('1900~2050년 생년월일을 지원해요.')
  if (!['solar', 'lunar'].includes(input.calendar)) throw new Error('양력 또는 음력을 선택해주세요.')
  if (typeof input.leapMonth !== 'boolean') throw new Error('윤달 여부를 확인해주세요.')
  if (input.calendar === 'solar' && input.leapMonth) throw new Error('윤달은 음력에서만 선택할 수 있어요.')
  const converter = new KoreanLunarCalendar()
  const valid = input.calendar === 'lunar'
    ? converter.setLunarDate(year, month, day, input.leapMonth)
    : converter.setSolarDate(year, month, day)
  if (!valid) throw new Error('존재하지 않는 날짜 또는 윤달이에요. 생년월일을 확인해주세요.')
  // Some older converters silently accept an invalid leap month. Check the round-trip too.
  if (input.calendar === 'lunar') {
    const back = converter.getLunarCalendar()
    if (back.year !== year || back.month !== month || back.day !== day ||
        Boolean(back.intercalation) !== input.leapMonth) throw new Error('해당 연도에 없는 윤달이에요.')
  }
  return converter.getSolarCalendar()
}

function atKoreanTime(date, hour, minute) {
  return Solar.fromYmdHms(date.year, date.month, date.day, hour, minute, 0)
}

function yearMonthAt(date, hour, minute, offsetMinutes = 0) {
  // Upstream solar terms are China standard time (UTC+8).
  // Shift ONLY the instant used for year/month term boundaries, never the Korean day/hour.
  const instant = new Date(Date.UTC(date.year, date.month - 1, date.day, hour - 1, minute + offsetMinutes))
  const chart = Solar.fromYmdHms(instant.getUTCFullYear(), instant.getUTCMonth() + 1,
    instant.getUTCDate(), instant.getUTCHours(), instant.getUTCMinutes(), 0).getLunar().getEightChar()
  return [chart.getYear(), chart.getMonth()]
}

export function elementCounts(pillars) {
  const counts = [0, 0, 0, 0, 0]
  for (const pillar of pillars) {
    if (!pillar) continue
    const stem = STEMS.indexOf(pillar[0])
    const branch = BRANCHES.indexOf(pillar[1])
    if (stem < 0 || branch < 0) throw new Error('올바르지 않은 사주 글자예요.')
    counts[Math.floor(stem / 2)]++
    counts[BRANCH_ELEMENTS[branch]]++
  }
  return counts
}

export function dominantElement(counts) {
  if (!Array.isArray(counts) || counts.length !== 5) throw new Error('오행 분포를 확인해주세요.')
  const max = Math.max(...counts)
  const leaders = counts.map((value, index) => value === max ? index : -1).filter(index => index >= 0)
  return leaders.length === 1 ? leaders[0] : null
}

export function calculateSaju(input) {
  if (!input || !['male', 'female'].includes(input.gender)) throw new Error('성별을 선택해주세요.')
  if (!['midnight', 'zi'].includes(input.dayBoundary)) throw new Error('날짜 변경 기준을 확인해주세요.')
  const solar = calendarDate(input)
  const knownTime = input.time !== null
  if (knownTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time ?? '')) {
    throw new Error('태어난 시간을 시·분으로 입력하거나 시간 모름을 선택해주세요.')
  }
  const [hour, minute] = knownTime ? input.time.split(':').map(Number) : [12, 0]
  const chart = atKoreanTime(solar, hour, minute).getLunar().getEightChar()
  chart.setSect(input.dayBoundary === 'zi' ? 1 : 2)
  const [year, month] = yearMonthAt(solar, hour, minute)
  const day = chart.getDay()
  // Both upstream conventions keep 23:00–00:59 as one continuous 子 hour.
  // Sect 2 changes only the day at midnight; its late-子 hour uses the next day's stem.
  // Do not recompute that hour from sect 2's still-current day stem.
  const time = knownTime ? chart.getTime() : null
  const pillars = [year, month, day, time]
  const warnings = []
  if (knownTime && hour === 23) warnings.push(input.dayBoundary === 'midnight'
    ? '23시대는 일주를 당일로 두고 시주는 다음 날 자시로 계산하는 야자시 방식을 사용했어요. 23시 일주 변경 방식과는 기본 캐릭터가 달라질 수 있어요.'
    : '23시부터 다음 날 일주와 자시로 계산했어요. 자정 일주 변경 방식과는 기본 캐릭터가 달라질 수 있어요.')
  if (knownTime && yearMonthAt(solar, hour, minute, -2).join('') !== yearMonthAt(solar, hour, minute, 2).join('')) {
    warnings.push('절입 시각 전후 2분 이내예요. 입력은 분 단위이고 절입 계산에는 초 단위 차이가 있어 연주·월주를 확정하기 어려워요. 출생기록과 전문 만세력으로 경계를 다시 확인해주세요.')
  }
  if (!knownTime) {
    warnings.push('시간을 몰라 시주는 제외했어요. 오행 분포는 여섯 글자 기준이에요.')
    const early = yearMonthAt(solar, 0, 0)
    const late = yearMonthAt(solar, 23, 59)
    if (early.join('') !== late.join('')) warnings.push('절기 경계일이라 연주·월주는 정오 기준 잠정값이에요. 시간을 알면 다시 확인해주세요.')
    if (input.dayBoundary === 'zi') warnings.push('23시 일주 변경 기준을 선택했어요. 실제 출생이 23시 이후라면 기본 캐릭터도 달라질 수 있어요.')
  }
  const counts = elementCounts(pillars)
  const yangYear = STEMS.indexOf(year[0]) % 2 === 0
  return {
    version: CALCULATION_VERSION, pillars, counts,
    characterIndex: pillarIndex(day), dominant: dominantElement(counts),
    knownTime, warnings, dayBoundary: input.dayBoundary,
    flowDirection: yangYear === (input.gender === 'male') ? '순행' : '역행',
    solarDate: [solar.year, String(solar.month).padStart(2, '0'), String(solar.day).padStart(2, '0')].join('-'),
  }
}

export function characterAffinity(leftIndex, rightIndex) {
  pillarForIndex(leftIndex)
  pillarForIndex(rightIndex)
  const left = leftIndex % 12
  const right = rightIndex % 12
  if (HARMONY[left] === right) return { kind: 'harmony', reason: '일지 ' + BRANCHES[left] + '·' + BRANCHES[right] + '는 육합 짝이에요. 두 글자의 결합 관계를 참고했으며 합화 성립이나 실제 좋은 궁합을 뜻하지 않아요.' }
  if ((left + 6) % 12 === right) return { kind: 'tension', reason: '일지 ' + BRANCHES[left] + '·' + BRANCHES[right] + '는 충 짝이에요. 마주 보는 관계를 다른 리듬으로 표현했으며 실제 불화나 나쁜 궁합을 뜻하지 않아요.' }
  if (GENERATES[Math.floor((leftIndex % 10) / 2)] === Math.floor((rightIndex % 10) / 2) ||
      GENERATES[Math.floor((rightIndex % 10) / 2)] === Math.floor((leftIndex % 10) / 2)) {
    return { kind: 'support', reason: '일간 오행의 상생 관계를 모티프로 한 조합이에요. 서로의 강점을 응원하는 친구로 표현했어요.' }
  }
  return { kind: 'different', reason: '서로의 차이를 천천히 알아가는 조합이에요. 캐릭터 상성은 실제 관계를 결정하지 않아요.' }
}

export function branchRelation(left, right) {
  const a = BRANCHES.indexOf(left)
  const b = BRANCHES.indexOf(right)
  if (a < 0 || b < 0) throw new Error('합충을 비교할 지지를 확인해주세요.')
  if (HARMONY[a] === b) return 'harmony'
  if ((a + 6) % 12 === b) return 'tension'
  return null
}

export function findCharacterMatches(index) {
  pillarForIndex(index)
  const all = Array.from({ length: 60 }, (_, i) => i).filter(i => i !== index)
  return {
    good: all.filter(i => characterAffinity(index, i).kind === 'harmony'),
    tension: all.filter(i => characterAffinity(index, i).kind === 'tension'),
  }
}

// Sharing includes derived character/element data only: no birth date, time or gender.
export function encodeReading(reading) {
  return new URLSearchParams({
    v: '1', c: String(reading.characterIndex), e: reading.counts.join('.'),
    k: reading.knownTime ? '1' : '0',
  }).toString()
}

export function decodeReading(search) {
  const params = new URLSearchParams(search)
  if (!params.has('c')) return null
  if (params.get('v') !== '1' || !/^(?:[0-9]|[1-5][0-9])$/.test(params.get('c') ?? '') ||
      !/^[0-8](?:\.[0-8]){4}$/.test(params.get('e') ?? '') || !['0', '1'].includes(params.get('k'))) return null
  const characterIndex = Number(params.get('c'))
  const counts = params.get('e').split('.').map(Number)
  const knownTime = params.get('k') === '1'
  if (counts.reduce((a, b) => a + b, 0) !== (knownTime ? 8 : 6)) return null
  return { version: CALCULATION_VERSION, characterIndex, counts, knownTime, dominant: dominantElement(counts), shared: true }
}
