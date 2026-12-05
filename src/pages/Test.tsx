import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import GenderSelector from '../components/GenderSelector'
import { AlertIcon } from '../components/icons'
import PageLayout from '../components/PageLayout'
import ProgressBar from '../components/ProgressBar'
import Question from '../components/Question'
import type { AnswerSelection } from '../components/Question'
import { pickPlayQuestions } from '../lib/questionSample'
import { useTest } from '../lib/useTests'
import {
  encodeSessionToSearchParams,
  saveTestSession,
  type TestSession,
} from '../lib/testSession'
import { ui } from '../lib/ui'
import type { Gender, Question as QuestionType, TestAnswers } from '../types/test'
import { DUAL_TEST_ID } from '../lib/saju/dual-content'

const ScamExperience = lazy(() => import('../components/scam/ScamExperience'))

const SajuExperience = lazy(() => import('../components/saju/SajuExperience'))
const SajuDualExperience = lazy(() => import('../components/saju/SajuDualExperience'))

/** 고른 답이 잠깐 표시된 뒤 다음 문항으로 넘어간다. 그 사이 탭은 무시해 연타로 다음 문항까지 찍히지 않게 한다. */
const ADVANCE_DELAY_MS = 180

export default function Test() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { test, loading } = useTest(slug)

  const [gender, setGender] = useState<Gender | undefined>()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<TestAnswers>({})
  const [playQuestions, setPlayQuestions] = useState<{
    testId: string
    questions: QuestionType[]
  } | null>(null)

  const advanceTimer = useRef<number | null>(null)
  useEffect(() => () => {
    if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current)
  }, [])

  useEffect(() => {
    if (!test) return
    setPlayQuestions((current) => {
      if (current?.testId === test.id) return current
      return { testId: test.id, questions: pickPlayQuestions(test) }
    })
  }, [test])

  const requiresGender = test?.requiresGender ?? false
  const showGenderStep = requiresGender && !gender
  const questions =
    test && playQuestions?.testId === test.id ? playQuestions.questions : null

  const currentQuestion = questions?.[currentIndex]
  const selectedAnswerId = currentQuestion
    ? answers[currentQuestion.id]?.answerId
    : undefined

  const progressCurrent = useMemo(() => {
    if (!test) return 0
    if (showGenderStep) return 0
    return Math.min(currentIndex + 1, questions?.length ?? 0)
  }, [currentIndex, questions, showGenderStep, test])

  const progressTotal = questions?.length ?? 0

  if (test?.id === 'scam-radar-test' && test.questions.every((q) => q.quiz)) {
    return <PageLayout backTo={`/tests/${test.id}`} backLabel="소개" hideFooter>
      <Suspense fallback={<p className="py-12 text-center">상황 퀴즈 불러오는 중…</p>}>
        <ScamExperience key={test.id} test={test} />
      </Suspense>
    </PageLayout>
  }

  if (test?.resultTemplate === 'saju') {
    return <PageLayout backTo={`/tests/${test.id}`} backLabel="소개">
      <Suspense fallback={<p className="py-12 text-center">사주 캐릭터 불러오는 중…</p>}>
        {test.id === DUAL_TEST_ID ? <SajuDualExperience key={test.id} test={test} /> : <SajuExperience key={test.id} test={test} />}
      </Suspense>
    </PageLayout>
  }

  if (loading || (test && !questions)) {
    return (
      <PageLayout backTo="/tests" backLabel="나가기">
        <p className="py-12 text-center text-sm text-muted">불러오는 중...</p>
      </PageLayout>
    )
  }

  if (!test || (!showGenderStep && !currentQuestion)) {
    return (
      <PageLayout backTo="/tests" backLabel="목록">
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <AlertIcon className="h-10 w-10 text-muted" />
          <p className="text-[15px] text-muted">테스트를 찾을 수 없어요</p>
          <button type="button" className={ui.btnSecondary} onClick={() => navigate('/tests')}>
            목록으로
          </button>
        </div>
      </PageLayout>
    )
  }

  const goToQuestion = (nextIndex: number) => {
    setCurrentIndex(nextIndex)
    // 긴 문항에서 아래 답을 누른 경우에도 다음 문항은 위에서부터 보이게
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
    // 방금 누른 버튼의 포커스가 다음 문항의 같은 자리 버튼에 남지 않게
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  const handleSelect = (answerId: string, data: AnswerSelection) => {
    if (!currentQuestion || advanceTimer.current !== null) return

    const nextAnswers = {
      ...answers,
      [currentQuestion.id]: { answerId, ...data },
    }
    setAnswers(nextAnswers)

    const isLast = currentIndex === (questions?.length ?? 0) - 1
    if (isLast) {
      const session: TestSession = {
        answers: nextAnswers,
        gender,
        questionIds: questions?.map((question) => question.id),
      }
      saveTestSession(test.id, session)

      const query = encodeSessionToSearchParams(session, test)
      const resultPath = query
        ? `/tests/${test.id}/result?${query}`
        : `/tests/${test.id}/result`

      advanceTimer.current = window.setTimeout(() => {
        navigate(resultPath, {
          state: session,
          replace: true,
        })
      }, ADVANCE_DELAY_MS)
      return
    }

    const nextIndex = currentIndex + 1
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null
      goToQuestion(nextIndex)
    }, ADVANCE_DELAY_MS)
  }

  const handlePrev = () => {
    if (advanceTimer.current !== null) return
    if (currentIndex === 0) {
      if (requiresGender) setGender(undefined)
      return
    }
    goToQuestion(currentIndex - 1)
  }

  const handleHeaderBack = () => {
    if (!showGenderStep && currentIndex > 0) {
      handlePrev()
      return
    }
    if (!showGenderStep && requiresGender) {
      setGender(undefined)
      return
    }
    navigate(`/tests/${test.id}`)
  }

  const isHalloween = test.resultTemplate === 'halloween'
  const isMeme = test.resultTemplate === 'meme'
  const pageTheme = isHalloween ? 'halloween' : isMeme ? 'meme' : 'default'

  const playChrome = pageTheme === 'default'

  return (
    <PageLayout
      backTo={playChrome ? undefined : `/tests/${test.id}`}
      onBack={playChrome ? handleHeaderBack : undefined}
      title={playChrome ? test.title : undefined}
      trailing={playChrome && !showGenderStep ? `${progressCurrent} / ${progressTotal}` : undefined}
      belowHeader={
        playChrome ? (
          <ProgressBar current={progressCurrent} total={progressTotal} bare />
        ) : undefined
      }
      backLabel="나가기"
      theme={pageTheme}
      hideFooter
    >
      <div className="flex flex-col gap-5">
        {playChrome ? null : (
          <ProgressBar
            current={progressCurrent}
            total={progressTotal}
            theme={pageTheme}
          />
        )}

        {showGenderStep ? (
          <GenderSelector
            selected={gender}
            onSelect={(value) => {
              setGender(value)
            }}
          />
        ) : (
          <>
            <div key={currentQuestion!.id} className="question-enter">
              <Question
                question={currentQuestion!}
                selectedAnswerId={selectedAnswerId}
                onSelect={handleSelect}
                theme={pageTheme}
                questionNumber={progressCurrent}
              />
            </div>

            {playChrome ? null : (
              <button
                type="button"
                className={`${ui.btnGhost} ${
                  isHalloween
                    ? 'w-full justify-center rounded-md border !border-[#70439a] !bg-[#211044] !text-[#d9c9ef] hover:!border-[#ff942f] hover:!text-white'
                    : 'w-full justify-center !rounded-sm border !border-ink/40 !text-ink hover:!border-ink hover:!bg-white'
                }`}
                onClick={handlePrev}
                disabled={currentIndex === 0 && !requiresGender}
              >
                ← 이전 문제
              </button>
            )}
          </>
        )}
      </div>
    </PageLayout>
  )
}
