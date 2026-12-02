import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { TestDefinition, TestResult } from '../../types/test'
import { trackTestComplete } from '../../lib/analytics'
import { calculateSaju, characterAffinity, decodeReading, encodeReading } from '../../lib/saju/engine.mjs'
import type { BirthInput, ReadingCard, SajuReading } from '../../lib/saju/engine.mjs'
import { ELEMENT_COLORS } from '../../lib/saju/catalog'
import { basicInterpretation, contextualInterpretation, compareChartContext, CLASSICAL_SOURCES } from '../../lib/saju/interpretation.mjs'
import { ui } from '../../lib/ui'
import ResultShareActions from '../ResultShareActions'
import SajuCharacterStage from './SajuCharacterStage'
import SajuBirthForm from './SajuBirthForm'
import SajuMbti from './SajuMbti'
import SajuReadingGuide from './SajuReadingGuide'
import SajuElements from './SajuElements'
import SajuDaily from './SajuDaily'
import SajuFriends, { SajuFriendCard } from './SajuFriends'
import SajuRecommendations from './SajuRecommendations'
import SajuDeviceProfile from './SajuDeviceProfile'
import { saveBirthToDevice } from '../../lib/saju/saved-birth.mjs'
import { equipmentFor, readPlayState, writePlayState } from '../../lib/saju/play.mjs'
import type { SajuPlayState } from '../../lib/saju/play.mjs'
import { lifeContextStory } from '../../lib/saju/life-context.mjs'
import type { LifeContext } from '../../lib/saju/life-context.mjs'
import { saveTestResult } from '../../lib/supabase'
import { getVisitorId } from '../../lib/visitorId'

function savedPlay(reading: ReadingCard | null, preview: boolean): SajuPlayState {
  try { if (reading && !preview) return readPlayState(window.localStorage, reading) } catch { /* 기기 저장을 허용하지 않아도 테스트는 진행한다. */ }
  return { equipment: null, completedDay: null }
}

export default function SajuExperience({ test, preview = false }: { test: TestDefinition; preview?: boolean }) {
  const [params, setParams] = useSearchParams()
  const [reading, setReading] = useState<ReadingCard | SajuReading | null>(() => preview ? null : decodeReading(params.toString()))
  const [play, setPlay] = useState<SajuPlayState>(() => savedPlay(reading, preview))
  const [playNotice, setPlayNotice] = useState('')
  const [compareOpen, setCompareOpen] = useState(false)
  const [friend, setFriend] = useState<SajuReading | null>(null)
  const [lifeContext, setLifeContext] = useState<LifeContext>()
  const [birthInput, setBirthInput] = useState<BirthInput | null>(null)
  const shareRef = useRef<HTMLDivElement>(null)
  const character = reading ? test.results.find(result => result.saju?.index === reading.characterIndex) : undefined
  const invalidSharedLink = !preview && params.has('c') && !decodeReading(params.toString())

  function submit(input: BirthInput, currentContext?: LifeContext, saveToDevice = false) {
    const next = calculateSaju(input)
    const matched = test.results.find(result => result.saju?.index === next.characterIndex)
    if (!matched) throw new Error('이 일주의 캐릭터가 아직 등록되지 않았어요.')
    if (saveToDevice && !preview) {
      let saved = false
      try { saved = saveBirthToDevice(window.localStorage, input) } catch { /* 아래에서 저장 제한을 안내한다. */ }
      if (!saved) throw new Error('이 브라우저에는 저장할 수 없어요. 저장 선택을 해제하면 결과를 볼 수 있어요.')
    }
    setBirthInput({ ...input })
    setReading(next); setPlay(savedPlay(next, preview)); setPlayNotice(''); setFriend(null); setCompareOpen(false); setLifeContext(currentContext)
    if (!preview) {
      setParams(encodeReading(next), { replace: true })
      // 서버에는 생년월일시·성별·생활 상황을 보내지 않고, 나온 캐릭터만 남긴다.
      trackTestComplete(test.id, matched.id)
      void saveTestResult({
        visitorId: getVisitorId(),
        testSlug: test.id,
        resultId: matched.id,
        score: 0,
      })
    }
  }

  function reset() {
    setReading(null); setBirthInput(null); setPlay(savedPlay(null, preview)); setPlayNotice(''); setFriend(null); setCompareOpen(false); setLifeContext(undefined)
    if (!preview) setParams({}, { replace: true })
  }

  if (!reading || !character?.saju) return <div data-clarity-mask="true" className="clarity-mask mx-auto max-w-[480px]">
    <div className="mb-6 text-center">
      <p className="mb-2 text-xs font-bold tracking-widest text-muted">나의 사주 캐릭터</p>
      <h1 className={ui.pageTitle}>{test.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">태어난 순간의 사주를 귀여운 캐릭터로 만나보세요.<br />태어난 날로 기본 캐릭터를 찾고, 계절과 시간으로 이야기를 더해요.</p>
    </div>
    {invalidSharedLink ? <p role="alert" className="mb-4 text-sm text-accent">공유 주소가 올바르지 않아요. 내 정보로 다시 시작해주세요.</p> : null}
    <SajuBirthForm onSubmit={submit} collectContext allowDeviceSave={!preview} />
  </div>

  const dominant = reading.dominant
  const equipment = equipmentFor(play.equipment)
  const basic = basicInterpretation(reading.characterIndex)
  const modifier = basic.tag
  const background = equipment ? ELEMENT_COLORS[equipment.elementIndex] : dominant === null ? '#f4ede3' : ELEMENT_COLORS[dominant]
  const full = 'pillars' in reading ? reading : null
  const context = full ? contextualInterpretation(full) : null
  const lifeStory = context ? lifeContextStory(lifeContext, context) : null
  const getMatches = (indexes: number[], kind: 'harmony' | 'tension') => [...indexes]
    .filter(index => Number.isInteger(index) && index >= 0 && index < 60 && characterAffinity(reading.characterIndex, index).kind === kind)
    .slice(0, 2)
    .map(index => test.results.find(result => result.saju?.index === index))
    .filter((result): result is TestResult => Boolean(result))
  const good = getMatches(character.saju.good, 'harmony')
  const tension = getMatches(character.saju.tension, 'tension')
  const friendCharacter = friend ? test.results.find(result => result.saju?.index === friend.characterIndex) : undefined
  const affinity = friend ? characterAffinity(reading.characterIndex, friend.characterIndex) : null
  const comparison = full && friend ? compareChartContext(full, friend) : null

  function updatePlay(next: SajuPlayState) {
    setPlay(next)
    if (preview || !reading) return
    try {
      if (writePlayState(window.localStorage, reading, next)) { setPlayNotice(''); return }
    } catch { /* 기기 저장이 차단된 경우에는 현재 화면에서만 반영한다. */ }
    setPlayNotice('지금은 이 창에서만 반영돼요. 다시 열면 꾸미기와 완료 표시가 초기화될 수 있어요.')
  }

  function openDetail(id: string) {
    const detail = document.getElementById(id)
    if (detail instanceof HTMLDetailsElement) detail.open = true
  }

  return <div data-clarity-mask="true" className="clarity-mask mx-auto max-w-[480px] space-y-6">
    <div ref={shareRef} role="region" aria-label="나의 사주 캐릭터 카드" data-equipped-item={equipment?.item ?? ''} className="rounded-3xl border border-ink/10 p-5 text-center transition-colors duration-300 motion-reduce:transition-none" style={{ backgroundColor: background }}>
      <p className="text-xs font-bold text-muted">내 사주를 캐릭터로 풀이하면?</p>
      <p className="mt-4 text-sm font-bold">{modifier}</p>
      <h1 className="mt-1 text-2xl font-bold">{character.title}</h1>
      <div className="my-4"><SajuCharacterStage character={character} equipment={equipment} /></div>
      <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-xs font-bold">{character.keyword}</span>
      <p className="mx-auto mt-4 max-w-[300px] text-base font-bold leading-relaxed">{character.oneLiner || basic.oneLiner}</p>
      <p className="mt-5 text-xs font-bold text-muted">심플리테스트 · Simply Test</p>
    </div>

    {!preview ? <ResultShareActions shareRef={shareRef} thresholdPercent={0} resultTitle={character.title}
      shareText={modifier + ' ' + character.title + ' · ' + character.keyword} shareTitle={test.title} testId={test.id} resultId={character.id} /> : null}

    <nav aria-label="결과 페이지 바로가기" className="flex flex-wrap justify-center gap-2 text-xs font-bold">
      <a className="rounded-full border border-ink/15 bg-white px-3 py-2" href="#saju-daily">✨ 오늘의 미션</a>
      <a className="rounded-full border border-ink/15 bg-white px-3 py-2" href="#saju-elements" onClick={() => openDetail('saju-elements')}>🎒 아이템 꾸미기</a>
      <a className="rounded-full border border-ink/15 bg-white px-3 py-2" href="#saju-reading" onClick={() => openDetail('saju-reading')}>📖 상세 풀이</a>
      {!preview ? <a className="rounded-full border border-ink/15 bg-white px-3 py-2" href="#saju-recommendations">💌 다음 테스트</a> : null}
    </nav>
    {playNotice ? <p role="status" className="text-xs leading-relaxed text-muted">{playNotice}</p> : null}
    <SajuDaily key={'daily-' + character.id + reading.counts.join('.')} reading={reading} character={character} preview={preview}
      completedDay={play.completedDay} onComplete={completedDay => updatePlay({ ...play, completedDay })} />
    {!preview ? <SajuDeviceProfile key={'profile-' + character.id} input={birthInput} onLoad={input => submit(input)} /> : null}
    <section className={ui.sticker} aria-label="내 캐릭터 핵심 요약">
      <h2 className="text-sm font-bold">내 캐릭터, 이것만 기억해요</h2>
      <p className="mt-2 text-sm leading-relaxed">✦ {basic.strengths[0]}</p>
      <p className="mt-2 text-sm leading-relaxed">💡 {basic.advice}</p>
    </section>
    <SajuElements key={'elements-' + character.id + reading.counts.join('.')} reading={reading} character={character} equipment={equipment}
      onEquip={selection => updatePlay({ ...play, equipment: selection })} />

    <details id="saju-reading" className="scroll-mt-20 rounded-2xl border border-ink/10 bg-white p-4">
      <summary className="saju-fold-summary cursor-pointer"><span><span className="block text-base font-bold">📖 내 사주 자세히 보기</span>
        <span className="mt-1 block text-xs leading-relaxed text-muted">캐릭터가 나온 이유 · 성향 · 보완점 · 사주 글자</span></span><span className="saju-fold-chevron" aria-hidden>⌄</span></summary>
      <div className="mt-4 space-y-4">
    <section className={ui.sticker}>
      <h2 className="mb-2 font-bold">이 캐릭터가 나온 이유</h2>
      <SajuReadingGuide basic={basic} full={full} />
    </section>

    <section className={ui.sticker}>
      <h2 className="mb-2 font-bold">기본 캐릭터가 가진 장점</h2>
      <ul className="space-y-2 text-sm">{basic.strengths.map(item => <li key={item}>✦ {item}</li>)}</ul>
      <h3 className="mb-2 mt-4 text-sm font-bold">함께 챙겨볼 점</h3>
      <ul className="space-y-2 text-sm">{basic.blindSpots.map(item => <li key={item}>· {item}</li>)}</ul>
      <p className="mt-3 text-sm leading-relaxed">{basic.advice}</p>
      <p className="mt-3 text-xs text-muted">물상과 십성 관계를 바탕으로 작성한 현대적 비유이며, 고전 원문의 성격 판정을 그대로 옮긴 문장은 아니에요.</p>
    </section>

    {context ? <>
      <section className={ui.sticker}>
        <h2 className="mb-2 font-bold">원국으로 더해지는 나의 성향</h2>
        <p className="mb-4 text-xs leading-relaxed text-muted">‘원국’은 태어난 해·달·날·시간의 사주 글자를 모아놓은 구성이에요. 같은 기본 캐릭터라도 나머지 글자의 조합이 다르면 이 이야기가 달라져요. 아래 내용은 글자 사이의 관계를 생활 속 모습으로 바꿔 쓴 비유예요.</p>
        <div className="space-y-4">{context.facets.map(item => <div key={item.observed} className="rounded-xl bg-cream-dark/30 p-3">
          <h3 className="text-sm font-bold">{item.title}</h3>
          <p className="mt-2 text-sm leading-relaxed">{item.trait}으로 표현했어요.</p>
          <p className="mt-2 text-sm leading-relaxed">캐릭터의 장점: {item.strength}</p>
          <p className="mt-2 text-xs text-muted">참고한 관계: {item.observed}</p>
        </div>)}</div>
        {!reading.knownTime ? <p className="mt-3 text-xs text-muted">시간을 몰라 시간의 십성으로 만드는 이야기는 제외했어요.</p> : null}
      </section>
      <section className={ui.sticker}>
        <h2 className="mb-3 font-bold">나를 편하게 만드는 보완점</h2>
        <div className="space-y-4">{context.complements.map(item => <div key={item.title}>
          <h3 className="text-sm font-bold">{item.title}</h3>
          <p className="mt-2 text-sm leading-relaxed">{item.caution}. {item.advice}</p>
          <p className="mt-2 text-xs text-muted">이야기 재료: {item.observed}</p>
        </div>)}</div>
        <p className="mt-3 text-xs leading-relaxed text-muted">보완점은 생활 속 제안이에요. 부족한 오행을 채우라는 뜻이나 용신 판정은 아니에요.</p>
      </section>
      <section className={ui.sticker}>
        <h2 className="mb-2 font-bold">관계에서 떠올려볼 내 모습</h2>
        <p className="text-sm leading-relaxed">{context.relationshipStory.trait}</p>
        <p className="mt-3 text-sm leading-relaxed">{context.relationshipStory.advice}</p>
        {context.relations.length ? <ul className="mt-3 space-y-1 text-xs text-muted">{context.relations.map(item => <li key={item.leftPosition + item.rightPosition}>
          {item.leftPosition} {item.leftBranch} · {item.rightPosition} {item.rightBranch}: {item.kind === 'harmony' ? '육합' : '충'}
        </li>)}</ul> : <p className="mt-3 text-xs text-muted">확인한 원국 안에서 지지 육합·충 짝은 없어요. 다른 합·형·해 등 모든 관계를 검사한 것은 아니에요.</p>}
        <p className="mt-3 text-xs leading-relaxed text-muted">합충은 글자 사이의 관계예요. 그 유무로 성격·실제 인간관계의 좋고 나쁨을 정하지 않아요.</p>
      </section>
    </> : null}

    {character.description.trim() !== basic.description ? <section className={ui.sticker}>
      <h2 className="mb-2 font-bold">덧붙인 캐릭터 이야기</h2>
      <p className="whitespace-pre-line text-sm leading-relaxed">{character.description}</p>
      <p className="mt-2 text-xs text-muted">운영자가 덧붙인 창작 이야기이며 위 고전 원문에서 계산한 사실과 구분해요.</p>
    </section> : null}

    {context ? <section className={ui.sticker}>
      <h2 className="mb-3 font-bold">같은 일주에도 더해지는 나만의 맥락</h2>
      <p className="text-sm font-bold">태어난 계절: {context.month.name} · 월지 {context.month.branch}</p>
      <p className="mt-2 text-sm leading-relaxed">{context.month.context}에 해당해요. 월지 본기를 일간과 비교하면 {context.month.principalRole} 관계예요.</p>
      <p className="mt-2 text-sm leading-relaxed">{context.month.adaptation}</p>
      <h3 className="mb-2 mt-4 text-sm font-bold">천간에 드러난 십성</h3>
      <ul className="space-y-2 text-sm">{context.visible.map(item => <li key={item.position}>{item.position} {item.stem} → {item.role}</li>)}</ul>
      <h3 className="mb-2 mt-4 text-sm font-bold">지지 안의 지장간</h3>
      <ul className="space-y-2 text-xs leading-relaxed">{context.branches.map(item => <li key={item.position}>
        {item.position} {item.branch}: {item.stems.map(value => value.stem + '(' + value.role + (value.principal ? '·본기' : '') + ')').join(' · ')}
      </li>)}</ul>
      <p className="mt-3 text-xs leading-relaxed text-muted">일간과 같은 오행의 지장간이 확인되는 자리: {context.rootPositions.join('·') || '없음'}. 이 유무만으로 신강·신약이나 용신을 판정하지 않아요.</p>
      {full && !full.knownTime && full.warnings.some(warning => warning.includes('절기')) ? <p className="mt-2 text-xs font-bold text-accent">시간 미상의 절기 경계일이므로 월령과 관련 십성은 잠정값이에요.</p> : null}
    </section> : null}

    <details className={ui.sticker}>
      <summary className="cursor-pointer text-sm font-bold">어떤 근거로 풀이했나요?</summary>
      <p className="mt-3 text-sm leading-relaxed">일간 {basic.dayStem}({basic.polarity}의 {basic.element}) · 일지 {basic.dayPillar[1]}의 본기 {basic.hidden[0].stem} → {basic.principalRole}</p>
      <p className="mt-2 text-xs text-muted">적천수의 참고 구절: 「{basic.classicalPhrase}」. 물상에서 캐릭터 성향으로 옮긴 부분은 서비스의 각색이에요.</p>
      {context ? <ul className="mt-3 space-y-2 text-xs">{context.evidence.map(item => <li key={item.rule}>{item.observed}</li>)}</ul> : null}
      <ul className="mt-4 space-y-3">{CLASSICAL_SOURCES.filter(source => (context?.sources ?? basic.sources).includes(source.id) || source.id.startsWith('sanming-harmony') || source.id.startsWith('sanming-clash')).map(source => <li key={source.id}>
        <a href={source.url} target="_blank" rel="noreferrer" className="text-sm font-bold underline">{source.title}</a>
        <p className="mt-1 text-xs leading-relaxed text-muted">{source.principle}</p>
      </li>)}</ul>
      <p className="mt-4 text-xs leading-relaxed text-muted">공개 전사본의 해당 장을 참고했어요. 모든 고전·현대 서적을 완독하거나 전문가 감수를 받았다는 뜻은 아니에요. 격국·용신·병약의 자동 판정은 포함하지 않아요.</p>
    </details>
      </div>
    </details>

    <SajuFriends selfIndex={reading.characterIndex} harmony={good} tension={tension} />

    <SajuMbti type={character.saju.mbti} basic={basic} />

    {lifeStory ? <section className={ui.sticker + ' clarity-mask'} data-clarity-mask="true">
      <details><summary className="saju-fold-summary cursor-pointer"><span className="font-bold">지금 내 일상에 맞춰 읽으면</span><span className="saju-fold-chevron" aria-hidden>⌄</span></summary>
      <div className="mt-3">
      <p className="mt-2 text-xs text-muted">직접 선택한 상황: {lifeStory.labels.join(' · ') || '쌍둥이'}</p>
      <div className="mt-4 space-y-4">{lifeStory.paragraphs.map(item => <div key={item.title}>
        <h3 className="text-sm font-bold">{item.title}</h3><p className="mt-2 text-sm leading-relaxed">{item.text}</p>
      </div>)}</div>
      <div className="mt-4 rounded-xl bg-accent-soft p-3"><h3 className="text-sm font-bold">나에게 던져볼 질문</h3>
        <p className="mt-2 text-sm leading-relaxed">{lifeStory.reflection}</p></div>
      {lifeStory.twinsNote ? <p className="mt-3 text-sm leading-relaxed">{lifeStory.twinsNote}</p> : null}
      <p className="mt-3 text-xs leading-relaxed text-muted">{lifeStory.basis} 합격·이직·수입·결혼 시기를 예측하는 내용은 아니에요.</p>
      </div></details>
    </section> : null}

    <section className={ui.sticker}>
      <button type="button" className={ui.btnSecondary} onClick={() => setCompareOpen(value => !value)} aria-expanded={compareOpen}>
        친구의 사주 캐릭터와 비교하기
      </button>
      {compareOpen ? <div className="mt-5">
        <SajuBirthForm label="친구 캐릭터와 상성 보기" onSubmit={input => { setFriend(calculateSaju(input)) }} />
        {friendCharacter && affinity ? <div className="mt-5 rounded-xl bg-cream-dark/50 p-4">
          <SajuFriendCard selfIndex={reading.characterIndex} character={friendCharacter} expanded />
          <p className="mt-2 text-xs text-muted">두 사람의 일주 관계를 활용한 캐릭터 비교이며 종합 사주 궁합 판정은 아니에요.</p>
          {comparison ? <div className="mt-4 border-t border-ink/10 pt-4">
            <h3 className="text-sm font-bold">두 원국을 함께 보면</h3>
            <p className="mt-2 text-sm leading-relaxed">{comparison.story}</p>
            <p className="mt-2 text-sm leading-relaxed">{comparison.advice}</p>
            {comparison.observations.length ? <details className="mt-3 text-xs">
              <summary className="cursor-pointer font-bold">두 원국 사이의 지지 육합·충 보기</summary>
              <ul className="mt-2 space-y-1">{comparison.observations.map(item => <li key={item.leftPosition + item.rightPosition}>
                내 {item.leftPosition} {item.leftBranch} · 친구 {item.rightPosition} {item.rightBranch}: {item.kind === 'harmony' ? '육합' : '충'}
              </li>)}</ul>
            </details> : <p className="mt-2 text-xs text-muted">비교한 지지에서 육합·충 짝은 확인되지 않았어요.</p>}
            {comparison.partial ? <p className="mt-2 text-xs text-muted">시간 미상 또는 절입 경계가 있어 확인 가능한 글자만 잠정 비교했어요.</p> : null}
            <p className="mt-2 text-xs leading-relaxed text-muted">합충 개수로 점수를 매기지 않아요. 격국·용신·합화 조건을 종합한 궁합은 아니에요.</p>
          </div> : <p className="mt-2 text-xs text-muted">내 생년월일을 다시 입력하면 두 원국의 관계도 함께 볼 수 있어요.</p>}
        </div> : null}
      </div> : null}
    </section>
    {!preview ? <SajuRecommendations key={'recommendations-' + character.id + (lifeContext?.focus ?? '')} excludeId={test.id} characterIndex={reading.characterIndex} focus={lifeContext?.focus} /> : null}
    <p className="text-center text-xs leading-relaxed text-muted">전통 명리 요소를 활용한 재미용 캐릭터 콘텐츠예요.<br />계산과 창작 해석을 구분하며 미래의 사건을 예측하지 않아요.</p>
    <button type="button" onClick={reset} className={ui.btnSecondary}>다른 생년월일로 다시 보기</button>
  </div>
}
