import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAllTests } from '../../lib/useTests'
import { TEST_CATEGORIES, getCategoryMeta } from '../../lib/testCategories'
import { resolveCharacterImage } from '../../lib/characters'
import { recommendSajuTests } from '../../lib/saju/recommendations'
import type { TestCategoryId, TestDefinition } from '../../types/test'
import { ui } from '../../lib/ui'

function RecommendationCard({ test, reason }: { test: TestDefinition; reason: string }) {
  const [failed, setFailed] = useState(false)
  return <Link to={'/tests/' + test.id} className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 transition-colors hover:bg-accent-soft/30 focus-visible:outline-2 focus-visible:outline-accent">
    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cream text-3xl" aria-hidden>
      {failed ? getCategoryMeta(test.category).emoji : <img src={resolveCharacterImage(test.thumbnailCharacter ?? 'adapted')} alt="" loading="lazy" width={80} height={80} onError={() => setFailed(true)} className="size-full object-contain" />}
    </div>
    <div className="min-w-0"><p className="text-sm font-bold leading-snug">{test.title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">{reason}</p>
      <span className="mt-2 block text-xs font-bold text-accent">테스트 해보기 →</span></div>
  </Link>
}

export default function SajuRecommendations({ excludeId, characterIndex, focus }: { excludeId: string; characterIndex: number; focus?: string }) {
  const { tests, loading } = useAllTests()
  const [category, setCategory] = useState<TestCategoryId | 'character'>(() =>
    focus === 'work' ? 'workplace' : focus === 'love' ? 'romance' : focus === 'people' ? 'relationship' : 'character')
  const recommendations = recommendSajuTests(tests, excludeId, characterIndex, category)
  return <section id="saju-recommendations" className={ui.sticker + ' scroll-mt-20'} aria-label="나와 어울리는 심리테스트">
    <p className="text-xs font-bold text-muted">캐릭터를 만났다면, 실제 내 모습도 궁금해!</p>
    <h2 className="mt-1 text-lg font-bold">나와 어울리는 다음 테스트</h2>
    <p className="mt-2 text-sm leading-relaxed">캐릭터 이야기와 고른 관심사를 바탕으로 연결했어요. 지금 궁금한 주제를 눌러 바꿔볼 수도 있어요.</p>
    <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="추천 테스트 관심 분야">
      {[{ id: 'character' as const, label: '캐릭터 추천', emoji: '✨' }, ...TEST_CATEGORIES].map(item => <button type="button" key={item.id} aria-pressed={category === item.id}
        onClick={() => setCategory(item.id)} className={'rounded-full border px-3 py-2 text-xs font-bold ' + (category === item.id ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-white')}>
        {item.emoji} {item.label}</button>)}
    </div>
    <div className="mt-4 space-y-3" aria-live="polite" aria-busy={loading}>
      {loading ? <p className="text-sm text-muted">공개된 테스트를 찾아보고 있어요…</p> : recommendations.length
        ? recommendations.map(({ test, reason }) => <RecommendationCard key={test.id} test={test} reason={reason} />)
        : <p className="text-sm text-muted">이 주제의 공개 테스트는 준비 중이에요. 다른 관심 분야를 골라보세요.</p>}
    </div>
    <p className="mt-3 text-xs leading-relaxed text-muted">재미로 이어보는 추천이며 성격이나 MBTI를 판정한 추천은 아니에요.</p>
  </section>
}
