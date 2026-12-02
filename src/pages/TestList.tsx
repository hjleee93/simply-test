import { useMemo, useState } from 'react'
import CategoryTabs, { type CategoryFilter } from '../components/CategoryTabs'
import PageLayout from '../components/PageLayout'
import Reveal from '../components/Reveal'
import TestListCard from '../components/TestListCard'
import { useAllTests } from '../lib/useTests'
import { isSajuTest, matchesCategoryTab, TEST_CATEGORIES } from '../lib/testCategories'
import { ui } from '../lib/ui'

export default function TestList() {
  const { tests, loading } = useAllTests()
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(() => new URLSearchParams(window.location.search).get('category') === 'saju' ? 'saju' : 'all')

  const availableCategories = useMemo(
    () =>
      TEST_CATEGORIES.filter((category) =>
        tests.some((test) => !isSajuTest(test) && test.category === category.id),
      ),
    [tests],
  )
  const hasSaju = useMemo(() => tests.some((test) => isSajuTest(test)), [tests])

  const filteredTests = useMemo(
    () => tests.filter((test) => matchesCategoryTab(test, activeCategory)),
    [tests, activeCategory],
  )

  return (
    <PageLayout
      backTo="/"
      backLabel="홈"
      tabs={
        <CategoryTabs
          categories={availableCategories}
          active={activeCategory}
          onChange={setActiveCategory}
          showSaju={hasSaju}
        />
      }
    >
      <header className="mb-4">
        <h1 className={ui.pageTitle}>{activeCategory === 'saju' ? '사주' : '테스트'}</h1>
      </header>

      <section>
        {loading ? (
          <p className="py-8 text-sm text-muted">불러오는 중...</p>
        ) : filteredTests.length === 0 ? (
          <p className="py-8 text-sm text-muted">이 분류에는 테스트가 없어요.</p>
        ) : (
          <div key={activeCategory} className="tab-swap mt-4 grid grid-cols-2 gap-x-4 gap-y-6">
            {filteredTests.map((test, index) => (
              <Reveal key={test.id} delay={(index % 2) * 70}>
                <TestListCard test={test} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </PageLayout>
  )
}
