import { useSearchParams } from 'react-router-dom'
import type { CategoryFilter } from '../components/CategoryTabs'
import { TEST_CATEGORIES } from './testCategories'

/**
 * 탭 선택을 ?category= 로 URL에 남긴다. replace라 히스토리는 쌓이지 않아
 * 뒤로가기는 그대로 이전 페이지로 가고, 테스트를 보고 돌아오면 보던 탭이 유지된다.
 */
export function useCategoryParam(): [CategoryFilter, (next: CategoryFilter) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const raw = searchParams.get('category')
  const active: CategoryFilter =
    raw === 'saju' || TEST_CATEGORIES.some((category) => category.id === raw)
      ? (raw as CategoryFilter)
      : 'all'

  const setActive = (next: CategoryFilter) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        if (next === 'all') params.delete('category')
        else params.set('category', next)
        return params
      },
      { replace: true, preventScrollReset: true },
    )
  }

  return [active, setActive]
}
