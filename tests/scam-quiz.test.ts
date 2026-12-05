import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initialQuizState, quizReducer, shuffledQuestions } from '../src/lib/scamQuiz'
import { getResult, getThresholdPercent } from '../src/lib/scoring'
import { encodeSessionToSearchParams, decodeSessionFromSearchParams } from '../src/lib/testSession'
import type { TestDefinition } from '../src/types/test'
const definition: TestDefinition = JSON.parse(readFileSync(new URL('../drafts/scam-radar-admin.json', import.meta.url), 'utf8'))

test('quiz data has 10 scenarios, 3 visible verdicts, timeout, valid sources and result images', () => {
  assert.equal(definition.questions.length, 10)
  for (const q of definition.questions) {
    assert.equal(q.answers.filter((a) => a.id !== 't').length, 3)
    assert.equal(q.answers.find((a) => a.id === 't')?.score, 0)
    assert.equal(q.answers.find((a) => a.id === q.quiz?.correctAnswerId)?.score, 4)
    assert.ok(q.quiz?.explanation)
    assert.ok(q.quiz?.messages.length)
    assert.ok(q.quiz?.sources.every((s) => s.url.startsWith('https://')))
  }
  assert.equal(definition.results.length, 5)
  assert.ok(definition.results.every((r) => r.characterImage?.startsWith('https://cdn.simply-test.co.kr/')))
})

test('all 11 scores select exactly one correct result and survive URL reconstruction', () => {
  for (let n = 0; n <= 10; n++) {
    let state = quizReducer(initialQuizState(definition.questions), { type: 'start', mode: 'reading' })
    for (const [i, q] of definition.questions.entries()) {
      const answerId = i < n ? q.quiz!.correctAnswerId : q.answers.find((a) => a.id !== 't' && a.id !== q.quiz!.correctAnswerId)!.id
      state = quizReducer(state, { type: 'select', answerId })
    }
    assert.equal(state.phase, 'complete')
    assert.equal(getThresholdPercent(definition, state.answers), n * 10)
    assert.equal(getResult(definition, state.answers).id, definition.results.find((r) => n * 10 >= r.min && n * 10 <= r.max)!.id)
    const params = encodeSessionToSearchParams({ answers: state.answers, quizMode: 'reading' }, definition)
    const restored = decodeSessionFromSearchParams(params, definition)!
    assert.equal(restored.quizMode, 'reading')
    assert.equal(getThresholdPercent(definition, restored.answers), n * 10)
    assert.equal(quizReducer(state, { type: 'select', answerId: 'a' }), state)
  }
})

test('timeouts record zero points, preserve denominator and reset time for the next scene', () => {
  let state = quizReducer(initialQuizState(definition.questions), { type: 'start', mode: 'timed' })
  state = quizReducer(state, { type: 'tick', elapsed: 9999 })
  assert.equal(state.remaining, 1)
  state = quizReducer(state, { type: 'tick', elapsed: 1 })
  assert.equal(state.index, 1)
  assert.equal(state.answers[definition.questions[0].id].answerId, 't')
  assert.equal(state.remaining, 10000)
  while (state.phase === 'play') state = quizReducer(state, { type: 'tick', elapsed: 10000 })
  assert.equal(Object.keys(state.answers).length, 10)
  assert.equal(getThresholdPercent(definition, state.answers), 0)
  const encoded = encodeSessionToSearchParams({ answers: state.answers, quizMode: 'timed' }, definition)
  assert.equal(decodeSessionFromSearchParams(encoded, definition)?.quizMode, 'timed')
  assert.equal(getThresholdPercent(definition, decodeSessionFromSearchParams(encoded, definition)!.answers), 0)
})

test('paused or reading mode cannot time out; pause prevents answering', () => {
  const reading = quizReducer(initialQuizState(definition.questions), { type: 'start', mode: 'reading' })
  assert.equal(quizReducer(reading, { type: 'tick', elapsed: 999999 }), reading)
  const paused = quizReducer(quizReducer(initialQuizState(definition.questions), { type: 'start', mode: 'timed' }), { type: 'pause', paused: true })
  assert.equal(quizReducer(paused, { type: 'tick', elapsed: 999999 }), paused)
  assert.equal(quizReducer(paused, { type: 'select', answerId: 'a' }), paused)
  assert.equal(quizReducer(reading, { type: 'select', answerId: 'invalid' }), reading)
})

test('shuffle preserves every question without mutating the source', () => {
  const ids = definition.questions.map((q) => q.id)
  const shuffled = shuffledQuestions(definition.questions)
  assert.deepEqual(shuffled.map((q) => q.id).sort((a, b) => a - b), [...ids].sort((a, b) => a - b))
  assert.deepEqual(definition.questions.map((q) => q.id), ids)
})
