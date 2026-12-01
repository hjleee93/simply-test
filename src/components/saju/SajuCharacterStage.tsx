import type { TestResult } from '../../types/test'
import type { Equipment } from '../../lib/saju/play.mjs'
import SajuAvatar from './SajuAvatar'

export default function SajuCharacterStage({ character, equipment, small = false }: { character: TestResult; equipment: Equipment | null; small?: boolean }) {
  return <div className={'saju-character-stage rounded-2xl p-3 ' + (small ? 'mx-auto max-w-[180px]' : '')}>
    <div key={equipment?.item ?? 'original'} className={equipment ? 'saju-equip-pop' : ''}>
      <SajuAvatar character={character} small={small} />
    </div>
    {equipment ? <span key={equipment.item} className="saju-equip-pop mx-auto mt-2 flex w-fit max-w-full items-center justify-center gap-1 rounded-full border border-ink/10 bg-white/90 px-3 py-2 text-xs font-bold" aria-label="장착한 아이템">
      <span aria-hidden>{equipment.emoji}</span>{equipment.item}
    </span> : null}
  </div>
}
