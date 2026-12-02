import type { TestDefinition } from '../../types/test'
import SajuAvatar from './SajuAvatar'

export default function SajuDualThumbnail({ test }: { test: TestDefinition }) {
  const characters = [test.results.find(result => result.saju?.index === 17), test.results.find(result => result.saju?.index === 42)]
  return <span className="grid size-full grid-cols-2 gap-1 rounded-xl bg-[#f5eadf] p-2" aria-hidden>
    {characters.map((character, i) => <span key={i} className={'flex min-w-0 flex-col justify-center gap-2 rounded-xl p-1 ' + (i ? 'bg-[#ffe1d7]' : 'bg-[#e3efdf]')}>
      <span className="text-center text-[10px] font-bold">{i ? '현실 부캐' : '사주 본캐'}</span>
      <span className="block [&>div]:w-full">{character ? <SajuAvatar character={character} small /> : <span className="block text-center text-4xl">{i ? '🐴' : '🐍'}</span>}</span>
      <span className="text-center text-[10px] font-bold">{i ? '지금의 나' : '캐릭터 속 나'}</span>
    </span>)}
  </span>
}
