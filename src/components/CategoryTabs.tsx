import { cn } from '../lib/cn'
import type { TestCategoryMeta } from '../lib/testCategories'
import type { TestCategoryId } from '../types/test'

export type CategoryFilter = TestCategoryId | 'all' | 'saju'

interface CategoryTabsProps {
  categories: TestCategoryMeta[]
  active: CategoryFilter
  onChange: (next: CategoryFilter) => void
  allLabel?: string
  showSaju?: boolean
  className?: string
}

export default function CategoryTabs({
  categories,
  active,
  onChange,
  allLabel = '전체',
  showSaju = false,
  className,
}: CategoryTabsProps) {
  const tabClass = (selected: boolean) =>
    cn(
      'shrink-0 border-b-2 py-2.5 transition-colors',
      selected ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink',
    )

  return (
    <div className={cn(
        'flex gap-5 overflow-x-auto text-sm font-bold [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className,
      )} role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={active === 'all'}
        className={tabClass(active === 'all')}
        onClick={() => onChange('all')}
      >
        {allLabel}
      </button>
      {showSaju ? (
        <button
          type="button"
          role="tab"
          aria-selected={active === 'saju'}
          className={tabClass(active === 'saju')}
          onClick={() => onChange('saju')}
        >
          사주
        </button>
      ) : null}
      {showSaju && categories.length > 0 ? (
        <span aria-hidden className="my-3.5 w-px shrink-0 self-stretch bg-ink/15" />
      ) : null}
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          role="tab"
          aria-selected={active === category.id}
          className={tabClass(active === category.id)}
          onClick={() => onChange(category.id)}
        >
          {category.label}
        </button>
      ))}
    </div>
  )
}
