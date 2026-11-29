import { resolveCharacterImage } from '../lib/characters'
import { cn } from '../lib/cn'
import type { PatternScoreMap, Question as QuestionType, ScoreMap } from '../types/test'

function QuestionImage({ src, className }: { src?: string; className?: string }) {
  const image = src?.trim()
  if (!image) return null
  return (
    <img
      src={resolveCharacterImage(image)}
      alt=""
      className={cn('mb-4 max-h-72 w-full rounded-2xl border border-ink/10 bg-white object-contain', className)}
    />
  )
}

export type AnswerSelection = {
  scores?: ScoreMap
  score?: number
  patternScores?: PatternScoreMap
}

interface QuestionProps {
  question: QuestionType
  selectedAnswerId?: string
  onSelect: (answerId: string, data: AnswerSelection) => void
  theme?: 'default' | 'halloween' | 'meme'
  questionNumber?: number
}

export default function Question({
  question,
  selectedAnswerId,
  onSelect,
  theme = 'default',
  questionNumber,
}: QuestionProps) {
  const isHalloween = theme === 'halloween'
  const isMeme = theme === 'meme'

  const select = (answer: QuestionType['answers'][number]) => {
    onSelect(
      answer.id,
      answer.patternScores
        ? { patternScores: answer.patternScores }
        : answer.score !== undefined
          ? { score: answer.score }
          : { scores: answer.scores ?? {} },
    )
  }

  if (isMeme) {
    return (
      <div>
        <div className="relative mb-4 border-2 border-ink bg-[#f7f3ea] px-4 pb-5 pt-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="bg-ink px-2 py-1 text-[11px] font-bold tracking-wide text-white">
              올해 유행어
            </span>
            {questionNumber ? (
              <span className="text-xs font-bold text-[#5c564e]">Q{questionNumber}.</span>
            ) : null}
          </div>

          <QuestionImage src={question.image} className="mb-3 max-h-56" />

          {question.highlight ? (
            <h2 className="text-center text-[26px] font-black leading-tight text-ink">
              {question.highlight}
            </h2>
          ) : null}

          <p
            className={`text-center text-[15px] font-bold leading-snug text-[#3f3a34] ${
              question.highlight ? 'mt-3' : 'text-[18px] text-ink'
            }`}
          >
            {question.question}
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-2.5">
          {question.answers.map((answer) => {
            const selected = selectedAnswerId === answer.id
            const isKnow = answer.id === 'y'
            return (
              <li key={answer.id}>
                <button
                  type="button"
                  className={cn(
                    'flex h-[5.5rem] w-full flex-col items-center justify-center rounded-sm border-2 border-ink text-[17px] font-black transition-colors',
                    selected
                      ? isKnow
                        ? 'bg-[#1d4ed8] text-white'
                        : 'bg-[#e11d48] text-white'
                      : 'bg-white text-ink',
                  )}
                  onClick={() => select(answer)}
                >
                  <span className="text-[28px] leading-none">{isKnow ? '○' : '×'}</span>
                  <span className="mt-1 text-sm">{isKnow ? '알지' : '모름'}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  if (isHalloween) {
    return (
      <div>
        <QuestionImage src={question.image} />
        <h2 className="mb-4 text-[18px] font-bold leading-snug text-white">{question.question}</h2>
        <ul className="flex flex-col gap-2">
          {question.answers.map((answer) => (
            <li key={answer.id}>
              <button
                type="button"
                className={cn(
                  'w-full rounded-md border px-4 py-3.5 text-left text-[15px] font-bold leading-snug transition-colors',
                  selectedAnswerId === answer.id
                    ? 'border-[#f47721] bg-[#f47721] text-white'
                    : 'border-[#70439a] bg-[#211044] text-[#eadff7] hover:border-[#ff942f]',
                )}
                onClick={() => select(answer)}
              >
                {answer.text}
              </button>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div>
      <QuestionImage src={question.image} />
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-[13px] font-semibold text-accent">
          Q
        </span>
        <h2 className="pt-1 text-[17px] font-bold leading-snug tracking-tight text-ink">{question.question}</h2>
      </div>
      <ul className="mt-6 flex flex-col gap-3">
        {question.answers.map((answer, index) => {
          const selected = selectedAnswerId === answer.id
          const letter = /^[a-z]$/i.test(answer.id)
            ? answer.id.toUpperCase()
            : String.fromCharCode(65 + (index % 26))
          return (
            <li key={answer.id}>
              <button
                type="button"
                className={cn(
                  'flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-4 text-left shadow-[0_1px_2px_rgba(31,21,53,0.06)] transition-shadow',
                  selected ? 'ring-2 ring-accent' : 'hover:shadow-[0_2px_8px_rgba(31,21,53,0.08)]',
                )}
                onClick={() => select(answer)}
              >
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[13px] font-semibold',
                    LETTER_STYLES[index % LETTER_STYLES.length],
                  )}
                >
                  {letter}
                </span>
                <span className="text-[15px] font-medium leading-normal text-[#3c3848]">{answer.text}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const LETTER_STYLES = [
  'bg-[#efeaff] text-[#6d5ef0]',
  'bg-[#ffe8ef] text-[#e0527c]',
  'bg-[#eaf8e6] text-[#3da35d]',
  'bg-[#f1f2f4] text-[#8b9098]',
]
