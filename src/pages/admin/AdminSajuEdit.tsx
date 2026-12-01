import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageMeta from '../../components/PageMeta'
import AdminImageUpload from '../../components/AdminImageUpload'
import SajuAvatar from '../../components/saju/SajuAvatar'
import SajuExperience from '../../components/saju/SajuExperience'
import { fetchAdminTest, upsertAdminTest } from '../../lib/adminTests'
import { createSajuResults, ELEMENT_STORIES, MODIFIERS, SAJU_DESCRIPTION, SAJU_TEST_ID, SAJU_TITLE, validateSajuResults } from '../../lib/saju/catalog'
import { ELEMENTS } from '../../lib/saju/engine.mjs'
import { uploadAdminImage } from '../../lib/uploadAdminImage'
import { ui } from '../../lib/ui'
import type { TestDefinition, TestResult } from '../../types/test'

const field = 'mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-sm'
function localTime(iso: string) {
  const date = new Date(iso)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function AdminSajuEdit() {
  const { id = SAJU_TEST_ID } = useParams<{ id: string }>()
  const [results, setResults] = useState<TestResult[]>(createSajuResults)
  const [title, setTitle] = useState(SAJU_TITLE)
  const [description, setDescription] = useState(SAJU_DESCRIPTION)
  const [thumbnail, setThumbnail] = useState('adapted')
  const [ogImage, setOgImage] = useState('')
  const [ogSize, setOgSize] = useState<{ width: number | null; height: number | null }>({ width: null, height: null })
  const [publishAt, setPublishAt] = useState('2099-01-01T00:00')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [draft, setDraft] = useState(true)
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    fetchAdminTest(id).then(row => {
      if (!active || !row) return
      if (row.result_template !== 'saju') throw new Error('이 주소에는 다른 종류의 테스트가 있어요.')
      validateSajuResults(row.results)
      setResults(row.results); setTitle(row.title); setDescription(row.description)
      setThumbnail(row.character); setOgImage(row.og_image ?? '')
      setOgSize({ width: row.og_image_width, height: row.og_image_height })
      setPublishAt(localTime(row.publish_at))
      setDraft(new Date(row.publish_at).getFullYear() >= 2099)
    }).catch(err => { if (active) { setLoadFailed(true); setError(err instanceof Error ? err.message : '불러오기 실패') } })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  const selected = results.find(result => result.saju?.index === selectedIndex)
  const filtered = useMemo(() => results.filter(result =>
    [result.title, result.keyword, result.saju?.pillar, result.id].join(' ').includes(query.trim())), [results, query])
  const readyCount = results.filter(result => result.characterImage?.trim() || result.saju?.atlasUrl?.trim()).length
  const test: TestDefinition = { id, title, description, category: 'self', resultTemplate: 'saju', scoringMode: 'pattern', questions: [], results }

  function updateSelected(patch: Partial<TestResult>) {
    setResults(current => current.map(result => result.saju?.index === selectedIndex ? { ...result, ...patch } : result))
  }

  async function save() {
    setBusy(true); setError(''); setMessage('')
    try {
      if (!title.trim() || !description.trim()) throw new Error('제목과 설명을 입력해주세요.')
      if (loadFailed) throw new Error('기존 데이터를 불러오지 못해 저장을 중단했어요. 새로고침 후 다시 확인해주세요.')
      if (!/^[a-z0-9][a-z0-9_-]{0,80}$/.test(id)) throw new Error('테스트 id를 확인해주세요.')
      const publishing = new Date(publishAt).getTime() <= Date.now()
      validateSajuResults(results, !draft)
      await upsertAdminTest({ id, title, description, category: 'self', thumbnailCharacter: thumbnail,
        ogImage, ogImageWidth: ogSize.width, ogImageHeight: ogSize.height,
        scoringMode: 'pattern', resultTemplate: 'saju', requiresGender: true, resultLabel: '사주 캐릭터',
        questions: [], results, publishAt: draft ? '2099-01-01T00:00:00.000Z' : new Date(publishAt).toISOString() })
      setMessage(draft ? '초안으로 저장했어요.' : publishing ? '저장했어요. 공개된 테스트에 반영돼요.' : '예약 상태로 저장했어요.')
    } catch (err) { setError(err instanceof Error ? err.message : '저장하지 못했어요.') }
    finally { setBusy(false) }
  }

  async function importJson(file: File | undefined) {
    if (!file) return
    setError('')
    try {
      const parsed = JSON.parse(await file.text()) as TestResult[]
      if (!Array.isArray(parsed)) throw new Error('캐릭터 배열 JSON을 선택해주세요.')
      validateSajuResults(parsed)
      setResults(parsed); setMessage('60종을 불러왔어요. 저장하면 반영돼요.')
    } catch (err) { setError(err instanceof Error ? err.message : 'JSON 불러오기 실패') }
  }

  function exportJson() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a'); link.href = url; link.download = id + '-characters.json'; link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function importImages(files: File[]) {
    if (!files?.length) return
    const entries = [...files].map(file => {
      const match = file.name.match(/^saju-(\d{2})\.(png|webp|jpe?g)$/i)
      const index = match ? Number(match[1]) - 1 : -1
      if (index < 0 || index > 59) throw new Error('파일명을 saju-01.webp ~ saju-60.webp 형식으로 맞춰주세요.')
      return { file, index }
    })
    if (new Set(entries.map(entry => entry.index)).size !== entries.length) throw new Error('같은 캐릭터 번호의 파일이 중복돼요.')
    setBusy(true); setError('')
    try {
      let completed = 0
      for (const { file, index } of entries) {
        const url = await uploadAdminImage(file, 'thumbnail', id)
        setResults(current => current.map(result => result.saju?.index === index ? { ...result, characterImage: url } : result))
        completed++
        setMessage(`이미지 ${completed}/${entries.length}개 등록 중…`)
      }
      setMessage('이미지를 등록했어요. 저장을 눌러주세요.')
    } catch (err) { setError(err instanceof Error ? err.message : '이미지 등록 실패. 등록된 항목은 유지돼요.') }
    finally { setBusy(false) }
  }

  if (loading) return <p className="p-8">사주 캐릭터 불러오는 중…</p>
  return <div className="mx-auto max-w-[1100px] px-4 py-8">
    <PageMeta title="사주 캐릭터 관리" noindex />
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div><Link to="/admin" className="text-sm text-muted">← 콘텐츠 목록</Link><h1 className={ui.pageTitle}>사주 캐릭터 관리</h1>
        <p className="mt-1 text-xs text-muted">{id} · 이미지 {readyCount}/60종 등록</p></div>
      <div className="flex gap-2"><button type="button" className={ui.btnSecondary} onClick={() => setPreview(value => !value)}>
        {preview ? '편집으로 돌아가기' : '입력·결과 미리보기'}</button>
        <button type="button" disabled={busy || loadFailed} className={ui.btnPrimary} onClick={save}>{busy ? '처리 중…' : '저장'}</button></div>
    </header>
    {error ? <p role="alert" className="mb-4 text-sm font-bold text-accent">{error}</p> : null}
    {message ? <p role="status" className="mb-4 text-sm">{message}</p> : null}
    {preview ? <SajuExperience key={JSON.stringify(results)} test={test} preview /> : <>
      <section className="mb-6 grid gap-4 rounded-2xl bg-cream-dark/40 p-4 sm:grid-cols-2">
        <label className="text-sm font-bold">제목<input className={field} value={title} onChange={e => setTitle(e.target.value)} /></label>
        <label className="text-sm font-bold">공개 시각<input disabled={draft} className={field} type="datetime-local" value={publishAt} onChange={e => setPublishAt(e.target.value)} /></label>
        <label className="text-sm sm:col-span-2"><input type="checkbox" checked={draft} onChange={e => {
          setDraft(e.target.checked)
          if (!e.target.checked && new Date(publishAt).getFullYear() >= 2099) setPublishAt(localTime(new Date().toISOString()))
        }} /> 초안으로 보관 · 체크 해제 시 공개 시각에 맞춰 노출돼요.</label>
        <label className="text-sm font-bold sm:col-span-2">소개<textarea className={field} value={description} onChange={e => setDescription(e.target.value)} rows={2} /></label>
        <AdminImageUpload label="썸네일" kind="thumbnail" testId={id} value={thumbnail} onChange={setThumbnail} />
        <AdminImageUpload label="공유 미리보기 이미지" kind="og" testId={id} value={ogImage} onChange={setOgImage} onDimensions={setOgSize} />
        <AdminImageUpload label="60종 전체 시안 · 6열 × 10행" kind="thumbnail" testId={id}
          value={results[0]?.saju?.atlasUrl ?? ''}
          hint="기존 1024×1536 시안을 올리면 각 칸을 캐릭터에 연결해요. 개별 이미지를 등록한 캐릭터는 개별 이미지가 먼저 보여요."
          onChange={url => setResults(current => current.map(result => ({ ...result, saju: { ...result.saju!, atlasUrl: url } })))} />
        <div className="flex flex-wrap gap-3 text-sm sm:col-span-2">
          <label className="cursor-pointer rounded-lg border border-ink/20 bg-white p-2">개별 이미지 일괄 등록
            <input className="sr-only" type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={busy}
              onChange={e => { const files = Array.from(e.target.files ?? []); e.target.value = ''; void importImages(files).catch(err => setError(String(err.message))) }} /></label>
          <label className="cursor-pointer rounded-lg border border-ink/20 bg-white p-2">캐릭터 JSON 가져오기
            <input className="sr-only" type="file" accept="application/json" onChange={e => { void importJson(e.target.files?.[0]); e.target.value = '' }} /></label>
          <button type="button" onClick={exportJson} className="rounded-lg border border-ink/20 bg-white p-2">JSON 내보내기</button>
        </div>
      </section>
      <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
        <section>
          <label className="block text-sm font-bold">캐릭터 찾기<input className={field} placeholder="이름, 갑자, 甲子, saju-01" value={query} onChange={e => setQuery(e.target.value)} /></label>
          <div className="mt-3 grid max-h-[720px] grid-cols-3 gap-2 overflow-y-auto p-1">
            {filtered.map(result => <button type="button" key={result.id} aria-pressed={selectedIndex === result.saju?.index}
              onClick={() => setSelectedIndex(result.saju!.index)}
              className={`rounded-xl border p-2 text-center ${selectedIndex === result.saju?.index ? 'border-accent bg-accent-soft' : 'border-ink/10 bg-white'}`}>
              <SajuAvatar character={result} small />
              <p className="mt-1 text-[11px] font-bold">{result.keyword}</p><p className="text-[11px]">{result.title}</p>
            </button>)}
          </div>
        </section>
        {selected?.saju ? <section className="space-y-4 rounded-2xl border border-ink/10 p-4">
          <p className="text-sm font-bold">{selected.keyword} · {selected.saju.pillar} · {selected.id}</p>
          <SajuAvatar key={selected.id} character={selected} />
          <label className="block text-sm">캐릭터 이름<input className={field} value={selected.title} onChange={e => updateSelected({ title: e.target.value })} /></label>
          <label className="block text-sm">한 줄 소개<input className={field} value={selected.oneLiner ?? ''} onChange={e => updateSelected({ oneLiner: e.target.value })} /></label>
          <label className="block text-sm">성격 설명<textarea rows={4} className={field} value={selected.description} onChange={e => updateSelected({ description: e.target.value })} /></label>
          <label className="block text-sm">장점 · 한 줄에 하나<textarea rows={3} className={field} value={(selected.strengths ?? []).join('\n')} onChange={e => updateSelected({ strengths: e.target.value.split('\n') })} /></label>
          <label className="block text-sm">한마디 조언<textarea rows={2} className={field} value={selected.advice ?? ''} onChange={e => updateSelected({ advice: e.target.value })} /></label>
          <label className="block text-sm">MBTI 비유<input maxLength={4} className={field} value={selected.saju.mbti}
            onChange={e => updateSelected({ saju: { ...selected.saju!, mbti: e.target.value.toUpperCase() } })} /></label>
          <p className="text-xs text-muted">MBTI는 창작 캐릭터 성격의 비유이며 실제 검사 결과가 아니에요.</p>
          <details className="rounded-xl bg-cream-dark/30 p-3">
            <summary className="cursor-pointer text-sm font-bold">오행별 세부 해석 · 5가지</summary>
            <p className="mt-2 text-xs text-muted">같은 일주도 전체 사주의 최다 오행에 따라 다른 수식어와 설명을 보여줘요.</p>
            {ELEMENTS.map((element, elementIndex) => <div key={element} className="mt-4 space-y-2">
              <label className="block text-xs">{element} 분위기 수식어<input className={field}
                value={(selected.saju!.modifiers ?? MODIFIERS)[elementIndex]}
                onChange={e => updateSelected({ saju: { ...selected.saju!, modifiers:
                  (selected.saju!.modifiers ?? MODIFIERS).map((value, index) => index === elementIndex ? e.target.value : value) } })} /></label>
              <label className="block text-xs">{element} 분위기 설명<textarea rows={3} className={field}
                value={(selected.saju!.elementStories ?? ELEMENT_STORIES)[elementIndex]}
                onChange={e => updateSelected({ saju: { ...selected.saju!, elementStories:
                  (selected.saju!.elementStories ?? ELEMENT_STORIES).map((value, index) => index === elementIndex ? e.target.value : value) } })} /></label>
            </div>)}
          </details>
          <label className="block text-sm">상성 좋은 캐릭터 번호 · 쉼표로 구분<input className={field}
            key={selected.id + '-good'} defaultValue={selected.saju.good.map(index => index + 1).join(',')}
            onBlur={e => updateSelected({ saju: { ...selected.saju!, good: e.target.value.split(',').map(value => value.trim()).filter(Boolean).map(value => Number(value) - 1) } })} /></label>
          <label className="block text-sm">티격태격 캐릭터 번호 · 쉼표로 구분<input className={field}
            key={selected.id + '-tension'} defaultValue={selected.saju.tension.map(index => index + 1).join(',')}
            onBlur={e => updateSelected({ saju: { ...selected.saju!, tension: e.target.value.split(',').map(value => value.trim()).filter(Boolean).map(value => Number(value) - 1) } })} /></label>
          <AdminImageUpload label="개별 캐릭터 이미지" kind="thumbnail" testId={id} compact
            value={selected.characterImage ?? ''} onChange={url => updateSelected({ characterImage: url })} />
        </section> : null}
      </div>
    </>}
  </div>
}
