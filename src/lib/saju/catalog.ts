import type { TestResult } from '../../types/test'
import { pillarForIndex, pillarName, findCharacterMatches, characterAffinity } from './engine.mjs'
import { basicInterpretation, INTERPRETATION_VERSION } from './interpretation.mjs'

export const SAJU_ATLAS_URL = 'https://cdn.simply-test.co.kr/characters/saju-character-test/thumbnail-53ac3cb0-7a7f-4451-949a-10f1a91bbb92.png'
export const SAJU_TEST_ID = 'saju-character-test'
export const SAJU_TITLE = '내 사주를 캐릭터로 풀이하면?'
export const SAJU_DESCRIPTION = '생년월일과 태어난 시간으로 만나는 나의 사주 캐릭터. 60일주 캐릭터에 일간·일지의 관계와 태어난 계절을 더해요. 캐릭터 상성과 MBTI 비유도 함께 살펴보세요.'
export const ELEMENT_COLORS = ['#e3efdf', '#ffe6dd', '#fff0cf', '#eee6f8', '#e1edf7']
const CHARACTER_NAMES = [
  '새싹 학자 쥐',
  '초록 정원사 소',
  '햇살 탐험가 호랑이',
  '달빛 등불 토끼',
  '산마루 모험가 용',
  '흙내음 약초사 뱀',
  '은별 수호자 말',
  '진주 세공사 양',
  '푸른 항해사 원숭이',
  '빗방울 시인 닭',
  '숲길 순찰대 강아지',
  '꽃바구니 식물학자 돼지',
  '해돋이 배달부 쥐',
  '온기 제빵사 소',
  '호박빛 지킴이 호랑이',
  '햇볕 텃밭 토끼',
  '은방패 기사 용',
  '보석 보관인 뱀',
  '물결 여행가 말',
  '달베개 꿈꾸미 양',
  '대나무 공예가 원숭이',
  '들꽃 꽃집지기 닭',
  '햇살 요리사 강아지',
  '밤등불 이야기꾼 돼지',
  '도토리 보물꾼 쥐',
  '포근한 도예가 소',
  '은별 대장 호랑이',
  '보랏빛 화가 토끼',
  '깊은바다 수호룡',
  '봄비 우산지기 뱀',
  '숲바람 전령 말',
  '클로버 목장지기 양',
  '노을 공연가 원숭이',
  '촛불 점등사 닭',
  '든든한 건축가 강아지',
  '따뜻한 여관지기 돼지',
  '별자리 관측가 쥐',
  '은실 재봉사 소',
  '강물 탐험대 호랑이',
  '새벽비 정원사 토끼',
  '초록숲 현자 용',
  '꽃잎 마법사 뱀',
  '태양 질주마',
  '포근한 난로 양',
  '산길 정찰꾼 원숭이',
  '황금 수확꾼 닭',
  '진주빛 경비대 강아지',
  '조개 보석 수집가 돼지',
  '한밤 항해사 쥐',
  '빗소리 차지기 소',
  '초록 깃발 대장 호랑이',
  '새싹 요정 토끼',
  '아침해 춤꾼 용',
  '작은 불씨지기 뱀',
  '햇볕 산행가 말',
  '호박 농장지기 양',
  '은톱니 발명가 원숭이',
  '별빛 가수 닭',
  '달바다 망꾼 강아지',
  '구름 꿈지기 돼지',
]

export function createSajuResults(): TestResult[] {
  return CHARACTER_NAMES.map((title, index) => {
    const profile = basicInterpretation(index)
    const matches = findCharacterMatches(index)
    return {
      id: `saju-${String(index + 1).padStart(2, '0')}`, min: 0, max: 100,
      title, description: profile.description, emoji: ['🐭', '🐮', '🐯', '🐰', '🐲', '🐍', '🐴', '🐑', '🐵', '🐔', '🐶', '🐷'][index % 12],
      keyword: pillarName(pillarForIndex(index)) + '일주',
      oneLiner: profile.oneLiner,
      strengths: profile.strengths,
      blindSpots: profile.blindSpots,
      advice: profile.advice,
      saju: { index, pillar: pillarForIndex(index), mbti: profile.mbtiAnalogy, atlasUrl: SAJU_ATLAS_URL, atlasLayout: 'original', interpretationVersion: INTERPRETATION_VERSION, sourceIds: profile.sources, good: matches.good, tension: matches.tension },
    }
  })
}

export function validateSajuResults(results: TestResult[], requireImages = false, options: { allowLegacyMatches?: boolean } = {}): void {
  if (results.length !== 60) throw new Error('60일주 캐릭터가 모두 필요해요.')
  const ids = new Set<string>()
  const indexes = new Set<number>()
  for (const result of results) {
    const data = result.saju
    if (!data || !Number.isInteger(data.index) || data.index < 0 || data.index > 59 ||
        data.pillar !== pillarForIndex(data.index)) throw new Error('캐릭터와 일주 연결을 확인해주세요.')
    if (typeof result.id !== 'string' || !result.id.trim()) throw new Error('캐릭터 id가 필요해요.')
    if (ids.has(result.id) || indexes.has(data.index)) throw new Error('중복된 캐릭터 또는 일주가 있어요.')
    ids.add(result.id); indexes.add(data.index)
    if (!result.title.trim() || !result.description.trim()) throw new Error('모든 캐릭터의 이름과 설명을 입력해주세요.')
    if (!/^[IE][NS][FT][JP]$/.test(data.mbti)) throw new Error('MBTI 비유는 INFP처럼 네 글자로 입력해주세요.')
    for (const variations of [data.modifiers, data.elementStories]) {
      if (variations !== undefined && (!Array.isArray(variations) || variations.length !== 5 ||
          variations.some(value => typeof value !== 'string' || !value.trim()))) throw new Error('오행별 수식어와 설명을 다섯 가지 모두 입력해주세요.')
    }
    for (const group of [data.good, data.tension]) {
      if (!Array.isArray(group) || !group.length || new Set(group).size !== group.length || group.some(i => !Number.isInteger(i) || i < 0 || i > 59 || i === data.index)) {
        throw new Error('상성 캐릭터 번호를 확인해주세요.')
      }
    }
    if (!options.allowLegacyMatches && (data.good.some(index => characterAffinity(data.index, index).kind !== 'harmony') ||
        data.tension.some(index => characterAffinity(data.index, index).kind !== 'tension'))) {
      throw new Error('육합·충 후보는 실제 일지 관계와 일치해야 해요. 육합 친구와 충 친구 번호를 다시 확인해주세요.')
    }
    if (requireImages && data.interpretationVersion !== INTERPRETATION_VERSION) throw new Error('이전 창작 초안의 해석을 근거 기반 초안으로 갱신해주세요.')
    if (requireImages && !result.characterImage?.trim() && !data.atlasUrl?.trim()) {
      throw new Error('공개 전에 모든 캐릭터 이미지 또는 전체 시안을 등록해주세요.')
    }
  }
}
