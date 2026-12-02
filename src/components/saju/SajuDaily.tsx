import { useEffect, useState } from 'react'
import type { ReadingCard } from '../../lib/saju/engine.mjs'
import { dailyFortune, koreanDateKey } from '../../lib/saju/daily.mjs'
import type { TestResult } from '../../types/test'
import SajuAvatar from './SajuAvatar'

export default function SajuDaily({ reading, preview, character, completedDay, onComplete }: {
  reading: ReadingCard; preview: boolean; character: TestResult; completedDay: string | null; onComplete: (day: string | null) => void;
}) {
  const [now, setNow] = useState(() => new Date())
  const [copied, setCopied] = useState('')
  const dateKey = koreanDateKey(now)
  useEffect(() => {
    const refresh = () => setNow(new Date())
    const midnight = Date.parse(dateKey + 'T00:00:00+09:00') + 86400000
    const timer = window.setTimeout(refresh, Math.max(0, midnight - Date.now()) + 100)
    const onVisible = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('pageshow', refresh)
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', onVisible); window.removeEventListener('pageshow', refresh) }
  }, [dateKey])
  const fortune = dailyFortune(reading, now)
  const complete = completedDay === dateKey
  const [, month, day] = dateKey.split('-').map(Number)
  async function copyResult() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied('복사했어요. 이 링크를 다시 열면 그날의 운세를 볼 수 있어요.') }
    catch { setCopied('복사하지 못했어요. 주소창의 결과 링크를 보관해주세요.') }
  }
  return <section id="saju-daily" aria-label="오늘의 캐릭터 운세" className="scroll-mt-20 overflow-hidden rounded-2xl border border-[#d9d0e9] bg-[#f6f1fc] p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-lg font-bold">오늘, 내 캐릭터의 운세는?</h2>
      <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold">{month}월 {day}일 · 한국시간</span>
    </div>
    <p className="mt-4 text-xl font-bold leading-snug">{fortune.title}</p>
    <p className="mt-2 text-sm leading-relaxed">{fortune.message}</p>
    <details className="mt-3 rounded-xl bg-white/70 p-3"><summary className="saju-fold-summary cursor-pointer text-xs font-bold"><span>일상·관계 힌트와 오늘의 아이템 보기</span><span className="saju-fold-chevron" aria-hidden>⌄</span></summary>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl bg-white/80 p-3"><h3 className="text-sm font-bold">📝 일과 일상 힌트</h3><p className="mt-2 text-sm leading-relaxed">{fortune.work}</p></div>
      <div className="rounded-xl bg-white/80 p-3"><h3 className="text-sm font-bold">💬 관계 힌트</h3><p className="mt-2 text-sm leading-relaxed">{fortune.relationship}</p></div>
    </div>
    <div className="mt-3 rounded-xl bg-white/80 p-3"><h3 className="text-sm font-bold">🎒 오늘의 행운 아이템</h3><p className="mt-2 text-sm font-bold">{fortune.item} · {fortune.color}</p><p className="mt-1 text-xs text-muted">갖고 있는 비슷한 소품을 오늘의 기분 전환 아이템으로 골라보세요.</p></div>
    </details>
    <div className="mt-3 rounded-xl border border-dashed border-ink/20 p-3"><h3 className="text-sm font-bold">✨ 오늘의 작은 미션</h3><p className="mt-2 text-sm leading-relaxed">{fortune.mission}</p>
      {complete ? <div role="status" className="mt-3 rounded-xl bg-white/90 p-3">
        <div key={dateKey} className="saju-mission-cheer flex items-center gap-3"><div className="shrink-0"><SajuAvatar character={character} small /></div>
          <div><p className="text-sm font-bold">오늘의 작은 실천 성공! ✨</p>
            <p className="mt-1 text-xs leading-relaxed">{character.title}도 신났어요. 오늘의 한 걸음을 함께 기억할게요!</p></div></div>
        <button type="button" onClick={() => onComplete(null)} className="mt-3 text-xs text-muted underline underline-offset-2">완료 취소</button>
      </div> : <button type="button" onClick={() => onComplete(dateKey)} className="mt-3 w-full rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white">오늘의 미션 완료!</button>}
    </div>
    <p className="mt-4 text-xs leading-relaxed text-muted">매일 한국시간 자정에 바뀌어요. 같은 캐릭터와 오행 구성이라면 같은 날에는 같은 이야기가 나와요.</p>
    {!preview ? <><button type="button" onClick={copyResult} className="mt-3 w-full rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white">내일도 볼 수 있게 결과 링크 복사</button>
      {copied ? <p role="status" className="mt-2 text-xs leading-relaxed">{copied}</p> : null}
      <p className="mt-2 text-xs leading-relaxed text-muted">링크에는 캐릭터 번호·오행 개수·시간 입력 여부만 담겨요. 생년월일·태어난 시간·성별은 담기지 않아요.</p></> : null}
    <details className="mt-4 text-xs leading-relaxed text-muted"><summary className="cursor-pointer font-bold">오늘의 운세는 어떻게 만들었나요?</summary>
      <p className="mt-2">오늘은 {fortune.dayName}({fortune.dayPillar})일이에요. 내 캐릭터의 일간과 오늘의 일간 사이의 ‘{fortune.role}’ 관계를 참고해 주제를 골랐어요. 여기에 날짜·캐릭터 번호·오행 분포로 정한 미션과 아이템을 더해요.</p>
      <p className="mt-2">문구를 정해진 규칙으로 조합하는 재미용 캐릭터 운세예요. 미래의 사건·수입·연애 성사를 예측하거나 격국·용신을 판단하는 감정은 아니에요.</p>
    </details>
  </section>
}
