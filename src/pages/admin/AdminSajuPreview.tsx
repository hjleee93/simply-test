import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageMeta from '../../components/PageMeta'
import SajuExperience from '../../components/saju/SajuExperience'
import { fetchAdminTest, mapAdminRow } from '../../lib/adminTests'
import type { TestDefinition } from '../../types/test'

/** Mounted only inside AdminGuard. Loads saved drafts through the signed-in admin client. */
export default function AdminSajuPreview() {
  const { id = '' } = useParams<{ id: string }>()
  const [test, setTest] = useState<TestDefinition | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    fetchAdminTest(id).then(row => {
      if (!row || row.result_template !== 'saju') throw new Error('저장된 사주 초안을 찾지 못했어요. 편집 화면에서 먼저 저장해주세요.')
      if (active) setTest(mapAdminRow(row))
    }).catch(err => { if (active) setError(err instanceof Error ? err.message : '초안을 불러오지 못했어요.') })
    return () => { active = false }
  }, [id])
  return <div className="mx-auto max-w-[600px] px-5 py-8">
    <PageMeta title="사주 캐릭터 · 관리자 미리보기" noindex />
    <div className="mb-6 rounded-xl border border-ink/15 bg-white p-4 text-sm">
      <p className="font-bold">관리자 전용 미리보기</p>
      <p className="mt-1 text-muted">저장된 초안으로 입력부터 결과까지 확인해요. 이 화면에서 테스트를 공개하거나 결과를 저장하지 않아요.</p>
      <Link className="mt-3 inline-block underline" to={'/admin/saju/' + id}>캐릭터 편집으로 돌아가기</Link>
    </div>
    {error ? <p role="alert">{error}</p> : test ? <SajuExperience test={test} preview /> : <p>초안 불러오는 중…</p>}
  </div>
}
