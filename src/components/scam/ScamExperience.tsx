import { useEffect, useReducer, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { resolveCharacterImage } from '../../lib/characters'
import { initialQuizState, quizReducer, shuffledQuestions, type QuizMode } from '../../lib/scamQuiz'
import { encodeSessionToSearchParams, saveTestSession, type TestSession } from '../../lib/testSession'
import type { TestDefinition } from '../../types/test'
import { ui } from '../../lib/ui'
import './scam.css'

export default function ScamExperience({ test }: { test: TestDefinition }) {
  const navigate = useNavigate()
  const [state, dispatch] = useReducer(quizReducer, test.questions, (questions) => initialQuizState(shuffledQuestions(questions)))
  const [mode, setMode] = useState<QuizMode>('timed')
  const question = state.questions[state.index]
  const heading = useRef<HTMLHeadingElement>(null)
  const readyAt = useRef(0)
  const completed = useRef(false)

  useEffect(() => {
    if (state.phase !== 'play') return
    readyAt.current = performance.now() + 200
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [state.index, state.phase])

  useEffect(() => {
    if (state.phase !== 'play' || state.mode !== 'timed' || state.paused) return
    let last = performance.now()
    const interval = window.setInterval(() => {
      if (document.hidden) { dispatch({ type: 'pause', paused: true }); return }
      const now = performance.now()
      dispatch({ type: 'tick', elapsed: now - last })
      last = now
    }, 50)
    const onVisibility = () => { if (document.hidden) dispatch({ type: 'pause', paused: true }) }
    document.addEventListener('visibilitychange', onVisibility)
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', onVisibility) }
  }, [state.index, state.phase, state.mode, state.paused])

  useEffect(() => {
    if (state.phase !== 'complete' || completed.current) return
    completed.current = true
    const session: TestSession = { answers: state.answers, questionIds: state.questions.map((q) => q.id), quizMode: state.mode }
    saveTestSession(test.id, session)
    navigate(`/tests/${test.id}/result?${encodeSessionToSearchParams(session, test)}`, { state: session, replace: true })
  }, [state.phase, state.answers, state.questions, state.mode, navigate, test])

  if (state.phase === 'intro') return <section className="scam-radar space-y-5">
    <img src={resolveCharacterImage(test.thumbnailCharacter ?? 'adapted')} alt={test.title} className="mx-auto w-full max-w-[360px] rounded-2xl" />
    <h1 className="text-center text-2xl font-extrabold">내 촉, 몇 점일까?</h1>
    <p className="text-center text-sm leading-relaxed">사기 의심 · 정상 요청 · 확인 필요<br />10가지 상황에서 지금 요구한 행동을 판단해 보세요.</p>
    <fieldset className="grid grid-cols-2 gap-3">
      <legend className="mb-2 text-sm font-bold">어떻게 도전할까요?</legend>
      {(['timed', 'reading'] as const).map((value) => <label key={value} className={`rounded-xl border-2 p-3 text-center text-sm ${mode === value ? 'border-accent bg-accent-soft' : 'border-ink/10 bg-white'}`}>
        <input type="radio" name="quizMode" checked={mode === value} onChange={() => setMode(value)} className="mr-2" />
        {value === 'timed' ? '10초 챌린지' : '천천히 읽기'}<small className="mt-1 block">{value === 'timed' ? '한 문항당 10초' : '시간 제한 없음'}</small>
      </label>)}
    </fieldset>
    <button type="button" className={`${ui.btnPrimary} w-full`} onClick={() => dispatch({ type: 'start', mode })}>내 촉 확인하기</button>
    <p className="text-xs leading-relaxed text-muted">정답·해설은 마지막에 공개돼요. 시간 초과는 미응답(0점)이며, 잠시 멈추거나 다른 탭으로 이동하면 대화를 가리고 타이머를 멈춰요. 창작 상황 퀴즈이며 실제 거래의 안전을 보장하지 않아요.</p>
  </section>

  if (!question || !question.quiz) return <p>결과를 준비하고 있어요…</p>
  const quiz = question.quiz
  return <section className="scam-radar space-y-4">
    <div className="flex items-center justify-between gap-2 text-sm">
      <span>{state.index + 1} / {state.questions.length}</span>
      <span className={state.remaining < 3000 && state.mode === 'timed' ? 'font-bold text-accent' : 'text-muted'}>{state.mode === 'timed' ? `${(state.remaining / 1000).toFixed(1)}초` : '시간 제한 없음'}</span>
      {state.mode === 'timed' && <button type="button" className="rounded-lg border border-ink/20 px-3 py-1" onClick={() => dispatch({ type: 'pause', paused: !state.paused })}>{state.paused ? '계속 풀기' : '잠깐 멈춤'}</button>}
    </div>
    <progress className="h-2 w-full accent-[#8b6bb1]" max={state.questions.length} value={state.index} aria-label="완료한 문항" />
    <h1 ref={heading} tabIndex={-1} className="text-2xl font-extrabold outline-none">{question.highlight}</h1>
    {state.paused ? <div className="rounded-2xl bg-white p-10 text-center text-sm">이어서 풀면 남은 시간부터 시작해요.</div> : <>
      <p className="text-sm leading-relaxed text-muted">{quiz.context}</p>
      <div className="scam-chat">{quiz.messages.map((message, index) => <div key={index} className={message.who === '나' ? 'scam-message mine' : 'scam-message'}><small>{message.who}</small><p>{message.text}</p></div>)}</div>
    </>}
    <div className="grid gap-3">{question.answers.filter((a) => a.id !== 't').map((answer) => <button type="button" key={answer.id} disabled={state.paused} className="rounded-2xl border border-ink/10 bg-white p-4 text-left text-sm font-bold shadow-sm disabled:opacity-40" onClick={() => {
      if (performance.now() < readyAt.current) return
      readyAt.current = performance.now() + 250
      dispatch({ type: 'select', answerId: answer.id })
    }}>{answer.text}</button>)}</div>
  </section>
}
