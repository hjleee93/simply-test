import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

const SAVED_RESULT_PREFIX = 'simply-test:saved-result:'

export async function saveTestResult(payload: {
  visitorId: string
  testSlug: string
  resultId: string
  score: number
}) {
  if (!supabase) return

  const memoryKey = `${SAVED_RESULT_PREFIX}${payload.visitorId}:${payload.testSlug}`
  const memoryValue = `${payload.resultId}:${payload.score}`
  try {
    if (localStorage.getItem(memoryKey) === memoryValue) return
  } catch { /* 저장소를 못 읽어도 서버에서 한 번 더 거른다. */ }

  const { error } = await supabase.rpc('record_test_result', {
    p_visitor_id: payload.visitorId,
    p_test_slug: payload.testSlug,
    p_result_id: payload.resultId,
    p_score: payload.score,
  })

  if (error?.message.includes('record_test_result')) {
    const inserted = await supabase.from('test_results').insert({
      visitor_id: payload.visitorId,
      test_slug: payload.testSlug,
      result_id: payload.resultId,
      score: payload.score,
    })
    if (inserted.error) {
      console.error('Supabase save failed:', inserted.error.message)
      return
    }
  } else if (error) {
    console.error('Supabase save failed:', error.message)
    return
  }

  try {
    localStorage.setItem(memoryKey, memoryValue)
  } catch { /* 다음 방문에서는 서버가 같은 최신 결과를 거절한다. */ }
}

export async function incrementTestView(testSlug: string) {
  if (!supabase) return

  const { error } = await supabase.rpc('increment_test_view', { test_slug: testSlug })

  if (error) console.error('Supabase view count failed:', error.message)
}
