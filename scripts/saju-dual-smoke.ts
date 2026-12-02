import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, readFile } from 'node:fs/promises'
const { chromium } = await import(process.env.SAJU_PLAYWRIGHT_MODULE || 'playwright')
import { createSajuResults, SAJU_ATLAS_URL, SAJU_DESCRIPTION, SAJU_TEST_ID, SAJU_TITLE } from '../src/lib/saju/catalog'
import { DUAL_TEST_ID, DUAL_TITLE, DUAL_QUESTIONS } from '../src/lib/saju/dual-content'
import { dualResult, scoreDual } from '../src/lib/saju/dual'
import { SAVED_BIRTH_KEY } from '../src/lib/saju/saved-birth.mjs'

const base = 'http://127.0.0.1:4174'
const firstAnswers = ['c', 'b', 'c', 'a', 'b', 'a', 'b', 'd']
const birth = { date: '1986-05-29', time: '12:30', gender: 'female', calendar: 'solar', leapMonth: false, dayBoundary: 'midnight' }
const row = { id: SAJU_TEST_ID, title: SAJU_TITLE, description: SAJU_DESCRIPTION, category: 'self', character: 'adapted',
  scoring_mode: 'pattern', result_template: 'saju', requires_gender: true, result_label: '사주 캐릭터', min_score_per_answer: null,
  questions: [], results: createSajuResults(), publish_at: '2020-01-01T00:00:00Z', og_image: null, og_image_width: null, og_image_height: null }
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4174'], { stdio: 'pipe' })
const browser = await chromium.launch()
let output = ''
server.stdout.on('data', data => { output += data.toString() })
server.stderr.on('data', data => { output += data.toString() })
try {
  let ready = false
  for (let attempt = 0; attempt < 100; attempt++) {
    try { if ((await fetch(base)).ok) { ready = true; break } } catch { /* server starts asynchronously */ }
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  assert.ok(ready, output)
  await mkdir('test-results', { recursive: true })
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ viewport, permissions: ['clipboard-read', 'clipboard-write'] })
    const outgoing: string[] = []
    await context.route('**/*', async route => {
      const url = new URL(route.request().url())
      outgoing.push(url.href + '\n' + (route.request().postData() ?? ''))
      if (url.pathname === '/rest/v1/tests') return route.fulfill({ json: [row] })
      if (url.origin === base && url.pathname === '/api/media' && url.searchParams.get('url') === SAJU_ATLAS_URL) return route.fulfill({ response: await route.fetch({ url: SAJU_ATLAS_URL }) })
      if (url.href === SAJU_ATLAS_URL) return route.continue()
      if (url.origin !== base) return route.abort()
      return route.continue()
    })
    if (viewport.width === 390) await context.addInitScript(({ key, input }) => localStorage.setItem(key, JSON.stringify({ version: 1, input })), { key: SAVED_BIRTH_KEY, input: birth })
    const page = await context.newPage()
    await page.clock.install({ time: new Date('2026-12-02T05:00:00Z') })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(base + '/tests?category=saju')
    const entry = page.getByRole('link').filter({ hasText: DUAL_TITLE })
    await entry.waitFor()
    await entry.click()
    await page.getByRole('heading', { name: DUAL_TITLE, exact: true }).waitFor()
    await page.getByRole('button', { name: '본캐와 부캐 만나기', exact: true }).click()
    await page.getByRole('heading', { name: DUAL_TITLE, exact: true }).waitFor()
    assert.equal(await page.getByLabel('내 사주를 이 기기에 저장하기', { exact: true }).isChecked(), false)
    if (viewport.width === 390) {
      assert.equal(await page.getByLabel('년', { exact: true }).inputValue(), '')
      await page.getByRole('button', { name: '저장한 생년월일시 불러오기', exact: true }).click()
      assert.equal(await page.getByLabel('태어난 시간', { exact: true }).inputValue(), '12:30')
    } else {
      await page.getByLabel('년', { exact: true }).fill('1986')
      await page.getByLabel('월', { exact: true }).fill('5')
      await page.getByLabel('일', { exact: true }).fill('29')
      await page.getByLabel('태어난 시간', { exact: true }).fill('12:30')
      await page.getByLabel('성별', { exact: true }).selectOption('female')
    }
    await page.getByRole('button', { name: '현실의 나를 만나러 가기', exact: true }).click()
    await page.getByRole('heading', { name: '지금의 나에게 가까운 쪽은?', exact: true }).waitFor()
    assert.equal(await page.getByRole('heading', { name: '빗방울 시인 닭', exact: true }).count(), 0, 'do not prime answers by revealing the main character')
    for (let i = 0; i < DUAL_QUESTIONS.length; i++) {
      const question = DUAL_QUESTIONS[i]
      if (i === 3) {
        await page.getByRole('button', { name: '이전 질문', exact: true }).click()
        const previous = DUAL_QUESTIONS[i - 1].answers.find(answer => answer.id === firstAnswers[i - 1])!
        assert.equal(await page.getByRole('button', { name: previous.text, exact: true }).getAttribute('aria-pressed'), 'true')
        await page.getByRole('button', { name: previous.text, exact: true }).click()
      }
      await page.getByRole('group', { name: question.question, exact: true }).waitFor()
      const choice = question.answers.find(answer => answer.id === firstAnswers[i])!
      await page.getByRole('button', { name: choice.text, exact: true }).click()
    }
    const result = dualResult(9, scoreDual(firstAnswers))
    const card = page.getByRole('region', { name: '본캐와 부캐 비교 카드', exact: true })
    await card.getByRole('heading', { name: result.headline, exact: true }).waitFor()
    assert.ok(await card.getByText(result.profile.title, { exact: true }).isVisible())
    assert.equal(await card.getByRole('img').count(), 2)
    await page.waitForFunction(() => {
      const images = [...document.querySelectorAll<HTMLImageElement>('[aria-label="본캐와 부캐 비교 카드"] img')]
      return images.length === 2 && images.every(image => image.complete && image.naturalWidth > 0)
    })
    assert.ok(await card.evaluate((element: Element) => Boolean(element.closest('[data-clarity-mask="true"]'))))
    for (const request of outgoing) assert.ok(!request.includes(birth.date) && !request.includes('12:30') && !request.includes('12%3A30') && !request.includes('"gender":"female"'))
    const params = new URL(page.url()).searchParams
    assert.deepEqual([...params.keys()].sort(), ['b', 'c', 'v'])
    assert.equal(params.get('c'), '9')
    if (viewport.width === 1280) assert.equal(await page.evaluate(key => localStorage.getItem(key), SAVED_BIRTH_KEY), null)
    const copyButton = page.getByRole('button', { name: '링크', exact: true })
    await copyButton.click()
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), page.url())
    const downloaded = page.waitForEvent('download')
    await page.getByRole('button', { name: '저장', exact: true }).click()
    const file = await downloaded
    const path = 'test-results/saju-dual-card-' + viewport.width + '.png'
    await file.saveAs(path)
    assert.ok((await readFile(path)).length > 2000)
    const rhythms = page.getByRole('region', { name: '본캐와 부캐의 세 가지 리듬', exact: true })
    await rhythms.locator('summary').first().click()
    assert.ok(await rhythms.locator('details').first().getByText('본캐 설정', { exact: true }).isVisible())
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'mobile horizontal overflow')
    await page.screenshot({ path: 'test-results/saju-dual-result-' + viewport.width + '.png', fullPage: true })
    await page.reload()
    await card.getByText(result.profile.title, { exact: true }).waitFor()
    await page.getByRole('button', { name: '부캐만 다시 찾기', exact: true }).click()
    for (const question of DUAL_QUESTIONS) await page.getByRole('button', { name: question.answers[0].text, exact: true }).click()
    const next = dualResult(9, scoreDual(Array(8).fill('a')))
    await card.getByText(next.profile.title, { exact: true }).waitFor()
    assert.equal(new URL(page.url()).searchParams.get('c'), '9')
    assert.deepEqual(errors, [])
    await page.goto(base + '/tests/' + DUAL_TEST_ID + '/play?v=1&c=999&b=0.0.0')
    await page.getByRole('alert').filter({ hasText: '공유 주소를 확인할 수 없어요.' }).waitFor()
    await context.close()
    console.log('Main/alt UI passed at ' + viewport.width + 'px: source catalog, birth input/recall, eight questions, back, result, sharing, PNG, reload, retry, privacy.')
  }
} finally { await browser.close(); server.kill('SIGTERM') }
