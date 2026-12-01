import type { TestCategoryId, TestResultTemplate } from '../types/test'

export type TestCategoryMeta = {
  id: TestCategoryId
  label: string
  emoji: string
}

export const TEST_CATEGORIES: TestCategoryMeta[] = [
  { id: 'workplace', label: '직장생활', emoji: '💼' },
  { id: 'relationship', label: '인간관계', emoji: '🤝' },
  { id: 'romance', label: '연애', emoji: '💕' },
  { id: 'self', label: '자아탐구', emoji: '🔮' },
]

export function getCategoryMeta(id: TestCategoryId): TestCategoryMeta {
  return TEST_CATEGORIES.find((category) => category.id === id) ?? TEST_CATEGORIES[0]
}

export function isSajuTest(test: { resultTemplate?: TestResultTemplate | null }): boolean {
  return test.resultTemplate === 'saju'
}

/** 사주는 주제 탭과 전체 목록에서 빼고, 사주 탭에서만 보여준다. */
export function matchesCategoryTab(
  test: { category: TestCategoryId; resultTemplate?: TestResultTemplate | null },
  tab: TestCategoryId | 'all' | 'saju',
): boolean {
  if (tab === 'saju') return isSajuTest(test)
  if (isSajuTest(test)) return false
  return tab === 'all' || test.category === tab
}
