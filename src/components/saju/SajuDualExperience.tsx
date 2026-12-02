import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { TestDefinition } from '../../types/test'
import type { BirthInput } from '../../lib/saju/engine.mjs'
import { calculateSaju } from '../../lib/saju/engine.mjs'
import { saveBirthToDevice } from '../../lib/saju/saved-birth.mjs'
import { decodeDual, dualResult, encodeDual, scoreDual } from '../../lib/saju/dual'
import { DUAL_DESCRIPTION, DUAL_QUESTIONS, DUAL_TITLE, type DualScores } from '../../lib/saju/dual-content'
import { trackTestComplete } from '../../lib/analytics'
import { ui } from '../../lib/ui'
import SajuBirthForm from './SajuBirthForm'
import SajuDeviceProfile from './SajuDeviceProfile'
import SajuAvatar from './SajuAvatar'
import ResultShareActions from '../ResultShareActions'
import ProgressBar from '../ProgressBar'
import SajuRecommendations from './SajuRecommendations'

export default function SajuDualExperience({ test }: { test: TestDefinition }) {
  const [params, setParams] = useSearchParams()
  const initial = decodeDual(params.toString())
  const [phase, setPhase] = useState<'birth' | 'questions' | 'result'>(initial ? 'result' : 'birth')
  const [mainIndex, setMainIndex] = useState(initial?.mainIndex ?? 0)
  const [scores, setScores] = useState<DualScores>(initial?.scores ?? [0, 0, 0])
  const [birth, setBirth] = useState<BirthInput | null>(null)
  const [answers, setAnswers] = useState<(string | null)[]>(() => DUAL_QUESTIONS.map(() => null))
  const [current, setCurrent] = useState(0)
  const shareRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')

  function start(input: BirthInput, _context?: unknown, saveToDevice = false) {
    const reading = calculateSaju(input)
    if (!test.results.some(result => result.saju?.index === reading.characterIndex)) throw Error('본캐 그림을 불러오지 못했어요. 잠시 후 다시 시도해주세요.')
    if (saveToDevice) {
      let saved = false
      try { saved = saveBirthToDevice(window.localStorage, input) } catch { /* 저장 불가 안내를 입력창에 표시한다. */ }
      if (!saved) throw Error('기기에 저장할 수 없어요. 저장 선택을 해제하면 테스트를 계속할 수 있어요.')
    }
    setBirth({ ...input }); setMainIndex(reading.characterIndex); setAnswers(DUAL_QUESTIONS.map(() => null)); setCurrent(0); setError(''); setPhase('questions')
    setParams({}, { replace: true })
  }

  function select(answer: string) {
    const next = answers.map((value, i) => i === current ? answer : value)
    setAnswers(next)
    if (current < DUAL_QUESTIONS.length - 1) { setCurrent(current + 1); return }
    if (next.some(value => value === null)) { setError('빠진 장면에 답해주세요.'); return }
    const nextScores = scoreDual(next as string[])
    setScores(nextScores); setPhase('result'); setError('')
    setParams(encodeDual(mainIndex, nextScores), { replace: true })
    trackTestComplete(test.id, 'alt-' + dualResult(mainIndex, nextScores).profile.id)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function reset() {
    setPhase('birth'); setBirth(null); setScores([0, 0, 0]); setAnswers(DUAL_QUESTIONS.map(() => null)); setCurrent(0); setError('')
    setParams({}, { replace: true })
  }

  if (phase === 'birth') return <div data-clarity-mask="true" className="clarity-mask mx-auto max-w-[480px] space-y-6">
    <header className="text-center"><p className="text-xs font-bold tracking-wide text-accent">캐릭터 속 나 × 지금의 나</p>
      <h1 className="mt-2 text-2xl font-bold">{DUAL_TITLE}</h1><p className="mt-3 text-sm leading-relaxed text-muted">{DUAL_DESCRIPTION}</p>
      <p className="mt-3 text-xs font-bold">출생정보 입력 → 일상 질문 8개 → 두 캐릭터 비교</p>
    </header>
    {params.has('c') && !initial ? <p role="alert" className="text-sm text-accent">공유 주소를 확인할 수 없어요. 내 정보로 새로 시작해주세요.</p> : null}
    <SajuBirthForm onSubmit={start} label="현실의 나를 만나러 가기" allowDeviceSave />
  </div>

  if (phase === 'questions') {
    const question = DUAL_QUESTIONS[current]
    return <div data-clarity-mask="true" className="clarity-mask mx-auto max-w-[480px] space-y-5">
      <header><p className="text-xs font-bold text-muted">{DUAL_TITLE}</p><h1 className="mt-2 text-xl font-bold">지금의 나에게 가까운 쪽은?</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">좋아 보이는 답보다 평소의 선택을 골라주세요. 본캐는 마지막에 함께 공개해요.</p></header>
      <ProgressBar current={current + 1} total={DUAL_QUESTIONS.length} />
      <fieldset key={question.id}><legend className="mb-5 text-xl font-bold leading-relaxed">{question.question}</legend>
        <div className="space-y-3">{question.answers.map((answer, i) => <button type="button" key={answer.id} aria-pressed={answers[current] === answer.id}
          onClick={() => select(answer.id)} className={'flex w-full items-start gap-3 rounded-2xl border p-4 text-left text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-accent ' + (answers[current] === answer.id ? 'border-accent bg-accent-soft' : 'border-ink/15 bg-white')}>
          <span aria-hidden className="font-bold text-accent">{String.fromCharCode(65 + i)}</span><span>{answer.text}</span></button>)}</div>
      </fieldset>
      {error ? <p role="alert" className="text-sm text-accent">{error}</p> : null}
      <button type="button" className={ui.btnSecondary} onClick={() => current > 0 ? setCurrent(current - 1) : reset()}>{current > 0 ? '이전 질문' : '출생정보 다시 입력'}</button>
      <p className="text-xs text-muted">개별 답변은 이 화면에서만 사용해요. 출생정보는 직접 저장을 선택한 경우에만 기기에 보관해요.</p>
    </div>
  }

  const result = dualResult(mainIndex, scores)
  const main = test.results.find(character => character.saju?.index === mainIndex)
  const alt = test.results.find(character => character.saju?.index === result.profile.index)
  if (!main || !alt) return <div className="mx-auto max-w-[480px] space-y-4"><p role="alert">캐릭터를 불러오지 못했어요.</p><button type="button" className={ui.btnPrimary} onClick={reset}>다시 시작하기</button></div>

  return <div data-clarity-mask="true" className="clarity-mask mx-auto max-w-[480px] space-y-5">
    <div ref={shareRef} role="region" aria-label="본캐와 부캐 비교 카드" className="rounded-3xl border border-ink/10 bg-[#fff7ef] p-4 text-center">
      <p className="text-xs font-bold text-muted">{DUAL_TITLE}</p>
      <h1 className="mt-3 break-keep text-xl font-bold leading-snug">{result.headline}</h1>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="min-w-0 rounded-2xl bg-[#e3efdf] p-3"><p className="mb-3 text-xs font-bold">사주 본캐</p><SajuAvatar character={main} />
          <p className="mt-3 break-keep text-sm font-bold">{main.title}</p><p className="mt-1 text-xs text-muted">{result.basic.dayName}</p></div>
        <div className="min-w-0 rounded-2xl bg-[#ffe1d7] p-3"><p className="mb-3 text-xs font-bold">현실 부캐</p><SajuAvatar character={{ ...alt, title: result.profile.title }} />
          <p className="mt-3 break-keep text-sm font-bold">{result.profile.title}</p><p className="mt-1 break-keep text-xs text-muted">8가지 일상 선택으로 만난 모습</p></div>
      </div>
      <p className="mt-4 break-keep text-sm font-bold leading-relaxed">{result.profile.line}</p><p className="mt-3 text-xs font-bold text-muted">심플리테스트 · Simply Test</p>
    </div>
    <ResultShareActions shareRef={shareRef} thresholdPercent={0} resultTitle={main.title + ' × ' + result.profile.title} shareText={DUAL_TITLE + ' · ' + main.title + ' × ' + result.profile.title} shareTitle={DUAL_TITLE} testId={test.id} resultId={'alt-' + result.profile.id} />
    <section className={ui.sticker} aria-label="두 모습의 비교 요약"><h2 className="text-base font-bold">닮은 나, 새롭게 보이는 나</h2>
      <p className="mt-2 text-xs leading-relaxed text-muted">{result.summary}</p>
      <p className="mt-3 text-sm leading-relaxed">본캐의 <strong>{result.basic.strengths[0]}</strong>에, 이번 답변에서는 <strong>{result.profile.strength}</strong>이 더해졌어요.</p>
    </section>
    <section aria-label="본캐와 부캐의 세 가지 리듬" className="space-y-3">{result.comparisons.map(axis => <details key={axis.name} className={ui.sticker}>
      <summary className="saju-fold-summary cursor-pointer"><span><span className="block text-sm font-bold">{axis.name}</span><span className="mt-1 block text-xs text-muted">{axis.neutral ? '상황 따라 두 방식 모두' : axis.same ? '두 모습이 닮은 방향' : '현실에서 다르게 고른 방향'}</span></span><span className="saju-fold-chevron" aria-hidden>⌄</span></summary>
      <div className="mt-3 space-y-2 text-sm leading-relaxed"><p><strong>본캐 설정</strong> · {axis.main}</p><p><strong>현실의 선택</strong> · {axis.alt}</p><p className="text-muted">{axis.explanation}</p></div>
    </details>)}</section>
    <section className="rounded-2xl bg-accent-soft/60 p-4"><h2 className="text-sm font-bold">두 모습을 같이 쓰는 작은 미션</h2><p className="mt-2 text-sm leading-relaxed">{result.mission}</p>
      <p className="mt-3 text-xs leading-relaxed text-muted">{result.profile.caution}</p></section>
    <SajuDeviceProfile input={birth} onLoad={input => start(input)} />
    <details className={ui.sticker}><summary className="cursor-pointer text-xs font-bold">본캐와 부캐는 어떻게 정했나요?</summary>
      <p className="mt-3 text-xs leading-relaxed text-muted">본캐는 기존 60일주 캐릭터예요. 비교에 쓴 세 가지 리듬은 일간의 캐릭터 물상을 서비스가 각색한 설정이며, 명리 고전의 성격 점수표는 아니에요.</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">부캐는 8개 질문의 응답을 합쳐 가장 가까운 설정으로 골라요. 응답이 비슷한 영역은 ‘상황 따라 두 방식 모두’로 표시해요. 부캐 그림은 기존 캐릭터 그림을 활용하며 다른 일주를 판정한 것이 아니에요.</p>
      <p className="mt-2 text-xs leading-relaxed text-muted">공유 주소에는 본캐 번호와 세 가지 응답 합계만 담아요. 생년월일·생시·성별과 개별 답변은 포함하지 않아요. 실제 성격·MBTI 검사나 운세 예측은 아니에요.</p>
    </details>
    <div className="grid grid-cols-2 gap-2"><button type="button" className={ui.btnSecondary} onClick={() => { setAnswers(DUAL_QUESTIONS.map(() => null)); setCurrent(0); setPhase('questions'); setParams({}, { replace: true }) }}>부캐만 다시 찾기</button>
      <button type="button" className={ui.btnSecondary} onClick={reset}>처음부터 다시 하기</button></div>
    <SajuRecommendations excludeId={test.id} characterIndex={mainIndex} />
    <Link to="/tests?category=saju" className={ui.btnSecondary}>사주 테스트 더 보기</Link>
  </div>
}
