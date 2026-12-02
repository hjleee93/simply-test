import { useState } from 'react'
import type { FormEvent } from 'react'
import type { BirthInput } from '../../lib/saju/engine.mjs'
import { ACTIVITY_OPTIONS, RELATIONSHIP_OPTIONS, FOCUS_OPTIONS } from '../../lib/saju/life-context.mjs'
import type { LifeContext } from '../../lib/saju/life-context.mjs'
import { ui } from '../../lib/ui'
import SajuDeviceProfile from './SajuDeviceProfile'

const field = 'mt-1 min-w-0 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-base'
export default function SajuBirthForm({ onSubmit, label = '나의 사주 캐릭터 만나기', collectContext = false, allowDeviceSave = false }: {
  onSubmit: (input: BirthInput, context?: LifeContext, saveToDevice?: boolean) => void | Promise<void>; label?: string; collectContext?: boolean; allowDeviceSave?: boolean
}) {
  const [year, setYear] = useState('')
  const [month, setMonth] = useState('')
  const [day, setDay] = useState('')
  const [calendar, setCalendar] = useState<BirthInput['calendar']>('solar')
  const [leapMonth, setLeapMonth] = useState(false)
  const [time, setTime] = useState('')
  const [unknown, setUnknown] = useState(false)
  const [gender, setGender] = useState<BirthInput['gender'] | ''>('')
  const [dayBoundary, setDayBoundary] = useState<BirthInput['dayBoundary']>('midnight')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [saveToDevice, setSaveToDevice] = useState(false)
  const [lifeContext, setLifeContext] = useState<LifeContext>({ activity: '', relationship: '', focus: '', twins: false })

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!gender) { setError('성별을 선택해주세요.'); return }
    setBusy(true); setError('')
    try {
      await onSubmit({
        date: [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-'),
        calendar, leapMonth: calendar === 'lunar' && leapMonth,
        time: unknown ? null : time, gender, dayBoundary,
      }, collectContext ? lifeContext : undefined, allowDeviceSave && saveToDevice)
    } catch (err) { setError(err instanceof Error ? err.message : '입력한 정보를 확인해주세요.') }
    finally { setBusy(false) }
  }

  return (
    <form onSubmit={submit} autoComplete="off" data-clarity-mask="true" className="clarity-mask space-y-5">
      {allowDeviceSave ? <SajuDeviceProfile onLoad={input => {
        const [y, m, d] = input.date.split('-')
        setYear(y); setMonth(String(Number(m))); setDay(String(Number(d))); setTime(input.time ?? ''); setUnknown(input.time === null)
        setCalendar(input.calendar); setLeapMonth(input.leapMonth); setGender(input.gender); setDayBoundary(input.dayBoundary); setError('')
      }} /> : null}
      <fieldset>
        <legend className="mb-2 text-sm font-bold">생년월일</legend>
        <div className="grid grid-cols-[1.5fr_1fr_1fr] gap-2">
          <label className="text-xs text-muted">년<input required type="number" inputMode="numeric" autoComplete="off"
            min={1900} max={2050} step={1} placeholder="1995" value={year} onChange={e => setYear(e.target.value)} className={field} /></label>
          <label className="text-xs text-muted">월<input required type="number" inputMode="numeric" min={1} max={12} step={1}
            placeholder="1" value={month} onChange={e => setMonth(e.target.value)} className={field} /></label>
          <label className="text-xs text-muted">일<input required type="number" inputMode="numeric" min={1} max={31} step={1}
            placeholder="1" value={day} onChange={e => setDay(e.target.value)} className={field} /></label>
        </div>
        <div className="mt-3 flex items-center gap-4 text-sm">
          <label><input type="radio" name="calendar" checked={calendar === 'solar'} onChange={() => setCalendar('solar')} /> 양력</label>
          <label><input type="radio" name="calendar" checked={calendar === 'lunar'} onChange={() => setCalendar('lunar')} /> 음력</label>
          {calendar === 'lunar' ? <label><input type="checkbox" checked={leapMonth} onChange={e => setLeapMonth(e.target.checked)} /> 윤달</label> : null}
        </div>
      </fieldset>
      <aside role="note" aria-label="출생정보 보호 안내" className="rounded-xl border border-ink/10 bg-[#edf4e8] p-3">
        <p className="text-sm font-bold">출생정보는 서버로 보내지 않아요.</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">사주 계산은 내 기기에서 진행해요. {allowDeviceSave ? '기본은 저장하지 않으며, 직접 저장을 선택한 경우에만 이 브라우저에 보관해요.' : '이 입력창의 출생정보는 보관하지 않아요.'} 나온 캐릭터만 기록해요.</p>
      </aside>
      <div className="min-w-0 max-w-full overflow-x-hidden">
        <label className="block w-full min-w-0 max-w-full text-sm font-bold">태어난 시간
          <input type="time" required={!unknown} disabled={unknown} value={time}
            onChange={e => setTime(e.target.value)}
            className={`${field} block max-w-full appearance-none [&::-webkit-date-and-time-value]:text-left`} />
        </label>
        <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={unknown}
          onChange={e => setUnknown(e.target.checked)} /> 시간을 몰라요</label>
      </div>
      <label className="block text-sm font-bold">성별
        <select aria-label="성별" required value={gender} onChange={e => setGender(e.target.value as BirthInput['gender'] | '')} className={field}>
          <option value="">선택해주세요</option><option value="female">여성</option><option value="male">남성</option>
        </select>
      </label>
      {collectContext ? <fieldset className="space-y-4 rounded-2xl border border-ink/15 bg-white/70 p-4">
        <legend className="px-1 text-sm font-bold">지금의 나를 알려주세요 · 선택</legend>
        <p className="text-xs leading-relaxed text-muted">답하지 않아도 결과를 볼 수 있어요. 기본 캐릭터와 사주 글자는 그대로 두고, 지금 생활에 맞는 설명을 더해요.</p>
        <label className="block text-sm font-bold">현재 주로 하는 일
          <select aria-label="현재 주로 하는 일" className={field} value={lifeContext.activity} onChange={e => setLifeContext({ ...lifeContext, activity: e.target.value })}>
            <option value="">선택 안 함</option>{ACTIVITY_OPTIONS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="block text-sm font-bold">현재 관계 상황
          <select aria-label="현재 관계 상황" className={field} value={lifeContext.relationship} onChange={e => setLifeContext({ ...lifeContext, relationship: e.target.value })}>
            <option value="">선택 안 함</option>{RELATIONSHIP_OPTIONS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="block text-sm font-bold">가장 궁금한 이야기
          <select aria-label="가장 궁금한 이야기" className={field} value={lifeContext.focus} onChange={e => setLifeContext({ ...lifeContext, focus: e.target.value })}>
            <option value="">선택 안 함</option>{FOCUS_OPTIONS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={lifeContext.twins}
          onChange={e => setLifeContext({ ...lifeContext, twins: e.target.checked })} /> 쌍둥이예요 · 해당할 때만 선택</label>
      </fieldset> : null}
      <details className="rounded-xl bg-cream-dark/50 p-3 text-xs text-muted">
        <summary className="cursor-pointer font-bold">계산 기준 보기</summary>
        <p className="mt-2 leading-relaxed">현행 한국 표준시(UTC+9)를 기준으로 계산해요. 출생지의 진태양시·해외 시차·과거 표준시 변경·서머타임은 보정하지 않아요. 성별은 전통 대운 진행 방향 표시에 반영하며 기본 캐릭터를 성별로 나누지 않아요.</p>
        <label className="mt-3 block">일주가 바뀌는 시각
          <select value={dayBoundary} onChange={e => setDayBoundary(e.target.value as BirthInput['dayBoundary'])} className={field}>
            <option value="midnight">00시 일주 변경 · 23시 시주는 다음 날 자시</option><option value="zi">23시 일주 변경 · 일주·시주 모두 다음 날</option>
          </select>
        </label>
        <p className="mt-2 leading-relaxed">자시의 날짜 구분에는 학파별 차이가 있어요. 00시 방식을 선택하면 23시대 일주는 당일, 시주는 다음 날 자시로 계산해요.</p>
      </details>
      {collectContext ? <p className="text-xs leading-relaxed text-muted">선택한 생활 상황도 이 화면에서만 사용하며 서버로 보내거나 저장하지 않아요.</p> : null}
      {allowDeviceSave ? <label className="flex items-start gap-2 rounded-xl border border-ink/10 p-3 text-sm">
        <input aria-label="내 사주를 이 기기에 저장하기" className="mt-1 shrink-0" type="checkbox" checked={saveToDevice} onChange={event => setSaveToDevice(event.target.checked)} />
        <span><span className="font-bold">내 사주를 이 기기에 저장하기</span><span className="mt-1 block text-xs leading-relaxed text-muted">생년월일·생시·성별과 양력/음력·계산 기준을 이 브라우저에만 저장해 다음에 불러와요. 공용 기기에서는 선택하지 마세요.</span></span>
      </label> : null}
      {error ? <p role="alert" className="text-sm font-bold text-accent">{error}</p> : null}
      <button type="submit" disabled={busy} className={ui.btnPrimary}>{busy ? '캐릭터 찾는 중…' : label}</button>
    </form>
  )
}
