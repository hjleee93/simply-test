import type { TestCategoryId, TestDefinition } from '../../types/test'
import { basicInterpretation } from './interpretation.mjs'

const PRIORITIES: Record<string, TestCategoryId[]> = {
  비견: ['self', 'workplace', 'relationship', 'romance'], 겁재: ['relationship', 'self', 'workplace', 'romance'],
  식신: ['self', 'romance', 'relationship', 'workplace'], 상관: ['self', 'relationship', 'workplace', 'romance'],
  편재: ['romance', 'relationship', 'self', 'workplace'], 정재: ['workplace', 'self', 'relationship', 'romance'],
  편관: ['workplace', 'relationship', 'self', 'romance'], 정관: ['relationship', 'workplace', 'self', 'romance'],
  편인: ['self', 'relationship', 'romance', 'workplace'], 정인: ['relationship', 'self', 'romance', 'workplace'],
}
const REASONS: Record<TestCategoryId, string> = {
  self: '캐릭터 이야기와 실제 내 선택이 얼마나 닮았는지, 나의 취향과 반응을 더 살펴봐요.',
  relationship: '친구 캐릭터와의 케미를 봤다면, 실제 관계에서 내가 보이는 모습도 알아봐요.',
  workplace: '캐릭터의 강점을 일과 일상에 연결해, 나의 일하는 방식과 반응을 살펴봐요.',
  romance: '서로 배려하는 방법을 읽었다면, 가까운 관계에서의 내 표현 방식도 알아봐요.',
}
export function recommendSajuTests(tests: TestDefinition[], excludeId: string, characterIndex: number,
  category: TestCategoryId | 'character' = 'character', now = new Date(), limit = 3) {
  const basic = basicInterpretation(characterIndex)
  const seen = new Set<string>()
  const candidates = tests.filter(test => {
    if (test.id === excludeId || seen.has(test.id) || test.resultTemplate === 'saju' || !test.publishAt ||
        !Number.isFinite(Date.parse(test.publishAt)) || Date.parse(test.publishAt) > now.getTime() || !Object.hasOwn(REASONS, test.category)) return false
    seen.add(test.id)
    return category === 'character' || test.category === category
  }).sort((a, b) => Date.parse(b.publishAt!) - Date.parse(a.publishAt!) || a.id.localeCompare(b.id))
  const ordered: TestDefinition[] = []
  if (category === 'character') {
    // 분류별로 하나씩 골라 서로 다른 주제를 둘러볼 수 있게 한다.
    for (const preferred of PRIORITIES[basic.principalRole]) {
      const first = candidates.find(test => test.category === preferred)
      if (first) ordered.push(first)
    }
  }
  return [...ordered, ...candidates.filter(test => !ordered.some(item => item.id === test.id))]
    .slice(0, limit).map(test => ({ test, reason: REASONS[test.category] }))
}
