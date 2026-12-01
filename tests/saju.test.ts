import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateSaju, characterAffinity, decodeReading, encodeReading, findCharacterMatches, pillarForIndex, pillarIndex } from '../src/lib/saju/engine.mjs'
import type { BirthInput } from '../src/lib/saju/engine.mjs'
import { createSajuResults, validateSajuResults } from '../src/lib/saju/catalog'

const birth: BirthInput = { date: '1986-05-29', time: '12:30', gender: 'female', calendar: 'solar', leapMonth: false, dayBoundary: 'midnight' }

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
  assert.throws(() => validateSajuResults(results, true), /이미지/)
  assert.throws(() => validateSajuResults(results.slice(1)), /60/)
  const duplicate = structuredClone(results)
  duplicate[1].saju!.index = 0
  duplicate[1].saju!.pillar = pillarForIndex(0)
  assert.throws(() => validateSajuResults(duplicate), /중복/)
  const ready = results.map(result => ({ ...result, characterImage: 'https://example.com/' + result.id + '.webp' }))
  validateSajuResults(ready, true)
})
