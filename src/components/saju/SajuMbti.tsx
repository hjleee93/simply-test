import { mbtiCharacterStory } from '../../lib/saju/mbti.mjs'
import type { BasicInterpretation } from '../../lib/saju/interpretation.mjs'
import { ui } from '../../lib/ui'

export default function SajuMbti({ type, basic }: { type: string; basic: BasicInterpretation }) {
  const story = mbtiCharacterStory(type)
  return <section className={ui.sticker} aria-label="MBTI 캐릭터 상세 설명">
    <details><summary className="saju-fold-summary cursor-pointer"><span><span className="block font-bold">MBTI로 비유하면? · {type} 느낌</span>
      <span className="mt-1 block text-xs text-muted">{story.title}</span></span><span className="saju-fold-chevron" aria-hidden>⌄</span></summary>
    <div className="mt-3">
    <p className="mt-3 text-sm leading-relaxed">{story.intro}</p>
    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      {story.preferences.map(item => <div key={item.letter} className="rounded-xl bg-cream-dark/40 p-3">
        <p className="text-sm font-bold">{item.letter} · {item.label}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">{item.story}</p>
      </div>)}
    </div>
    <div className="mt-5 space-y-4">
      <div><h3 className="text-sm font-bold">일과 일상에서는</h3><p className="mt-2 text-sm leading-relaxed">{story.work}</p></div>
      <div><h3 className="text-sm font-bold">가까운 사람에게는</h3><p className="mt-2 text-sm leading-relaxed">{story.relationships}</p></div>
      <div><h3 className="text-sm font-bold">스트레스가 쌓이면</h3><p className="mt-2 text-sm leading-relaxed">{story.stress}</p></div>
      <div className="rounded-xl bg-accent-soft p-3"><h3 className="text-sm font-bold">이 캐릭터가 편해지는 방법</h3><p className="mt-2 text-sm leading-relaxed">{story.recharge}</p></div>
    </div>
    <details className="mt-4 text-xs leading-relaxed text-muted">
      <summary className="cursor-pointer font-bold">사주 캐릭터와 어떻게 연결했나요?</summary>
      <p className="mt-2">{type === basic.mbtiAnalogy
        ? `${basic.dayName}의 일지 본기는 ${basic.hidden[0].stem}, 일간과는 ${basic.principalRole} 관계예요. 이 관계를 ‘${basic.tag}’라는 캐릭터 설정으로 풀고 ${type}에 비유했어요.`
        : `운영자가 이 캐릭터의 행동과 분위기에 ${type} 비유를 붙였어요. 일지 본기 ${basic.principalRole}에 사용하는 기본 비유와는 별도로 정한 설정이에요.`}</p>
    </details>
    <p className="mt-3 text-xs leading-relaxed text-muted">사주 캐릭터를 MBTI에 빗댄 창작 설명이에요. 실제 내 MBTI를 판정한 결과는 아니에요.</p>
    </div></details>
  </section>
}
