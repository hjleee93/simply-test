import { basicInterpretation } from './interpretation.mjs'
import { DUAL_AXES, DUAL_PROFILES, DUAL_QUESTIONS, type DualScores } from './dual-content'
export { DUAL_AXES, DUAL_PROFILES, DUAL_QUESTIONS } from './dual-content'

// 기존 천간 캐릭터 물상을 비교 화면에 옮긴 편집상 설정이다. 전통 명리의 성격 점수표가 아니다.
const MAIN_STYLES: DualScores[] = [
  [-1, -1, 1], [-1, 1, 1], [1, 1, 1], [-1, 1, -1], [-1, -1, -1],
  [-1, 1, -1], [1, -1, 1], [-1, -1, -1], [1, -1, 1], [-1, 1, -1],
]
const LIMITS = [0, 1, 2].map(axis => DUAL_QUESTIONS.reduce((sum, question) => sum + Math.max(...question.answers.map(answer => Math.abs(answer.scores[axis]))), 0))

export function scoreDual(answers: string[]): DualScores {
  if (answers.length !== DUAL_QUESTIONS.length) throw Error('여덟 장면에 모두 답해주세요.')
  return DUAL_QUESTIONS.reduce<DualScores>((scores, question, i) => {
    const answer = question.answers.find(item => item.id === answers[i])
    if (!answer) throw Error('선택한 답변을 확인해주세요.')
    return scores.map((value, axis) => value + answer.scores[axis]) as DualScores
  }, [0, 0, 0])
}

function validScores(scores: number[]): scores is DualScores {
  return scores.length === 3 && scores.every((score, axis) => Number.isInteger(score) && Math.abs(score) <= LIMITS[axis])
}

export function dualResult(mainIndex: number, scores: DualScores) {
  const basic = basicInterpretation(mainIndex)
  if (!validScores(scores)) throw Error('응답 요약을 확인해주세요.')
  const profileIndex = scores.reduce((mask, score, axis) => mask | (score > 0 ? 1 << axis : 0), 0)
  const comparisons = DUAL_AXES.map((axis, i) => {
    const neutral = Math.abs(scores[i]) <= 2
    const same = !neutral && Math.sign(scores[i]) === MAIN_STYLES[mainIndex % 10][i]
    return { ...axis, neutral, same, main: MAIN_STYLES[mainIndex % 10][i] > 0 ? axis.high : axis.low,
      alt: neutral ? '상황에 따라 두 방식 모두' : scores[i] > 0 ? axis.high : axis.low,
      explanation: neutral ? '이번 응답에서는 두 방향이 비슷했어요. 한쪽으로 단정하기보다 상황에 따라 달라지는 모습으로 읽어주세요.' : same ? axis.same : axis.shift }
  })
  const changed = comparisons.filter(axis => !axis.neutral && !axis.same)
  const same = comparisons.filter(axis => axis.same)
  const balanced = comparisons.filter(axis => axis.neutral)
  return { basic, profile: DUAL_PROFILES[profileIndex], profileIndex, comparisons,
    headline: balanced.length >= 2 ? '한 가지 모습으로만 설명되지 않아요' : changed.length === 0 ? '본캐의 리듬을 나답게 쓰고 있어요' : changed.length === 3 ? '현실에서는 또 다른 장면을 열고 있어요' : '익숙한 본캐에 새로운 면이 더해졌어요',
    summary: `닮은 방향 ${same.length}가지 · 다르게 고른 방향 ${changed.length}가지${balanced.length ? ` · 두 방식이 비슷한 영역 ${balanced.length}가지` : ''}`,
    mission: (changed[0] ?? comparisons[0]).mission,
  }
}

export function encodeDual(mainIndex: number, scores: DualScores) {
  dualResult(mainIndex, scores)
  return new URLSearchParams({ v: '1', c: String(mainIndex), b: scores.join('.') }).toString()
}

export function decodeDual(search: string): { mainIndex: number; scores: DualScores } | null {
  const params = new URLSearchParams(search)
  const c = params.get('c')
  const b = params.get('b')
  if (params.get('v') !== '1' || !c || !/^(0|[1-5]?\d)$/.test(c) || !b || !/^-?\d+(\.-?\d+){2}$/.test(b)) return null
  const scores = b.split('.').map(Number)
  if (!validScores(scores)) return null
  return { mainIndex: Number(c), scores }
}
