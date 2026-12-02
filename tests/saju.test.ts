import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateSaju, characterAffinity, decodeReading, encodeReading, findCharacterMatches, pillarForIndex, pillarIndex } from '../src/lib/saju/engine.mjs'
import type { BirthInput } from '../src/lib/saju/engine.mjs'
import { dailyFortune, elementInventory, koreanDateKey } from '../src/lib/saju/daily.mjs'
import { characterFriendship } from '../src/lib/saju/friendship.mjs'
import { equipmentFor, playStorageKey, readPlayState, writePlayState } from '../src/lib/saju/play.mjs'
import { recommendSajuTests } from '../src/lib/saju/recommendations'
import { SAVED_BIRTH_KEY, readSavedBirth, saveBirthToDevice, deleteSavedBirth } from '../src/lib/saju/saved-birth.mjs'
import type { TestDefinition } from '../src/types/test'
import { createSajuResults, validateSajuResults } from '../src/lib/saju/catalog'

const birth: BirthInput = { date: '1986-05-29', time: '12:30', gender: 'female', calendar: 'solar', leapMonth: false, dayBoundary: 'midnight' }

test('explicit birth saving round-trips exact input conventions and excludes unrelated data', () => {
  const values = new Map<string, string>([['unrelated', 'keep']])
  const storage = { getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) }, removeItem: (key: string) => { values.delete(key) } }
  assert.equal(readSavedBirth(storage), null)
  for (const input of [birth, { ...birth, time: null, dayBoundary: 'zi' as const, gender: 'male' as const },
    { ...birth, date: '2017-05-01', calendar: 'lunar' as const, leapMonth: true }]) {
    assert.ok(saveBirthToDevice(storage, { ...input, privateContext: 'not saved' } as BirthInput))
    assert.deepEqual(readSavedBirth(storage), input)
    assert.ok(!values.get(SAVED_BIRTH_KEY)!.includes('privateContext'))
  }
  assert.ok(deleteSavedBirth(storage))
  assert.equal(readSavedBirth(storage), null)
  assert.equal(values.get('unrelated'), 'keep')
})

test('saved birth validation rejects corrupt data and handles blocked device storage', () => {
  for (const value of ['bad json', JSON.stringify({ version: 2, input: birth }),
    JSON.stringify({ version: 1, input: { ...birth, date: '1986-02-30' } }), JSON.stringify({ version: 1, input: { ...birth, time: '24:01' } })]) {
    assert.equal(readSavedBirth({ getItem: () => value }), null)
  }
  const blocked = { getItem: () => { throw Error('blocked') }, setItem: () => { throw Error('blocked') }, removeItem: () => { throw Error('blocked') } }
  assert.equal(readSavedBirth(blocked), null)
  assert.equal(saveBirthToDevice(blocked, birth), false)
  assert.equal(deleteSavedBirth(blocked), false)
  assert.throws(() => saveBirthToDevice({ setItem: () => { throw Error('must not write invalid birth') } }, { ...birth, date: 'bad' }))
})

test('all fifteen accessories resolve and invalid equipment is discarded', () => {
  const items = new Set<string>()
  for (let elementIndex = 0; elementIndex < 5; elementIndex++) for (let itemIndex = 0; itemIndex < 3; itemIndex++) {
    const item = equipmentFor({ elementIndex, itemIndex })!
    assert.ok(item.item && item.emoji && item.color)
    items.add(item.item)
  }
  assert.equal(items.size, 15)
  for (const selection of [null, { elementIndex: -1, itemIndex: 0 }, { elementIndex: 0, itemIndex: 3 }, { elementIndex: 1.5, itemIndex: 0 }]) {
    assert.equal(equipmentFor(selection), null)
  }
})

test('device play state stores only decoration and one completion date, never birth data or history', () => {
  const values = new Map<string, string>()
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value) } }
  const reading = calculateSaju(birth)
  const equipment = { elementIndex: 0, itemIndex: 1 }
  const state = { ...reading, equipment, completedDay: '2026-12-01', gender: birth.gender, birthDate: birth.date, birthTime: birth.time, history: ['2026-11-30'] }
  assert.ok(writePlayState(storage, reading, state))
  assert.deepEqual(readPlayState(storage, reading), { equipment, completedDay: '2026-12-01' })
  assert.deepEqual(Object.keys(JSON.parse(values.get(playStorageKey(reading))!)), ['equipment', 'completedDay'])
  const all = JSON.stringify([...values])
  for (const secret of [birth.date, birth.time!, birth.gender, 'solarDate', 'pillars', 'history']) assert.ok(!all.includes(secret))
  assert.deepEqual(readPlayState(storage, { ...reading, counts: [0, 2, 2, 2, 2] }), { equipment: null, completedDay: null })
  values.set(playStorageKey(reading), '{broken')
  assert.deepEqual(readPlayState(storage, reading), { equipment: null, completedDay: null })
  values.set(playStorageKey(reading), JSON.stringify({ equipment, completedDay: '2026-02-30' }))
  assert.equal(readPlayState(storage, reading).completedDay, null)
  const blocked = { getItem: () => { throw Error('blocked') }, setItem: () => { throw Error('blocked') } }
  assert.deepEqual(readPlayState(blocked, reading), { equipment: null, completedDay: null })
  assert.equal(writePlayState(blocked, reading, state), false)
})

test('character recommendations use published tests, respect interests and keep varied topics', () => {
  const now = new Date('2026-12-01T05:00:00Z')
  const fixture = (id: string, category: TestDefinition['category'], publishAt: string | undefined = '2026-11-01T00:00:00Z'): TestDefinition =>
    ({ id, title: id, description: '', category, publishAt, questions: [], results: [] })
  const tests = [fixture('current', 'self'), fixture('future', 'self', '2099-01-01'), fixture('bad-date', 'romance', 'bad'),
    fixture('no-date', 'self', undefined), fixture('self', 'self'), fixture('work', 'workplace'), fixture('people', 'relationship'),
    fixture('love', 'romance'), fixture('self', 'self'), { ...fixture('another-saju', 'self'), resultTemplate: 'saju' as const }]
  tests[3].publishAt = undefined
  const before = structuredClone(tests)
  const firstCategories = new Set<string>()
  for (let characterIndex = 0; characterIndex < 60; characterIndex++) {
    const picks = recommendSajuTests(tests, 'current', characterIndex, 'character', now)
    assert.equal(picks.length, 3)
    assert.equal(new Set(picks.map(item => item.test.category)).size, 3)
    assert.ok(picks.every(item => ['self', 'work', 'people', 'love'].includes(item.test.id) && item.reason.length > 10))
    firstCategories.add(picks[0].test.category)
  }
  assert.equal(firstCategories.size, 4)
  assert.deepEqual(recommendSajuTests(tests, 'current', 17, 'romance', now).map(item => item.test.id), ['love'])
  assert.deepEqual(recommendSajuTests([], 'current', 17, 'character', now), [])
  assert.deepEqual(tests, before)
})

test('friend stories cover all sixty recommendations and swap reciprocal advice with perspective', () => {
  const episodeKeys = new Set<string>()
  for (let self = 0; self < 60; self++) {
    const matches = findCharacterMatches(self)
    for (const [kind, indexes] of [['harmony', matches.good], ['tension', matches.tension]] as const) {
      const voices = new Set<string>()
      for (const friend of indexes) {
        const story = characterFriendship(self, friend)
        const reverse = characterFriendship(friend, self)
        assert.equal(story.kind, kind)
        assert.equal(story.pairKey, reverse.pairKey)
        assert.equal(story.title, reverse.title)
        assert.equal(story.toFriend, reverse.fromFriend, 'advice follows the recipient when the two people swap')
        assert.equal(story.fromFriend, reverse.toFriend)
        assert.ok(story.basis.includes(pillarForIndex(self)[1]) && story.basis.includes(pillarForIndex(friend)[1]))
        for (const key of ['title', 'scene', 'teamwork', 'watch', 'toFriend', 'fromFriend', 'conversation', 'mission', 'basis'] as const) {
          assert.ok(story[key].length > 10 && !story[key].includes('undefined'), key)
        }
        episodeKeys.add(story.pairKey)
        voices.add(story.teamwork + story.toFriend)
      }
      assert.equal(voices.size, 5, 'friends with the same branch keep their own character-style advice')
    }
  }
  assert.equal(episodeKeys.size, 12)
})

test('manual friend comparisons also explain support, unrelated and identical characters', () => {
  const kinds = new Set<string>()
  for (let self = 0; self < 60; self++) for (let friend = 0; friend < 60; friend++) {
    const story = characterFriendship(self, friend)
    assert.equal(story.kind, characterAffinity(self, friend).kind)
    assert.ok(story.scene && story.mission && story.toFriend && story.fromFriend)
    kinds.add(story.kind)
  }
  assert.equal(kinds.size, 4)
  assert.ok(characterFriendship(9, 39).teamwork.includes('역할이 겹칠 때'))
  for (const [self, friend] of [[-1, 0], [0, 60], [1.5, 2]]) assert.throws(() => characterFriendship(self, friend))
})

test('element inventory handles absent and tied-low elements without changing their counts', () => {
  const counts = [0, 3, 3, 0, 2]
  const inventory = elementInventory(counts)
  assert.deepEqual(inventory.filter(item => item.lowest).map(item => item.element), ['목', '금'])
  assert.deepEqual(inventory.filter(item => item.empty).map(item => item.element), ['목', '금'])
  assert.ok(inventory[0].items.includes('나무 책갈피'))
  assert.deepEqual(inventory.map(item => item.count), counts)
  assert.ok(elementInventory([1, 1, 1, 1, 2]).every(item => !item.empty))
  for (const invalid of [[], [0, 0, 0, 0, 0], [-1, 3, 2, 2, 2], [1.5, 1.5, 1, 2, 2]]) assert.throws(() => elementInventory(invalid))
})

test('daily fortune changes at Korean midnight and remains stable throughout one Korean day', () => {
  const reading = calculateSaju(birth)
  const morning = new Date('2026-12-01T00:00:00Z')
  const before = new Date('2026-12-01T14:59:59.999Z')
  const after = new Date('2026-12-01T15:00:00Z')
  assert.equal(koreanDateKey(before), '2026-12-01')
  assert.equal(koreanDateKey(after), '2026-12-02')
  assert.deepEqual(dailyFortune(reading, morning), dailyFortune(reading, before))
  assert.notEqual(dailyFortune(reading, before).dayPillar, dailyFortune(reading, after).dayPillar)
  assert.notEqual(dailyFortune(reading, before).mission, dailyFortune(reading, after).mission)
  assert.equal(dailyFortune(reading, new Date('1986-05-29T03:30:00Z')).dayPillar, '癸酉')
  assert.throws(() => koreanDateKey(new Date('invalid')))
})

test('all sixty daily cards work from shared non-birth data alone and preserve the original reading', () => {
  const time = new Date('2026-12-01T05:00:00Z')
  const titles = new Set<string>()
  const cards = new Set<string>()
  for (let index = 0; index < 60; index++) {
    const reading = { ...calculateSaju(birth), characterIndex: index }
    const original = structuredClone(reading)
    const shared = decodeReading(encodeReading(reading))!
    const fortune = dailyFortune(reading, time)
    assert.deepEqual(fortune, dailyFortune(shared, time))
    assert.deepEqual(reading, original)
    assert.ok(fortune.title && fortune.message && fortune.work && fortune.relationship && fortune.mission && fortune.item)
    assert.ok(!JSON.stringify(fortune).includes(birth.date))
    titles.add(fortune.title)
    cards.add(fortune.title + '|' + fortune.mission + '|' + fortune.item)
  }
  assert.equal(titles.size, 10)
  assert.equal(cards.size, 60)
  const unknown = calculateSaju({ ...birth, time: null })
  assert.ok(dailyFortune(unknown, time).item)
})

test('known solar reference and Korean hour', () => {
  const reading = calculateSaju(birth)
  assert.deepEqual(reading.pillars, ['丙寅', '癸巳', '癸酉', '戊午'])
  assert.equal(reading.characterIndex, 9)
  assert.equal(reading.counts.reduce((sum, count) => sum + count, 0), 8)
})

test('all 60 pillars are unique and have symmetric five-way harmony / tension groups', () => {
  assert.equal(new Set(Array.from({ length: 60 }, (_, index) => pillarForIndex(index))).size, 60)
  for (let index = 0; index < 60; index++) {
    assert.equal(pillarIndex(pillarForIndex(index)), index)
    const matches = findCharacterMatches(index)
    assert.equal(matches.good.length, 5)
    assert.equal(matches.tension.length, 5)
    for (const other of matches.good) {
      assert.equal(characterAffinity(index, other).kind, 'harmony')
      assert.equal(characterAffinity(other, index).kind, 'harmony')
    }
    for (const other of matches.tension) assert.equal(characterAffinity(index, other).kind, 'tension')
  }
})

test('Korean lunar leap-month date equals its solar date', () => {
  const lunar = calculateSaju({ ...birth, date: '2017-05-01', calendar: 'lunar', leapMonth: true })
  const solar = calculateSaju({ ...birth, date: '2017-06-24' })
  assert.equal(lunar.solarDate, '2017-06-24')
  assert.deepEqual(lunar.pillars, solar.pillars)
  assert.deepEqual(lunar.counts, solar.counts)
})

test('invalid dates, impossible leap months and malformed inputs are rejected', () => {
  for (const patch of [
    { date: '2025-02-30' }, { date: '2024-13-01' }, { date: '2024-00-00' },
    { date: '2017-03-01', calendar: 'lunar', leapMonth: true },
    { leapMonth: true }, { time: '24:00' }, { time: '' },
    { date: '0999-01-01' }, { date: '2051-01-01' }, { gender: '' }, { dayBoundary: '' },
  ]) assert.throws(() => calculateSaju({ ...birth, ...patch } as BirthInput))
})

test('unknown time omits the hour pillar and counts only six characters', () => {
  const reading = calculateSaju({ ...birth, time: null })
  assert.equal(reading.pillars[3], null)
  assert.equal(reading.counts.reduce((sum, count) => sum + count, 0), 6)
  assert.ok(reading.warnings.length)
  const boundary = calculateSaju({ ...birth, date: '2024-02-04', time: null })
  assert.ok(boundary.warnings.some(warning => warning.includes('절기')))
})

test('term boundaries use Korean UTC+9 rather than China UTC+8', () => {
  const before = calculateSaju({ ...birth, date: '2024-02-04', time: '17:00' })
  const after = calculateSaju({ ...birth, date: '2024-02-04', time: '18:00' })
  assert.equal(before.pillars[0], '癸卯')
  assert.equal(before.pillars[1], '乙丑')
  assert.equal(after.pillars[0], '甲辰')
  assert.equal(after.pillars[1], '丙寅')
  assert.equal(before.pillars[2], after.pillars[2])
})

test('23:00 and midnight day-boundary conventions are separate', () => {
  const before = calculateSaju({ ...birth, time: '22:59' })
  const midnight = calculateSaju({ ...birth, time: '23:30' })
  const zi = calculateSaju({ ...birth, time: '23:30', dayBoundary: 'zi' })
  const nextDay = calculateSaju({ ...birth, date: '1986-05-30', time: '00:30' })
  assert.equal(before.characterIndex, midnight.characterIndex)
  assert.equal(zi.characterIndex, (before.characterIndex + 1) % 60)
  assert.equal(zi.characterIndex, nextDay.characterIndex)
  assert.equal(zi.pillars[3], nextDay.pillars[3])
  assert.equal(midnight.pillars[3], nextDay.pillars[3])
  assert.equal(midnight.pillars[3], '甲子')
  assert.equal(calculateSaju({ ...birth, time: '00:30' }).pillars[3], '壬子')
  assert.ok(midnight.warnings.some(warning => warning.includes('야자시')))
})

test('gender affects traditional direction, never arbitrary character assignment', () => {
  const female = calculateSaju(birth)
  const male = calculateSaju({ ...birth, gender: 'male' })
  assert.equal(female.characterIndex, male.characterIndex)
  assert.deepEqual(female.pillars, male.pillars)
  assert.notEqual(female.flowDirection, male.flowDirection)
})

test('sharing round-trips derived data without date, birth time, gender or pillars', () => {
  const reading = calculateSaju(birth)
  const query = encodeReading(reading)
  const params = new URLSearchParams(query)
  assert.deepEqual([...params.keys()].sort(), ['c', 'e', 'k', 'v'])
  assert.ok(!query.includes('1986'))
  const decoded = decodeReading(query)
  assert.equal(decoded?.characterIndex, reading.characterIndex)
  assert.deepEqual(decoded?.counts, reading.counts)
  assert.ok(decoded?.shared)
  for (const invalid of ['c=60&v=1&e=1.1.1.1.4&k=1', 'c=00&v=1&e=1.1.1.1.4&k=1',
    'c=1&v=1&e=1.1.1.1.1&k=1', 'c=1&v=1&e=NaN&k=0', 'c=1&v=2&e=1.1.1.1.4&k=1']) {
    assert.equal(decodeReading(invalid), null)
  }
})

test('catalog contains 60 complete distinct characters and validates import / publication', () => {
  const results = createSajuResults()
  validateSajuResults(results)
  assert.equal(new Set(results.map(result => result.title)).size, 60)
  for (const result of results) assert.equal(result.saju?.pillar, pillarForIndex(result.saju!.index))
  const missingImages = results.map(result => ({ ...result, characterImage: '', saju: { ...result.saju!, atlasUrl: '' } }))
  assert.throws(() => validateSajuResults(missingImages, true), /이미지/)
  validateSajuResults(results, true)
  assert.throws(() => validateSajuResults(results.slice(1)), /60/)
  const duplicate = structuredClone(results)
  duplicate[1].saju!.index = 0
  duplicate[1].saju!.pillar = pillarForIndex(0)
  assert.throws(() => validateSajuResults(duplicate), /중복/)
  const ready = results.map(result => ({ ...result, characterImage: 'https://example.com/' + result.id + '.webp' }))
  validateSajuResults(ready, true)
})

import lunarLibrary from 'lunar-javascript'
import { basicInterpretation, contextualInterpretation, compareChartContext, tenGod, HIDDEN_STEMS, CLASSICAL_SOURCES, INTERPRETATION_VERSION } from '../src/lib/saju/interpretation.mjs'

const chineseRoles: Record<string, string> = {
  比肩: '비견', 劫财: '겁재', 食神: '식신', 伤官: '상관', 偏财: '편재', 正财: '정재',
  七杀: '편관', 正官: '정관', 偏印: '편인', 正印: '정인',
}

test('ten-god polarity and generation/control match all 100 upstream stem pairs', () => {
  const stems = [...'甲乙丙丁戊己庚辛壬癸']
  for (const day of stems) for (const other of stems) {
    assert.equal(tenGod(day, other), chineseRoles[lunarLibrary.LunarUtil.SHI_SHEN[day + other]], day + other)
  }
  assert.equal(tenGod('甲', '庚'), '편관')
  assert.equal(tenGod('甲', '辛'), '정관')
  assert.equal(tenGod('癸', '辛'), '편인')
  assert.throws(() => tenGod('x', '甲'))
})

test('hidden stem principal qi and classical source references are explicit for all sixty profiles', () => {
  assert.deepEqual(HIDDEN_STEMS.map(values => values[0]), [...'癸己甲乙戊丙丁己庚辛戊壬'])
  const validSources = new Set(CLASSICAL_SOURCES.map(source => source.id))
  for (let index = 0; index < 60; index++) {
    const profile = basicInterpretation(index)
    assert.equal(profile.dayPillar, pillarForIndex(index))
    assert.equal(profile.version, INTERPRETATION_VERSION)
    assert.equal(profile.hidden[0].principal, true)
    assert.equal(profile.principalRole, tenGod(profile.dayStem, profile.hidden[0].stem))
    assert.ok(profile.sources.every(id => validSources.has(id)))
    assert.ok(profile.mbtiReason.includes('고전의 MBTI 대응 규칙'))
    assert.ok(profile.classicalPhrase.length)
  }
})

test('same day pillar gains different month context without pretending to determine useful god', () => {
  const reading = calculateSaju(birth)
  const original = contextualInterpretation(reading)
  const alternate = contextualInterpretation({ ...reading, pillars: [reading.pillars[0], '丙子', reading.pillars[2], reading.pillars[3]] })
  assert.equal(original.dayPillar, alternate.dayPillar)
  assert.notEqual(original.month.name, alternate.month.name)
  assert.notEqual(original.month.principalRole, alternate.month.principalRole)
  assert.ok(original.month.adaptation.includes('용신을 정하지 않아요'))
  assert.ok(original.evidence.every(item => original.sources.includes(item.source)))
})

test('no hour generates no time stem or hour hidden stems; counts never determine the base narrative', () => {
  const reading = calculateSaju({ ...birth, time: null })
  const result = contextualInterpretation(reading)
  assert.ok(!result.visible.some(item => item.position === '시간'))
  assert.ok(!result.branches.some(item => item.position === '시지'))
  const changedCounts = contextualInterpretation({ ...reading, counts: [6, 0, 0, 0, 0], dominant: 0 })
  assert.equal(changedCounts.description, result.description)
  assert.equal(changedCounts.tag, result.tag)
  assert.ok(!('usefulGod' in result))
  assert.ok(!('strengthScore' in result))
})

import atlasBounds from '../src/lib/saju/atlas-bounds.json'
test('original nonuniform atlas has sixty measured regions within the source image', () => {
  assert.equal(atlasBounds.width, 1024)
  assert.equal(atlasBounds.height, 1536)
  assert.equal(atlasBounds.bounds.length, 60)
  assert.deepEqual(atlasBounds.bounds[9], [500, 178, 157, 163])
  for (const [x, y, width, height] of atlasBounds.bounds) {
    assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0)
    assert.ok(x + width <= atlasBounds.width && y + height <= atlasBounds.height)
  }
})

test('published KASI 2024 new-moon dates independently verify day pillars and Korean lunar conversion', () => {
  // KASI calendarData?search_year=2024, 음력 표의 양력 날짜와 일진. Month labels in that
  // table are lunar calendar labels, so they are intentionally NOT used as saju month pillars.
  const references = [
    ['02-10', '甲辰'], ['03-10', '癸酉'], ['04-09', '癸卯'], ['05-08', '壬申'],
    ['06-06', '辛丑'], ['07-06', '辛未'], ['08-04', '庚子'], ['09-03', '庚午'],
    ['10-03', '庚子'], ['11-01', '己巳'], ['12-01', '己亥'], ['12-31', '己巳'],
  ]
  references.forEach(([date, day], month) => {
    const solar = calculateSaju({ ...birth, date: '2024-' + date })
    assert.equal(solar.pillars[2], day, date)
    const lunar = calculateSaju({ ...birth, date: '2024-' + String(month + 1).padStart(2, '0') + '-01', calendar: 'lunar' })
    assert.equal(lunar.solarDate, '2024-' + date)
    assert.deepEqual(lunar.pillars, solar.pillars)
  })
})

test('all twelve 2024 month boundaries change at jie, with UTC+9 midnight rollover', () => {
  // Independent published minute values: NAOJ 2024 暦要項 / KASI 2024 달력자료.
  // Use ±2 min to avoid treating a published rounded minute as an exact second.
  const references = [
    ['01-06', '05:49', '甲子', '乙丑'], ['02-04', '17:27', '乙丑', '丙寅'],
    ['03-05', '11:23', '丙寅', '丁卯'], ['04-04', '16:02', '丁卯', '戊辰'],
    ['05-05', '09:10', '戊辰', '己巳'], ['06-05', '13:10', '己巳', '庚午'],
    ['07-06', '23:20', '庚午', '辛未'], ['08-07', '09:09', '辛未', '壬申'],
    ['09-07', '12:11', '壬申', '癸酉'], ['10-08', '04:00', '癸酉', '甲戌'],
    ['11-07', '07:20', '甲戌', '乙亥'], ['12-07', '00:17', '乙亥', '丙子'],
  ]
  for (const [date, time, beforeMonth, afterMonth] of references) {
    const instant = new Date('2024-' + date + 'T' + time + ':00Z')
    const before = new Date(instant.getTime() - 120000).toISOString()
    const after = new Date(instant.getTime() + 120000).toISOString()
    assert.equal(calculateSaju({ ...birth, date: before.slice(0, 10), time: before.slice(11, 16) }).pillars[1], beforeMonth, date)
    assert.equal(calculateSaju({ ...birth, date: after.slice(0, 10), time: after.slice(11, 16) }).pillars[1], afterMonth, date)
    assert.ok(calculateSaju({ ...birth, date: '2024-' + date, time }).warnings.some(warning => warning.includes('절입')), date)
  }
  // 春分 is 中氣, not one of the twelve 月節: the month must stay 丁卯.
  assert.equal(calculateSaju({ ...birth, date: '2024-03-20', time: '11:00' }).pillars[1], '丁卯')
  assert.equal(calculateSaju({ ...birth, date: '2024-03-20', time: '13:00' }).pillars[1], '丁卯')
  assert.ok(!calculateSaju(birth).warnings.some(warning => warning.includes('절입')))
})

test('late-zi follows the documented split-day convention, including day-stem rollover', () => {
  // Upstream documented example: 1988-02-15 23:30 = 庚子 day / 戊子 hour (sect 2).
  const split = calculateSaju({ ...birth, date: '1988-02-15', time: '23:30' })
  const zi = calculateSaju({ ...birth, date: '1988-02-15', time: '23:30', dayBoundary: 'zi' })
  assert.deepEqual(split.pillars.slice(2), ['庚子', '戊子'])
  assert.deepEqual(zi.pillars.slice(2), ['辛丑', '戊子'])
  const rollover = calculateSaju({ ...birth, date: '1986-05-29', time: '23:59' })
  const next = calculateSaju({ ...birth, date: '1986-05-30', time: '00:00' })
  assert.deepEqual(rollover.pillars.slice(2), ['癸酉', '甲子'])
  assert.deepEqual(next.pillars.slice(2), ['甲戌', '甲子'])
})

test('admin cannot label an unrelated pillar as a traditional harmony or clash', () => {
  for (const group of ['good', 'tension'] as const) {
    const results = createSajuResults()
    results[0].saju![group] = [2] // 子 and 寅 are neither 六合 nor 沖.
    assert.throws(() => validateSajuResults(results), /육합·충/)
    validateSajuResults(results, false, { allowLegacyMatches: true }) // Existing data can still open for repair.
    assert.throws(() => validateSajuResults(results, true), /육합·충/)
  }
})

test('same sixty-day character gains different full-chart traits and practical suggestions', () => {
  const early = contextualInterpretation(calculateSaju(birth))
  const later = contextualInterpretation(calculateSaju({ ...birth, date: '1986-07-28', time: '15:30' }))
  assert.equal(early.dayPillar, later.dayPillar)
  assert.notDeepEqual(early.facets, later.facets)
  assert.notDeepEqual(early.complements, later.complements)
  assert.notDeepEqual(early.relationshipStory, later.relationshipStory)
  assert.equal(early.facets.length, 3)
  for (const item of early.facets) assert.ok(item.observed.includes(item.role) && item.trait && item.advice)
})

test('unknown time excludes hour stories, suggestions and within-chart relations', () => {
  const context = contextualInterpretation(calculateSaju({ ...birth, time: null }))
  assert.equal(context.facets.length, 2)
  assert.equal(context.complements.length, 1)
  assert.ok(context.relations.every(item => item.leftPosition !== '시지' && item.rightPosition !== '시지'))
  assert.ok(context.facets.every(item => !item.observed.includes('시간')))
})

test('friend comparison includes actual non-day branches without a fortune or affinity score', () => {
  const me = calculateSaju(birth) // hour 午
  const friend = calculateSaju({ ...birth, date: '1986-05-30', time: '00:30' }) // hour 子
  const comparison = compareChartContext(me, friend)
  assert.ok(comparison.observations.some(item => item.leftPosition === '시지' && item.rightPosition === '시지' &&
    item.leftBranch === '午' && item.rightBranch === '子' && item.kind === 'tension'))
  assert.equal(comparison.partial, false)
  assert.ok(!('score' in comparison) && !('usefulGod' in comparison))
  const partial = compareChartContext(me, calculateSaju({ ...birth, time: null }))
  assert.equal(partial.partial, true)
  assert.ok(partial.observations.every(item => item.rightPosition !== '시지'))
})

import { lifeContextStory } from '../src/lib/saju/life-context.mjs'
test('optional life questions change examples while preserving the calculated chart', () => {
  const reading = calculateSaju(birth)
  const analysis = contextualInterpretation(reading)
  const before = structuredClone(analysis)
  const student = lifeContextStory({ activity: 'student', relationship: '', focus: 'study', twins: false }, analysis)!
  const employee = lifeContextStory({ activity: 'employee', relationship: 'married', focus: 'work', twins: false }, analysis)!
  assert.notDeepEqual(student.paragraphs, employee.paragraphs)
  assert.notEqual(student.reflection, employee.reflection)
  assert.ok(student.labels.includes('학생·수험생'))
  assert.ok(employee.labels.includes('결혼·동반 생활 중'))
  assert.deepEqual(analysis, before)
  assert.ok(!('luck' in employee) && !('predictedEvent' in employee))
})

test('life questions may be skipped and twin context never invents a different destiny', () => {
  const analysis = contextualInterpretation(calculateSaju(birth))
  assert.equal(lifeContextStory(undefined, analysis), null)
  assert.equal(lifeContextStory({ activity: '', relationship: '', focus: '', twins: false }, analysis), null)
  const twins = lifeContextStory({ activity: '', relationship: '', focus: '', twins: true }, analysis)!
  assert.ok(twins.twinsNote?.includes('출생 순서로 캐릭터를 바꾸거나'))
  assert.throws(() => lifeContextStory({ activity: 'invalid', relationship: '', focus: '', twins: false }, analysis))
})
