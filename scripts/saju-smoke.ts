import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, readFile } from 'node:fs/promises'
const { chromium } = await import(process.env.SAJU_PLAYWRIGHT_MODULE || 'playwright')
import { createSajuResults, SAJU_ATLAS_URL, SAJU_DESCRIPTION, SAJU_TEST_ID, SAJU_TITLE } from '../src/lib/saju/catalog'

const base = 'http://127.0.0.1:4173'
const results = createSajuResults()
const row = {
  id: SAJU_TEST_ID, title: SAJU_TITLE, description: SAJU_DESCRIPTION, category: 'self',
  character: 'adapted', scoring_mode: 'pattern', result_template: 'saju', requires_gender: true,
  result_label: '사주 캐릭터', min_score_per_answer: null, questions: [], results,
  publish_at: '2020-01-01T00:00:00Z', og_image: null, og_image_width: null, og_image_height: null,
}
const recommendationRows = [
  { id: 'saju-rec-self', title: '나의 취향 탐구 테스트', category: 'self' },
  { id: 'saju-rec-work', title: '나의 직장생활 테스트', category: 'workplace' },
  { id: 'saju-rec-people', title: '나의 관계 스타일 테스트', category: 'relationship' },
  { id: 'saju-rec-love', title: '나의 연애 표현 테스트', category: 'romance' },
  { id: 'saju-rec-hidden', title: '공개 전 테스트', category: 'romance', publish_at: '2099-01-01T00:00:00Z' },
].map(item => ({ ...row, result_template: 'category', character: 'adapted', results: [], ...item }))
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4173'], { stdio: 'pipe' })
let output = ''
server.stdout.on('data', data => { output += data.toString() })
server.stderr.on('data', data => { output += data.toString() })
const browser = await chromium.launch()
try {
  let ready = false
  for (let attempt = 0; attempt < 100; attempt++) {
    try { if ((await fetch(base)).ok) { ready = true; break } } catch { /* wait for server */ }
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  assert.ok(ready, output)
  await mkdir('test-results', { recursive: true })
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ viewport, permissions: ['clipboard-read', 'clipboard-write'] })
    const outgoingRequests: string[] = []
    await context.route('**/*', async route => {
      outgoingRequests.push(route.request().url() + '\n' + (route.request().postData() ?? ''))
      const url = new URL(route.request().url())
      if (url.pathname === '/rest/v1/tests') return route.fulfill({ json: [row, ...recommendationRows] })
      if (url.origin === base && url.pathname === '/api/media' && url.searchParams.get('url') === SAJU_ATLAS_URL) {
        const response = await route.fetch({ url: SAJU_ATLAS_URL })
        return route.fulfill({ response })
      }
      if (url.href === SAJU_ATLAS_URL) return route.continue()
      if (url.origin !== base) return route.abort()
      return route.continue()
    })
    const page = await context.newPage()
    await page.clock.install({ time: new Date('2026-12-01T05:00:00Z') })
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(base + '/tests/' + SAJU_TEST_ID + '/play')
    await page.getByRole('note', { name: '출생정보 보호 안내', exact: true }).waitFor()
    assert.ok(await page.getByText('생년월일·태어난 시간·성별은 저장하지 않아요.', { exact: true }).isVisible())
    await page.getByLabel('년', { exact: true }).fill('1986')
    await page.getByLabel('월', { exact: true }).fill('5')
    await page.getByLabel('일', { exact: true }).fill('29')
    await page.getByLabel('태어난 시간', { exact: true }).fill('12:30')
    await page.getByLabel('성별', { exact: true }).selectOption('female')
    await page.getByLabel('현재 주로 하는 일', { exact: true }).selectOption('employee')
    await page.getByLabel('현재 관계 상황', { exact: true }).selectOption('married')
    await page.getByLabel('가장 궁금한 이야기', { exact: true }).selectOption('work')
    await page.getByRole('button', { name: '나의 사주 캐릭터 만나기', exact: true }).click()
    await page.getByRole('heading', { name: '빗방울 시인 닭', exact: true }).waitFor()
    await page.waitForFunction(() => {
      const images = [...document.querySelectorAll<HTMLImageElement>('[aria-label="나의 사주 캐릭터 카드"] img')]
      return images.length > 0 && images.every(image => image.complete && image.naturalWidth > 0)
    })
    assert.ok(await page.getByRole('heading', { name: '이 캐릭터가 나온 이유', exact: true })
      .evaluate((element: Element) => Boolean(element.closest('[data-clarity-mask="true"]'))), 'birth chart must remain masked in session recordings')
    const persisted = await page.evaluate(() => JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }))
    for (const value of [...outgoingRequests, persisted, page.url()]) {
      assert.ok(!value.includes('1986-05-29') && !value.includes('12:30') && !value.includes('12%3A30'), 'birth date and time must not be transmitted or persisted')
      assert.ok(!value.includes('"gender":"female"') && !value.includes('gender=female'), 'birth gender must not be transmitted or persisted')
    }
    const heroCard = page.getByRole('region', { name: '나의 사주 캐릭터 카드', exact: true })
    const atlas = await heroCard.getByRole('img', { name: '빗방울 시인 닭', exact: true }).locator('img').evaluate((image: HTMLImageElement) => ({
      src: image.currentSrc, width: image.naturalWidth, height: image.naturalHeight, region: image.parentElement?.getAttribute('data-atlas-region'),
    }))
    assert.deepEqual(atlas, { src: SAJU_ATLAS_URL, width: 1024, height: 1536, region: '500 178 157 163' })
    const daily = page.getByRole('region', { name: '오늘의 캐릭터 운세', exact: true })
    await daily.getByRole('heading', { name: '오늘, 내 캐릭터의 운세는?', exact: true }).waitFor()
    await daily.getByText('12월 1일 · 한국시간', { exact: true }).waitFor()
    const dailyTitle = await daily.locator('p').first().innerText()
    await daily.getByRole('button', { name: '내일도 볼 수 있게 결과 링크 복사', exact: true }).click()
    await daily.getByRole('status').filter({ hasText: '복사했어요.' }).waitFor()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    assert.equal(copied, page.url())
    assert.ok(!copied.includes('1986') && !copied.includes('female') && !copied.includes('12:30'))
    const equipment = page.getByRole('region', { name: '오행 아이템 장비함', exact: true })
    await equipment.getByRole('button', { name: '목 아이템 보기', exact: true }).click()
    assert.ok(await equipment.getByText('나무 책갈피', { exact: true }).isVisible())
    await equipment.getByRole('button', { name: '수 아이템 보기', exact: true }).click()
    assert.ok(await equipment.getByText('파란 컵', { exact: true }).isVisible())
    assert.equal(await equipment.getByRole('button', { name: '수 아이템 보기', exact: true }).getAttribute('aria-pressed'), 'true')
    await equipment.getByRole('button', { name: '파란 컵 장착', exact: true }).click()
    await equipment.getByRole('button', { name: '목 아이템 보기', exact: true }).click()
    await equipment.getByRole('button', { name: '나무 책갈피 장착', exact: true }).click()
    assert.equal(await heroCard.getAttribute('data-equipped-item'), '나무 책갈피')
    assert.equal(await heroCard.getByRole('img', { name: '빗방울 시인 닭', exact: true }).count(), 1, 'switching items must replace the character picture')
    assert.equal(await equipment.getByRole('img', { name: '빗방울 시인 닭', exact: true }).count(), 1, 'the equipment preview must keep a single character picture')
    assert.ok(await heroCard.getByLabel('장착한 아이템', { exact: true }).isVisible())
    await daily.getByRole('button', { name: '오늘의 미션 완료!', exact: true }).click()
    assert.ok(await daily.getByText('오늘의 작은 실천 성공! ✨', { exact: true }).isVisible())
    const playStorage = await page.evaluate(() => JSON.stringify({ ...localStorage }))
    for (const secret of ['1986-05-29', '12:30', 'female', 'pillars', 'solarDate']) assert.ok(!playStorage.includes(secret))
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: '저장', exact: true }).click()
    const download = await downloadPromise
    const savedCard = 'test-results/saju-equipped-' + viewport.width + '.png'
    await download.saveAs(savedCard)
    const png = await readFile(savedCard)
    assert.ok(png.length > 2000 && png.subarray(1, 4).toString() === 'PNG', 'equipped result image exports a real PNG')
    assert.ok(outgoingRequests.some(value => value.includes('/api/media?url=')), 'PNG export retrieves character art through the production image proxy path')
    const recommendations = page.getByRole('region', { name: '나와 어울리는 심리테스트', exact: true })
    await recommendations.getByRole('button', { name: '✨ 캐릭터 추천', exact: true }).click()
    assert.equal(await recommendations.getByRole('link').count(), 3)
    await recommendations.getByRole('button', { name: '💕 연애', exact: true }).click()
    assert.equal(await recommendations.getByRole('link').count(), 1)
    assert.ok(await recommendations.getByRole('link').first().getAttribute('href') === '/tests/saju-rec-love')
    assert.equal(await recommendations.getByText('공개 전 테스트', { exact: true }).count(), 0)
    await recommendations.screenshot({ path: 'test-results/saju-recommendations-' + viewport.width + '.png' })
    await daily.screenshot({ path: 'test-results/saju-daily-' + viewport.width + '.png' })
    await equipment.screenshot({ path: 'test-results/saju-elements-' + viewport.width + '.png' })
    await page.getByRole('heading', { name: '내 생년월일시를 사주 글자로 바꾸면', exact: true }).waitFor()
    assert.equal(await page.getByText('기본 캐릭터의 기준', { exact: true }).count(), 1)
    const calculationGuide = page.locator('details').filter({ has: page.getByText('계산 기준과 낯선 사주 용어 알아보기', { exact: true }) })
    assert.equal(await calculationGuide.getAttribute('open'), null)
    await calculationGuide.locator('summary').click()
    assert.ok(await calculationGuide.getByText('일간·일지·본기는 무엇인가요?', { exact: true }).isVisible())
    assert.ok(await calculationGuide.getByText('대운 방향:', { exact: false }).isVisible())
    await calculationGuide.locator('summary').click()
    await page.getByText('어떤 근거로 풀이했나요?', { exact: true }).click()
    await page.getByRole('link', { name: '연해자평 · 論日為主', exact: true }).waitFor()
    assert.ok(await page.getByText('같은 일주에도 더해지는 나만의 맥락', { exact: true }).isVisible())
    await page.getByRole('heading', { name: '원국으로 더해지는 나의 성향', exact: true }).waitFor()
    await page.getByRole('heading', { name: '나를 편하게 만드는 보완점', exact: true }).waitFor()
    let query = new URL(page.url()).searchParams
    assert.equal(query.get('c'), '9')
    assert.equal(query.get('k'), '1')
    assert.equal(query.get('e'), '1.3.1.1.2')
    assert.deepEqual([...query.keys()].sort(), ['c', 'e', 'k', 'v'])
    assert.ok(await page.getByText('MBTI로 비유하면?', { exact: true }).isVisible())
    const mbtiDetail = page.getByRole('region', { name: 'MBTI 캐릭터 상세 설명', exact: true })
    await mbtiDetail.getByRole('heading', { name: '일과 일상에서는', exact: true }).waitFor()
    await mbtiDetail.getByRole('heading', { name: '가까운 사람에게는', exact: true }).waitFor()
    await mbtiDetail.getByRole('heading', { name: '스트레스가 쌓이면', exact: true }).waitFor()
    await mbtiDetail.getByRole('heading', { name: '이 캐릭터가 편해지는 방법', exact: true }).waitFor()
    await mbtiDetail.getByText('사주 캐릭터와 어떻게 연결했나요?', { exact: true }).click()
    assert.ok(await mbtiDetail.getByText('계유일주의 일지 본기는 辛', { exact: false }).isVisible())
    assert.ok(await page.getByRole('heading', { name: '지금 내 일상에 맞춰 읽으면', exact: true }).isVisible())
    assert.ok(await page.getByText('직접 선택한 상황: 직장인 · 결혼·동반 생활 중 · 일·취업·이직', { exact: true }).isVisible())
    assert.ok(await page.getByText('💕 호흡을 맞춰보는 친구 · 육합', { exact: true }).isVisible())
    const harmonyFriends = page.getByRole('region', { name: '호흡을 맞춰보는 친구', exact: true })
    const tensionFriends = page.getByRole('region', { name: '다른 리듬을 가진 친구', exact: true })
    for (const section of [harmonyFriends, tensionFriends]) {
      assert.equal(await section.getByRole('article').count(), 2)
      for (const card of await section.getByRole('article').all()) {
        assert.ok(await card.getByRole('heading', { name: '🤝 함께하면 잘 맞는 점', exact: true }).isVisible())
        assert.ok(await card.getByRole('heading', { name: '💭 엇갈릴 수 있는 순간', exact: true }).isVisible())
        assert.ok(await card.getByText('내가 친구에게', { exact: true }).isVisible())
        assert.ok(await card.getByText('친구가 나에게', { exact: true }).isVisible())
      }
    }
    const friendCard = harmonyFriends.getByRole('article').first()
    await friendCard.getByText('둘이 해볼 미션과 이 조합의 기준', { exact: true }).click()
    assert.ok(await friendCard.getByText('생활 장면과 대화법은', { exact: false }).isVisible())
    await friendCard.getByText('둘이 해볼 미션과 이 조합의 기준', { exact: true }).click()
    await friendCard.screenshot({ path: 'test-results/saju-friend-' + viewport.width + '.png' })
    await tensionFriends.getByRole('article').first().screenshot({ path: 'test-results/saju-tension-' + viewport.width + '.png' })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'horizontal overflow')
    await page.screenshot({ path: 'test-results/saju-' + viewport.width + '.png', fullPage: true })

    await page.reload()
    await page.getByRole('heading', { name: '빗방울 시인 닭', exact: true }).waitFor()
    assert.equal(await daily.locator('p').first().innerText(), dailyTitle, 'daily card stays the same after reopening the result link')
    assert.equal(await heroCard.getAttribute('data-equipped-item'), '파란 컵', 'equipment survives reopening the result link on the same device')
    assert.ok(await daily.getByText('오늘의 작은 실천 성공! ✨', { exact: true }).isVisible())
    await daily.getByRole('button', { name: '완료 취소', exact: true }).click()
    await daily.getByRole('button', { name: '오늘의 미션 완료!', exact: true }).click()
    assert.ok(await page.getByText('공유 카드에는 출생정보와 사주 원국을 담지 않아요.', { exact: false }).isVisible())
    assert.equal(await page.getByRole('heading', { name: '지금 내 일상에 맞춰 읽으면', exact: true }).count(), 0)
    assert.equal(await harmonyFriends.getByRole('article').count(), 2, 'shared result links preserve detailed friend cards')

    await page.getByRole('button', { name: '친구의 사주 캐릭터와 비교하기', exact: true }).click()
    const form = page.locator('form')
    await form.getByLabel('년', { exact: true }).fill('1995')
    await form.getByLabel('월', { exact: true }).fill('1')
    await form.getByLabel('일', { exact: true }).fill('1')
    await form.getByLabel('태어난 시간', { exact: true }).fill('06:00')
    await form.getByLabel('성별', { exact: true }).selectOption('male')
    await form.getByRole('button', { name: '친구 캐릭터와 상성 보기', exact: true }).click()
    await page.getByText('두 사람의 일주 관계를 활용한 캐릭터 비교이며 종합 사주 궁합 판정은 아니에요.', { exact: true }).waitFor()
    assert.equal(await page.getByRole('article').count(), 5, 'entered friend also receives a detailed relationship card')

    await page.getByRole('button', { name: '다른 생년월일로 다시 보기', exact: true }).click()
    await page.getByLabel('년', { exact: true }).fill('1986')
    await page.getByLabel('월', { exact: true }).fill('5')
    await page.getByLabel('일', { exact: true }).fill('29')
    await page.getByLabel('시간을 몰라요', { exact: true }).check()
    await page.getByLabel('성별', { exact: true }).selectOption('female')
    await page.getByRole('button', { name: '나의 사주 캐릭터 만나기', exact: true }).click()
    await page.getByRole('heading', { name: '빗방울 시인 닭', exact: true }).waitFor()
    query = new URL(page.url()).searchParams
    assert.equal(query.get('k'), '0')
    assert.equal(await page.getByRole('heading', { name: '지금 내 일상에 맞춰 읽으면', exact: true }).count(), 0)
    assert.equal(query.get('e')!.split('.').map(Number).reduce((a, b) => a + b, 0), 6)
    assert.equal(await daily.count(), 1, 'recalculating a different profile must leave exactly one daily card')
    assert.equal(await equipment.count(), 1, 'recalculating a different profile must leave exactly one equipment card')
    assert.equal(await heroCard.getAttribute('data-equipped-item'), '', 'a different profile starts with its own equipment state')
    await daily.getByRole('button', { name: '오늘의 미션 완료!', exact: true }).click()
    await page.clock.pauseAt(new Date('2026-12-01T14:59:59Z'))
    await daily.getByText('12월 1일 · 한국시간', { exact: true }).waitFor()
    await page.clock.runFor(2000)
    await daily.getByText('12월 2일 · 한국시간', { exact: true }).waitFor()
    assert.ok(await daily.getByRole('button', { name: '오늘의 미션 완료!', exact: true }).isVisible(), 'new Korean day opens a new mission')
    await equipment.getByRole('button', { name: '목 아이템 보기', exact: true }).click()
    await equipment.getByRole('button', { name: '초록 키링 장착', exact: true }).click()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await heroCard.getByLabel('장착한 아이템', { exact: true }).evaluate((element: Element) => getComputedStyle(element).animationName), 'none')
    await equipment.getByRole('button', { name: '아이템 해제', exact: true }).click()
    assert.equal(await heroCard.getAttribute('data-equipped-item'), '')
    assert.deepEqual(errors, [], 'browser runtime errors')
    await recommendations.getByRole('button', { name: '💕 연애', exact: true }).click()
    await recommendations.getByRole('link').first().click()
    await page.getByRole('heading', { name: '나의 연애 표현 테스트', exact: true }).waitFor()
    await context.close()
    console.log('Saju UI passed at ' + viewport.width + 'px: input, result, sharing, friend comparison, unknown time.')
  }
  const guest = await browser.newContext()
  const guestPage = await guest.newPage()
  await guestPage.goto(base + '/admin/saju/' + SAJU_TEST_ID + '/preview')
  await guestPage.getByText('페이지를 찾을 수 없어요.', { exact: true }).waitFor()
  assert.equal(await guestPage.getByRole('heading', { name: SAJU_TITLE, exact: true }).count(), 0)
  await guest.close()
} finally {
  await browser.close()
  server.kill('SIGTERM')
}
