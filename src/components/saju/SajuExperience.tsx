import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { TestDefinition, TestResult } from '../../types/test'
import { calculateSaju, characterAffinity, decodeReading, ELEMENTS, encodeReading, pillarName } from '../../lib/saju/engine.mjs'
import type { BirthInput, ReadingCard, SajuReading } from '../../lib/saju/engine.mjs'
import { ELEMENT_COLORS, ELEMENT_STORIES, MODIFIERS } from '../../lib/saju/catalog'
import { ui } from '../../lib/ui'
import ResultShareActions from '../ResultShareActions'
import SajuAvatar from './SajuAvatar'
import SajuBirthForm from './SajuBirthForm'

function CharacterMatch({ character }: { character: TestResult }) {
  return <div className="rounded-xl bg-white/80 p-3 text-center">
    <SajuAvatar character={character} small /><p className="mt-2 text-xs font-bold">{character.title}</p>
    <p className="mt-1 text-[11px] text-muted">{character.keyword}</p>
  </div>
}

export default function SajuExperience({ test, preview = false }: { test: TestDefinition; preview?: boolean }) {
  const [params, setParams] = useSearchParams()
  const [reading, setReading] = useState<ReadingCard | SajuReading | null>(() => preview ? null : decodeReading(params.toString()))
  const [compareOpen, setCompareOpen] = useState(false)
  const [friend, setFriend] = useState<SajuReading | null>(null)
  const shareRef = useRef<HTMLDivElement>(null)
  const character = reading ? test.results.find(result => result.saju?.index === reading.characterIndex) : undefined
  const invalidSharedLink = !preview && params.has('c') && !decodeReading(params.toString())

  function submit(input: BirthInput) {
    const next = calculateSaju(input)
    if (!test.results.some(result => result.saju?.index === next.characterIndex)) throw new Error('이 일주의 캐릭터가 아직 등록되지 않았어요.')
    setReading(next); setFriend(null); setCompareOpen(false)
    if (!preview) setParams(encodeReading(next), { replace: true })
  }

  function reset() {
    setReading(null); setFriend(null); setCompareOpen(false)
    if (!preview) setParams({}, { replace: true })
  }

  if (!reading || !character?.saju) return <div className="mx-auto max-w-[480px]">
    <div className="mb-6 text-center">
      <p className="mb-2 text-xs font-bold tracking-widest text-muted">나의 사주 캐릭터</p>
      <h1 className={ui.pageTitle}>{test.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">태어난 순간의 사주를 귀여운 캐릭터로 만나보세요.<br />60일주 캐릭터에 나만의 오행 분위기를 더해요.</p>
    </div>
    {invalidSharedLink ? <p role="alert" className="mb-4 text-sm text-accent">공유 주소가 올바르지 않아요. 내 정보로 다시 시작해주세요.</p> : null}
    <SajuBirthForm onSubmit={submit} />
  </div>

  const dominant = reading.dominant
  const modifier = dominant === null ? '여러 빛을 품은' : (character.saju.modifiers?.[dominant] || MODIFIERS[dominant])
  const background = dominant === null ? '#f4ede3' : ELEMENT_COLORS[dominant]
  const full = 'pillars' in reading ? reading : null
  const getMatches = (indexes: number[], tension = false) => [...indexes]
    .sort((a, b) => (reading.counts[Math.floor((a % 10) / 2)] - reading.counts[Math.floor((b % 10) / 2)]) * (tension ? -1 : 1))
    .slice(0, 2)
    .map(index => test.results.find(result => result.saju?.index === index))
    .filter((result): result is TestResult => Boolean(result))
  const good = getMatches(character.saju.good)
  const tension = getMatches(character.saju.tension, true)
  const friendCharacter = friend ? test.results.find(result => result.saju?.index === friend.characterIndex) : undefined
  const affinity = friend ? characterAffinity(reading.characterIndex, friend.characterIndex) : null

  return <div className="mx-auto max-w-[480px] space-y-6">
    <div ref={shareRef} className="rounded-3xl border border-ink/10 p-5 text-center" style={{ backgroundColor: background }}>
      <p className="text-xs font-bold text-muted">내 사주를 캐릭터로 풀이하면?</p>
      <p className="mt-4 text-sm font-bold">{modifier}</p>
      <h1 className="mt-1 text-2xl font-bold">{character.title}</h1>
      <div className="my-4"><SajuAvatar key={character.id} character={character} /></div>
      <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-xs font-bold">{character.keyword}</span>
      <p className="mx-auto mt-4 max-w-[300px] text-base font-bold leading-relaxed">{character.oneLiner || character.description}</p>
      <p className="mt-5 text-xs font-bold text-muted">심플리테스트 · Simply Test</p>
    </div>

    {!preview ? <ResultShareActions shareRef={shareRef} thresholdPercent={0} resultTitle={character.title}
      shareText={modifier + ' ' + character.title + ' · ' + character.keyword} shareTitle={test.title} testId={test.id} resultId={character.id} /> : null}

    <section className={ui.sticker}>
      <h2 className="mb-3 font-bold">내 사주에 담긴 다섯 가지 기운</h2>
      <div className="grid grid-cols-5 gap-2 text-center">
        {ELEMENTS.map((element, index) => <div key={element} className="rounded-xl px-1 py-3" style={{ backgroundColor: ELEMENT_COLORS[index] }}>
          <p className="text-xs">{element}</p><p className="mt-1 text-xl font-bold">{reading.counts[index]}</p>
        </div>)}
      </div>
      <p className="mt-3 text-sm leading-relaxed">{dominant === null
        ? '가장 많은 오행이 둘 이상이라 여러 분위기가 함께 드러나는 캐릭터로 표현했어요.'
        : (character.saju.elementStories?.[dominant] || ELEMENT_STORIES[dominant])}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">천간·지지 {reading.knownTime ? '8' : '6'}글자의 표면 오행 개수예요. 지장간·계절 가중치나 용신 판정은 포함하지 않아요.</p>
    </section>

    <section className={ui.sticker}>
      <h2 className="mb-2 font-bold">이 캐릭터가 나온 이유</h2>
      <p className="whitespace-pre-line text-sm leading-relaxed">{character.description}</p>
      <p className="mt-3 text-sm leading-relaxed">기본 캐릭터는 {character.keyword}, 앞에 붙은 분위기는 전체 오행 분포에서 연결했어요. 캐릭터 이름과 성격 설명은 심플리테스트의 창작 해석이에요.</p>
      {full ? <>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          {['연주', '월주', '일주', '시주'].map((name, index) => <div key={name} className="rounded-xl bg-cream-dark/50 py-3">
            <p className="text-xs text-muted">{name}</p><p className="mt-1 font-bold">{full.pillars[index] ? pillarName(full.pillars[index]!) : '미상'}</p>
            <p className="text-xs text-muted">{full.pillars[index] || '—'}</p>
          </div>)}
        </div>
        <p className="mt-3 text-xs text-muted">한국 표준시 · {full.dayBoundary === 'midnight' ? '00시' : '23시'} 일주 변경 · 전통 대운 방향 {full.flowDirection}</p>
        <p className="mt-1 text-xs text-muted">대운 시작 나이와 운세는 계산하지 않아요.</p>
        {full.warnings.map(warning => <p key={warning} className="mt-2 text-xs leading-relaxed text-muted">{warning}</p>)}
      </> : <p className="mt-3 text-xs text-muted">공유 카드에는 출생정보와 사주 원국을 담지 않아요. 본인 정보로 계산하면 자세한 내용을 확인할 수 있어요.</p>}
    </section>

    {character.strengths?.length ? <section className={ui.sticker}><h2 className="mb-2 font-bold">캐릭터가 가진 장점</h2>
      <ul className="space-y-2 text-sm">{character.strengths.map(item => <li key={item}>✦ {item}</li>)}</ul>
      {character.advice ? <p className="mt-3 text-sm leading-relaxed">{character.advice}</p> : null}
    </section> : null}

    <section className="rounded-2xl bg-[#edf4e8] p-4">
      <h2 className="mb-3 font-bold">💕 상성 좋은 캐릭터</h2>
      <div className="grid grid-cols-2 gap-3">{good.map(result => <CharacterMatch key={result.id} character={result} />)}</div>
      <p className="mt-3 text-xs leading-relaxed text-muted">캐릭터별로 정한 대표 조합이에요. 기본 후보는 일지 육합을 참고했어요. 내 오행 분포에 적게 나타난 기운의 캐릭터를 먼저 보여줘요.</p>
    </section>
    <section className="rounded-2xl bg-[#fff0e7] p-4">
      <h2 className="mb-3 font-bold">⚡ 티격태격할 수 있는 캐릭터</h2>
      <div className="grid grid-cols-2 gap-3">{tension.map(result => <CharacterMatch key={result.id} character={result} />)}</div>
      <p className="mt-3 text-xs leading-relaxed text-muted">일지 충을 모티프로 한 조합이에요. 다르다고 나쁜 관계라는 뜻은 아니에요. 시작 방식과 약속 기준을 먼저 맞춰보세요.</p>
    </section>

    <section className={ui.sticker}>
      <h2 className="font-bold">MBTI로 비유하면?</h2><p className="mt-3 text-3xl font-bold">{character.saju.mbti} 느낌</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">캐릭터의 창작 성격을 MBTI에 비유한 표현이에요. 생년월일로 실제 MBTI를 판정한 결과가 아니에요.</p>
    </section>

    <section className={ui.sticker}>
      <button type="button" className={ui.btnSecondary} onClick={() => setCompareOpen(value => !value)} aria-expanded={compareOpen}>
        친구의 사주 캐릭터와 비교하기
      </button>
      {compareOpen ? <div className="mt-5">
        <SajuBirthForm label="친구 캐릭터와 상성 보기" onSubmit={input => { setFriend(calculateSaju(input)) }} />
        {friendCharacter && affinity ? <div className="mt-5 rounded-xl bg-cream-dark/50 p-4">
          <CharacterMatch character={friendCharacter} />
          <p className="mt-3 text-sm font-bold">{affinity.kind === 'harmony' ? '서로 맞춰가는 찰떡 조합' : affinity.kind === 'tension' ? '다름을 알아가는 티격태격 조합' : affinity.kind === 'support' ? '서로 응원하는 조합' : '새로운 면을 발견하는 조합'}</p>
          <p className="mt-2 text-sm leading-relaxed">{affinity.reason}</p>
          <p className="mt-2 text-xs text-muted">두 사람의 일주 관계를 활용한 캐릭터 비교이며 종합 사주 궁합 판정은 아니에요.</p>
        </div> : null}
      </div> : null}
    </section>
    <p className="text-center text-xs leading-relaxed text-muted">전통 명리 요소를 활용한 재미용 캐릭터 콘텐츠예요.<br />계산과 창작 해석을 구분하며 미래의 사건을 예측하지 않아요.</p>
    <button type="button" onClick={reset} className={ui.btnSecondary}>다른 생년월일로 다시 보기</button>
  </div>
}
