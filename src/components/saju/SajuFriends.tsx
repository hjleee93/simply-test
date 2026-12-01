import type { TestResult } from '../../types/test'
import { characterFriendship } from '../../lib/saju/friendship.mjs'
import SajuAvatar from './SajuAvatar'

export function SajuFriendCard({ selfIndex, character }: { selfIndex: number; character: TestResult }) {
  if (!character.saju) return null
  const story = characterFriendship(selfIndex, character.saju.index)
  return <article aria-label={character.title + '와의 캐릭터 상성'} className="rounded-2xl border border-ink/10 bg-white/85 p-4">
    <div className="flex items-center gap-4">
      <div className="shrink-0"><SajuAvatar character={character} small /></div>
      <div className="min-w-0"><h3 className="text-sm font-bold">{character.title}</h3>
        <p className="mt-1 text-xs text-muted">{character.keyword}</p>
        <p className="mt-2 text-sm font-bold">{story.title}</p>
      </div>
    </div>
    <p className="mt-3 text-sm leading-relaxed">{story.scene}</p>
    <div className="mt-4 space-y-4 text-sm leading-relaxed">
      <div><h4 className="font-bold">🤝 함께하면 잘 맞는 점</h4><p className="mt-1">{story.teamwork}</p></div>
      <div><h4 className="font-bold">💭 엇갈릴 수 있는 순간</h4><p className="mt-1">{story.watch}</p></div>
      <div><h4 className="font-bold">🧩 서로 이렇게 보완해요</h4>
        <p className="mt-2"><span className="font-bold">내가 친구에게</span><br />{story.toFriend}</p>
        <p className="mt-2"><span className="font-bold">친구가 나에게</span><br />{story.fromFriend}</p>
      </div>
    </div>
    <div className="mt-4 rounded-xl bg-cream-dark/40 p-3">
      <p className="text-xs font-bold">이렇게 말해보세요</p><p className="mt-1 text-sm leading-relaxed">“{story.conversation}”</p>
    </div>
    <details className="mt-3 text-xs leading-relaxed text-muted">
      <summary className="cursor-pointer font-bold">둘이 해볼 미션과 이 조합의 기준</summary>
      <p className="mt-2 text-sm text-ink">{story.mission}</p>
      <p className="mt-2">{story.basis}</p>
      <p className="mt-2">생활 장면과 대화법은 두 캐릭터의 기본 성향을 바탕으로 쓴 창작 이야기예요. 실제 두 사람의 성격이나 궁합을 판정하지 않아요.</p>
    </details>
  </article>
}

export default function SajuFriends({ selfIndex, harmony, tension }: { selfIndex: number; harmony: TestResult[]; tension: TestResult[] }) {
  return <>
    <section aria-label="호흡을 맞춰보는 친구" className="rounded-2xl bg-[#edf4e8] p-4">
      <h2 className="font-bold">💕 호흡을 맞춰보는 친구 · 육합</h2>
      <p className="mt-2 text-sm leading-relaxed">서로의 장점을 나눠 쓰는 친구라면 어떤 모습일까요? 전통의 ‘육합’ 짝을 바탕으로 함께하는 장면과 둘 사이에 필요한 배려를 상상했어요.</p>
      <div className="mt-4 space-y-4">{harmony.map(character => <SajuFriendCard key={character.id} selfIndex={selfIndex} character={character} />)}</div>
      <p className="mt-3 text-xs leading-relaxed text-muted">육합은 태어난 날의 두 지지가 맺는 관계 이름이에요. 소개한 친구는 후보 중 일부이며 궁합 순위가 아니에요. 오행이 적다고 상대가 채워준다는 뜻은 아니에요.</p>
    </section>
    <section aria-label="다른 리듬을 가진 친구" className="rounded-2xl bg-[#fff0e7] p-4">
      <h2 className="font-bold">⚡ 다른 리듬을 가진 친구 · 충</h2>
      <p className="mt-2 text-sm leading-relaxed">다른 리듬이 만나면 나 혼자 놓치던 관점을 발견할 수도 있어요. 전통의 ‘충’ 짝을 바탕으로 부딪힐 수 있는 순간과 서로 맞춰가는 방법을 이야기로 풀었어요.</p>
      <div className="mt-4 space-y-4">{tension.map(character => <SajuFriendCard key={character.id} selfIndex={selfIndex} character={character} />)}</div>
      <p className="mt-3 text-xs leading-relaxed text-muted">충은 태어난 날의 두 지지가 마주 보는 관계 이름이에요. 피해야 할 사람이나 나쁜 궁합이라는 뜻은 아니에요. 같은 짝에도 실제 관계는 대화와 경험에 따라 달라져요.</p>
    </section>
  </>
}
