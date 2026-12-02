import assert from 'node:assert/strict'
import test from 'node:test'
import { DUAL_AXES, DUAL_PROFILES, DUAL_QUESTIONS, decodeDual, dualResult, encodeDual, scoreDual } from '../src/lib/saju/dual'
import { DUAL_TEST_ID } from '../src/lib/saju/dual-content'
import { withSajuDual } from '../src/lib/saju/dual-catalog'
import { createSajuResults, SAJU_TEST_ID } from '../src/lib/saju/catalog'
import type { TestDefinition } from '../src/types/test'
import worker from '../worker/index'

test('eight mixed scenarios can reach every alternate character without using birth data', () => {
  const reachable = new Set<string>()
  const axisInfluence = [0, 0, 0]
  assert.equal(DUAL_QUESTIONS.length, 8)
  for (const question of DUAL_QUESTIONS) {
    assert.equal(question.answers.length, 4)
    assert.equal(new Set(question.answers.map(answer => answer.text)).size, 4)
    assert.ok(question.answers.every(answer => answer.scores.filter(Boolean).length >= 2))
    for (let axis = 0; axis < 3; axis++) if (new Set(question.answers.map(answer => answer.scores[axis])).size > 1) axisInfluence[axis]++
  }
  assert.ok(axisInfluence.every(count => count >= 6))
  for (let code = 0; code < 4 ** 8; code++) {
    const answers = DUAL_QUESTIONS.map((question, i) => question.answers[(code >> (i * 2)) & 3].id)
    const scores = scoreDual(answers)
    const result = dualResult(17, scores)
    reachable.add(result.profile.id)
  }
  assert.equal(reachable.size, 8)
  const scores = scoreDual(['c', 'b', 'c', 'a', 'b', 'a', 'b', 'd'])
  for (let main = 0; main < 60; main++) {
    const result = dualResult(main, scores)
    assert.equal(result.profile.id, dualResult(0, scores).profile.id, 'birth must not change the answer-based alternate character')
    assert.equal(result.comparisons.length, 3)
    assert.ok(result.comparisons.every(axis => axis.main && axis.alt && axis.explanation))
  }
  assert.ok(DUAL_PROFILES.every(profile => profile.index >= 0 && profile.index < 60))
})

test('shared comparison data round-trips without dates, individual answers or gender', () => {
  const scores = scoreDual(['a', 'b', 'c', 'd', 'a', 'b', 'c', 'd'])
  for (let main = 0; main < 60; main++) assert.deepEqual(decodeDual(encodeDual(main, scores)), { mainIndex: main, scores })
  assert.deepEqual([...new URLSearchParams(encodeDual(17, scores)).keys()].sort(), ['b', 'c', 'v'])
  for (const invalid of ['v=1&c=60&b=0.0.0', 'v=1&c=00&b=0.0.0', 'v=1&c=1&b=NaN.0.0', 'v=1&c=1&b=99.0.0', 'v=2&c=1&b=0.0.0']) assert.equal(decodeDual(invalid), null)
  assert.throws(() => scoreDual(['a']))
  assert.throws(() => scoreDual(Array(8).fill('bad')))
  assert.throws(() => dualResult(60, [0, 0, 0]))
  const balanced = dualResult(17, [0, 0, 0])
  assert.ok(balanced.comparisons.every(axis => axis.neutral && !axis.same))
  assert.ok(balanced.summary.includes('두 방식이 비슷한 영역 3가지'))
  assert.equal(balanced.headline, '한 가지 모습으로만 설명되지 않아요')
  assert.equal(DUAL_AXES.length, 3)
})

test('the comparison catalog follows the published source and reuses all sixty original assets', () => {
  const source: TestDefinition = { id: SAJU_TEST_ID, title: 'Source', description: '', category: 'self', resultTemplate: 'saju',
    publishAt: '2026-11-01T00:00:00Z', questions: [], results: createSajuResults() }
  const original = structuredClone(source)
  const now = new Date('2026-12-02T05:00:00Z')
  const augmented = withSajuDual([source], now)
  assert.equal(augmented.length, 2)
  assert.equal(augmented[0].id, DUAL_TEST_ID)
  assert.equal(augmented[0].questions.length, 8)
  assert.equal(augmented[0].results, source.results)
  assert.deepEqual(source, original)
  assert.equal(withSajuDual(augmented, now), augmented, 'do not duplicate or replace an existing entry')
  assert.deepEqual(withSajuDual([], now), [])
  assert.equal(withSajuDual([{ ...source, publishAt: '2099-01-01' }], now).length, 1)
  assert.equal(withSajuDual([source], new Date('2026-12-01T05:00:00Z')).length, 1)
})

test('worker serves direct comparison links, publishes feed entries and fails closed without the source', async () => {
  const originalFetch = globalThis.fetch
  const html = '<html><head><title>Home</title><meta name="description" content="Home" /><meta property="og:title" content="Home" /><meta property="og:description" content="Home" /><meta property="og:image" content="/cover.png" /><link rel="canonical" href="/" /></head><body><div id="root"></div></body></html>'
  const source = { id: SAJU_TEST_ID, title: 'Source', description: 'Source', character: 'adapted', og_image: null, og_image_width: null, og_image_height: null, publish_at: '2026-11-01T00:00:00Z', created_at: '2026-11-01T00:00:00Z' }
  let available = true
  globalThis.fetch = async input => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url)
    assert.equal(url.searchParams.get('id') ?? 'eq.' + SAJU_TEST_ID, 'eq.' + SAJU_TEST_ID)
    return Response.json(available ? [source] : [])
  }
  const env = { SUPABASE_URL: 'https://example.supabase.co', SUPABASE_ANON_KEY: 'public-test-key', SITE_URL: 'https://example.com',
    ASSETS: { fetch: async () => new Response(html, { headers: { 'Content-Type': 'text/html' } }) } }
  try {
    for (const suffix of ['', '/play', '/play?v=1&c=17&b=1.2.3']) {
      const response = await worker.fetch(new Request('https://example.com/tests/' + DUAL_TEST_ID + suffix), env as never)
      assert.equal(response.status, 200)
      assert.ok((await response.text()).includes('사주 본캐 vs 현실 부캐'))
    }
    const sitemap = await worker.fetch(new Request('https://example.com/sitemap.xml'), env as never)
    assert.ok((await sitemap.text()).includes('/tests/' + DUAL_TEST_ID))
    available = false
    const hidden = await worker.fetch(new Request('https://example.com/tests/' + DUAL_TEST_ID), env as never)
    assert.equal(hidden.status, 404)
  } finally { globalThis.fetch = originalFetch }
})
