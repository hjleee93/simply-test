import type { TestAnswers, TestDefinition } from '../../types/test'
import type { QuizMode } from '../../lib/scamQuiz'
import './scam.css'

export default function ScamAnswerReview({ test, answers, questionIds, mode }: { test: TestDefinition; answers: TestAnswers; questionIds?: number[]; mode?: QuizMode }) {
  const questions = questionIds?.map((id) => test.questions.find((q) => q.id === id)).filter((q) => q !== undefined) ?? test.questions
  const correct = questions.filter((q) => q.quiz?.correctAnswerId === answers[q.id]?.answerId).length
  return <section className="scam-radar mt-8 space-y-3">
    <h2 className="text-xl font-extrabold">어디서 갈렸을까?</h2>
    <p className="text-sm text-muted">{correct}/{questions.length} 정답{mode ? ` · ${mode === 'timed' ? '10초 챌린지' : '천천히 읽기'}` : ''}. 문항을 누르면 대화와 해설을 다시 볼 수 있어요.</p>
    {questions.map((question, index) => {
      const quiz = question.quiz
      if (!quiz) return null
      const selected = question.answers.find((a) => a.id === answers[question.id]?.answerId)
      const correctAnswer = question.answers.find((a) => a.id === quiz.correctAnswerId)
      const passed = selected?.id === quiz.correctAnswerId
      return <details key={question.id} className="rounded-2xl border border-ink/10 bg-white p-4">
        <summary className="cursor-pointer text-sm font-bold">{selected?.id === 't' ? '⏱ 미응답' : passed ? '✓ 정답' : '✗ 오답'} · {index + 1}. {question.highlight}</summary>
        <div className="mt-4 space-y-4 text-sm leading-relaxed">
          <p>{quiz.context}</p>
          <div className="scam-chat">{quiz.messages.map((m, i) => <div key={i} className={m.who === '나' ? 'scam-message mine' : 'scam-message'}><small>{m.who}</small><p>{m.text}</p></div>)}</div>
          <p className="rounded-lg bg-accent-soft p-3">내 선택: {selected?.text ?? '기록 없음'}<br />정답: <strong>{correctAnswer?.text}</strong></p>
          <p><strong>헷갈리는 지점</strong><br />{quiz.trap}</p>
          <p><strong>🔎 {quiz.clue}</strong><br />{quiz.explanation}</p>
          <p><strong>실전에서는</strong><br />{quiz.action}</p>
          {quiz.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="block text-xs text-accent underline">{source.name} ↗</a>)}
        </div>
      </details>
    })}
    <p className="text-xs leading-relaxed text-muted">점수는 이 문항의 정답 수예요. 실제 사기 판별 능력·피해 확률을 진단하지 않아요. ‘사기 의심’은 위험 신호, ‘정상 요청’은 제시된 조건에서의 절차, ‘확인 필요’는 추가 확인이 필요한 장면을 뜻해요.</p>
  </section>
}
