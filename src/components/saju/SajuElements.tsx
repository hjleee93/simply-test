import { useState } from 'react'
import type { ReadingCard } from '../../lib/saju/engine.mjs'
import { elementInventory } from '../../lib/saju/daily.mjs'
import { ELEMENT_COLORS } from '../../lib/saju/catalog'
import { ui } from '../../lib/ui'
import type { TestResult } from '../../types/test'
import type { Equipment, EquipmentSelection } from '../../lib/saju/play.mjs'
import SajuCharacterStage from './SajuCharacterStage'

export default function SajuElements({ reading, character, equipment, onEquip }: {
  reading: ReadingCard; character: TestResult; equipment: Equipment | null; onEquip: (selection: EquipmentSelection | null) => void;
}) {
  const inventory = elementInventory(reading.counts)
  const [selected, setSelected] = useState(() => inventory.find(item => item.lowest)!.index)
  const current = inventory[selected]
  const equal = inventory.every(item => item.count === inventory[0].count)
  return <section aria-label="오행 아이템 장비함"><details id="saju-elements" className={ui.sticker + ' scroll-mt-20'}>
    <summary className="saju-fold-summary cursor-pointer"><span><span className="block text-base font-bold">🎒 내 캐릭터의 오행 장비함</span>
      <span className="mt-1 block text-xs text-muted">{equipment ? equipment.item + ' 장착 중 · 다른 소품도 골라보기' : '오행별 소품을 고르고 나만의 카드 꾸미기'}</span></span><span className="saju-fold-chevron" aria-hidden>⌄</span></summary>
    <div className="mt-4">
    <p className="text-xs font-bold text-muted">성장 · 표현 · 안정 · 정리 · 휴식</p>
    <p className="mt-2 text-sm leading-relaxed">나무(목)·불(화)·흙(토)·금속(금)·물(수)를 캐릭터의 능력으로 상상했어요. 기운을 눌러 나에게 더해볼 소품과 작은 미션을 찾아보세요.</p>
    <div className="mt-4 grid grid-cols-5 gap-1.5">
      {inventory.map(item => <button key={item.element} type="button" aria-pressed={selected === item.index}
        aria-label={item.element + ' 아이템 보기'} onClick={() => setSelected(item.index)}
        className={'min-w-0 rounded-xl px-1 py-3 text-center transition-shadow focus-visible:outline-2 focus-visible:outline-accent ' + (selected === item.index ? 'ring-2 ring-accent ring-offset-2' : '')}
        style={{ backgroundColor: ELEMENT_COLORS[item.index] }}>
        <span className="block text-2xl" aria-hidden>{item.emoji}</span>
        <span className="mt-1 block text-xs font-bold">{item.element} · {item.count}개</span>
        <span className="mt-1 block text-[10px] text-muted">{item.empty ? '빈 슬롯' : item.lowest && !equal ? '살짝 더하기' : '내 기운'}</span>
      </button>)}
    </div>
    <div className="mt-5 rounded-2xl border border-ink/10 p-4" style={{ backgroundColor: ELEMENT_COLORS[current.index] + '66' }}>
      <p className="text-xs font-bold text-muted">{current.empty ? current.element + ' 기운이 표면 글자에 보이지 않는다면' : current.lowest && !equal ? '상대적으로 적게 보이는 ' + current.element + ' 기운에는' : current.element + ' 기운을 소품으로 표현하면'}</p>
      <h3 className="mt-1 text-base font-bold">{current.emoji} {current.name}</h3>
      <p className="mt-2 text-sm font-bold">{current.ability}</p>
      <p className="mt-2 text-sm leading-relaxed">{current.story}</p>
      <p className="mt-4 text-xs font-bold">장착해볼 아이템</p>
      <p className="mt-1 text-xs text-muted">소품을 누르면 캐릭터 카드에 붙어요. 꾸민 모습은 이미지로도 저장할 수 있어요.</p>
      <ul className="mt-2 flex flex-wrap gap-2">{current.items.map((item, itemIndex) => <li key={item}>
        <button type="button" aria-label={item + ' 장착'} aria-pressed={equipment?.elementIndex === current.index && equipment.itemIndex === itemIndex}
          onClick={() => onEquip({ elementIndex: current.index, itemIndex })}
          className={'rounded-full border px-3 py-2 text-xs font-bold ' + (equipment?.elementIndex === current.index && equipment.itemIndex === itemIndex ? 'border-ink bg-ink text-white' : 'border-transparent bg-white/85')}>
          {item}{equipment?.elementIndex === current.index && equipment.itemIndex === itemIndex ? ' ✓' : ''}</button>
      </li>)}</ul>
      <div className="mt-4 rounded-xl bg-white/70 p-3 text-center" style={{ backgroundColor: equipment ? ELEMENT_COLORS[equipment.elementIndex] : undefined }}>
        <SajuCharacterStage character={character} equipment={equipment} small />
        <p role="status" className="mt-2 text-xs font-bold">{equipment ? equipment.item + ' 장착 완료! 위쪽 결과 카드에도 반영했어요.' : '마음에 드는 아이템 하나를 골라보세요.'}</p>
        {equipment ? <button type="button" onClick={() => onEquip(null)} className="mt-2 text-xs underline underline-offset-2">아이템 해제</button> : null}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted">꾸미기와 미션 완료는 이 브라우저에 기억해요. 출생정보는 별도로 직접 저장을 선택한 경우에만 기기에 보관해요. 공유 링크에는 꾸미기와 출생정보가 포함되지 않아요.</p>
      <p className="mt-3 text-xs leading-relaxed text-muted">새로 살 필요는 없어요. 갖고 있는 물건 중 비슷한 색이나 소재를 골라도 좋아요.</p>
      <div className="mt-4 rounded-xl bg-white/80 p-3">
        <h4 className="text-sm font-bold">작은 보완 미션</h4><p className="mt-1 text-sm leading-relaxed">{current.mission}</p>
      </div>
    </div>
    <p className="mt-3 text-xs leading-relaxed text-muted">{reading.knownTime ? '여덟' : '시간을 제외한 여섯'} 글자의 오행 개수를 재료로 만든 재미용 설정이에요. 빈 슬롯이 단점이라는 뜻은 아니며, 소품에 사주나 운을 바꾸는 효과가 있다는 의미는 아니에요.</p>
    </div></details></section>
}
