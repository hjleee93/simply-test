import type { Question, TestAnswers } from '../types/test'

export const SCAM_TEST_ID = 'scam-radar-test'
export const QUESTION_TIME_MS = 10_000
export type QuizMode = 'timed' | 'reading'
export type QuizState = {
  phase: 'intro' | 'play' | 'complete'
  questions: Question[]
  index: number
  answers: TestAnswers
  mode: QuizMode
  remaining: number
  paused: boolean
}
export type QuizAction =
  | { type: 'start'; mode: QuizMode }
  | { type: 'select'; answerId: string }
  | { type: 'tick'; elapsed: number }
  | { type: 'pause'; paused: boolean }

export function initialQuizState(questions: Question[]): QuizState {
  return { phase: 'intro', questions, index: 0, answers: {}, mode: 'timed', remaining: QUESTION_TIME_MS, paused: false }
}

function selectAnswer(state: QuizState, answerId: string): QuizState {
  const question = state.questions[state.index]
  const answer = question?.answers.find((candidate) => candidate.id === answerId)
  if (!question || !answer) return state
  const index = state.index + 1
  return {
    ...state, index, remaining: QUESTION_TIME_MS, paused: false,
    answers: { ...state.answers, [question.id]: { answerId, score: answer.score ?? 0 } },
    phase: index === state.questions.length ? 'complete' : 'play',
  }
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  if (action.type === 'start') {
    return state.phase === 'intro' ? { ...state, phase: 'play', mode: action.mode } : state
  }
  if (state.phase !== 'play') return state
  if (action.type === 'pause') return { ...state, paused: action.paused }
  if (state.paused) return state
  if (action.type === 'select') return selectAnswer(state, action.answerId)
  if (state.mode !== 'timed') return state
  const remaining = Math.max(0, state.remaining - Math.max(0, action.elapsed))
  return remaining === 0 ? selectAnswer(state, 't') : { ...state, remaining }
}

export function shuffledQuestions(questions: Question[]): Question[] {
  const shuffled = [...questions]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}
