import type { TestResult } from '../../types/test'
import type { Equipment } from '../../lib/saju/play.mjs'
import SajuAvatar from './SajuAvatar'
import SajuItemGlyph from './SajuItemGlyph'

export default function SajuCharacterStage({ character, equipment, small = false }: { character: TestResult; equipment: Equipment | null; small?: boolean }) {
  return <div className={'saju-character-stage rounded-2xl p-3 ' + (small ? 'mx-auto max-w-[220px]' : '')}>
    <div key={equipment?.item ?? 'original'} className={equipment ? 'saju-equip-pop' : ''}>
      <div className={'relative mx-auto ' + (small ? 'w-fit' : 'w-full max-w-[300px]')}>
        <SajuAvatar character={character} small={small} />
        {equipment ? <span className={'absolute z-10 -translate-x-1/2 rounded-2xl border border-ink/10 bg-white shadow-md ' + (small ? 'bottom-0 left-[78%] h-9 w-9 p-0.5' : 'bottom-2 left-[72%] h-24 w-24 p-1.5')} aria-hidden>
          <SajuItemGlyph name={equipment.item} />
        </span> : null}
      </div>
      {equipment ? <span className="mx-auto mt-3 flex w-fit max-w-full items-center justify-center gap-1 rounded-full border border-ink/10 bg-white/90 px-3 py-2 text-xs font-bold" aria-label="장착한 아이템">
        {equipment.item}
      </span> : null}
    </div>
  </div>
}
