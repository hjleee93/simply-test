import { useState } from 'react'
import type { BirthInput } from '../../lib/saju/engine.mjs'
import { readSavedBirth, saveBirthToDevice, deleteSavedBirth } from '../../lib/saju/saved-birth.mjs'

function currentSavedBirth() {
  try { return readSavedBirth(window.localStorage) } catch { return null }
}

export default function SajuDeviceProfile({ input = null, onLoad }: { input?: BirthInput | null; onLoad: (input: BirthInput) => void }) {
  const [saved, setSaved] = useState(currentSavedBirth)
  const [message, setMessage] = useState('')
  if (!input && !saved && !message) return null
  function save() {
    if (!input) return
    try {
      if (saveBirthToDevice(window.localStorage, input)) { setSaved({ ...input }); setMessage('내 사주를 이 기기에 저장했어요. 다음 방문 때 불러올 수 있어요.'); return }
    } catch { /* 저장 불가 상태는 결과 계산을 방해하지 않는다. */ }
    setMessage('이 브라우저에서는 저장할 수 없어요. 현재 결과는 계속 볼 수 있어요.')
  }
  function remove() {
    try {
      if (deleteSavedBirth(window.localStorage)) { setSaved(null); setMessage('저장한 사주를 이 기기에서 삭제했어요.'); return }
    } catch { /* 삭제하지 못한 경우 기존 저장 상태를 유지한다. */ }
    setMessage('저장한 사주를 삭제하지 못했어요. 다시 시도해주세요.')
  }
  return <aside role="region" aria-label="내 사주 기기 보관함" data-clarity-mask="true" className="clarity-mask rounded-2xl border border-ink/10 bg-[#edf4e8] p-4">
    <h2 className="text-sm font-bold">🔒 내 사주 기기 보관함</h2>
    <p className="mt-2 text-xs leading-relaxed text-muted">직접 저장하면 생년월일·생시·성별·양력/음력·계산 기준을 이 브라우저에만 보관해요. 서버와 공유 링크에는 보내지 않아요. 공용 기기에서는 저장하지 않는 게 좋아요.</p>
    <div className="mt-3 flex flex-wrap gap-2">
      {input ? <button type="button" onClick={save} className="rounded-xl bg-ink px-3 py-2.5 text-xs font-bold text-white">내 사주를 이 기기에 저장</button> : null}
      {saved ? <><button type="button" onClick={() => onLoad(saved)} className="rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-xs font-bold">저장한 생년월일시 불러오기</button>
        <button type="button" onClick={remove} className="px-2 py-2.5 text-xs text-muted underline">저장한 사주 삭제</button></> : null}
    </div>
    <p className="mt-2 text-xs leading-relaxed text-muted">브라우저 데이터를 지우거나 다른 기기를 쓰면 불러올 수 없어요.</p>
    {message ? <p role="status" className="mt-2 text-xs font-bold leading-relaxed">{message}</p> : null}
  </aside>
}
