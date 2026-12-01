import type { TestResult } from '../../types/test'
import { pillarForIndex, pillarName, findCharacterMatches, ELEMENTS } from './engine.mjs'

export const SAJU_TEST_ID = 'saju-character-test'
export const SAJU_TITLE = '내 사주를 캐릭터로 풀이하면?'
export const SAJU_DESCRIPTION = '생년월일과 태어난 시간으로 만나는 나의 사주 캐릭터. 60일주 캐릭터와 오행의 분위기, 찰떡 친구와 티격태격 친구를 만나보세요.'
export const ELEMENT_COLORS = ['#e3efdf', '#ffe6dd', '#fff0cf', '#eee6f8', '#e1edf7']
export const MODIFIERS = ['새싹을 틔우는', '온기를 나누는', '중심을 잡는', '빛을 다듬는', '흐름을 읽는']
export const ELEMENT_STORIES = [
  '새로운 일을 시작하고 조금씩 키워가는 장면으로 표현했어요. 할 일을 작게 나누면 첫발을 떼기 편해져요.',
  '마음이 움직인 순간의 표현력과 온기로 표현했어요. 열정 사이에 쉬는 시간도 챙겨주세요.',
  '사람과 일 사이에서 중심을 잡는 모습으로 표현했어요. 모두를 챙기기 전에 내 몫의 여유부터 남겨주세요.',
  '내 기준을 세우고 디테일을 다듬는 모습으로 표현했어요. 완벽한 답이 없어도 한번 시도해봐도 괜찮아요.',
  '관찰하고 연결하며 다른 길을 찾는 모습으로 표현했어요. 생각이 많아질 때는 가장 작은 행동 하나를 골라보세요.',
]

const ROWS = [
  ['새싹 학자 쥐', '작은 단서를 모아 내 방식의 답을 찾는 캐릭터.', 'INTP'],
  ['초록 정원사 소', '눈에 안 띄는 변화도 매일 돌보는 캐릭터.', 'ISFJ'],
  ['햇살 탐험가 호랑이', '새로운 길이 보이면 먼저 한 발 내딛는 캐릭터.', 'ESTP'],
  ['달빛 등불 토끼', '작은 마음의 변화도 조심스럽게 비춰주는 캐릭터.', 'INFP'],
  ['산마루 모험가 용', '멀리 보고 한 계단씩 올라가는 캐릭터.', 'ENTJ'],
  ['흙내음 약초사 뱀', '필요한 순간을 위해 조용히 준비하는 캐릭터.', 'INFJ'],
  ['은별 수호자 말', '소중한 약속을 지키려고 힘을 내는 캐릭터.', 'ESTJ'],
  ['진주 세공사 양', '작은 차이에서 아름다움을 발견하는 캐릭터.', 'ISFP'],
  ['푸른 항해사 원숭이', '상황을 읽고 새로운 항로를 찾는 캐릭터.', 'ENTP'],
  ['빗방울 시인 닭', '스쳐가는 장면도 자기만의 말로 남기는 캐릭터.', 'INFP'],
  ['숲길 순찰대 강아지', '내 사람의 하루를 먼저 살펴주는 캐릭터.', 'ESFJ'],
  ['꽃바구니 식물학자 돼지', '마음 놓이는 공간을 천천히 가꾸는 캐릭터.', 'ISFJ'],
  ['해돋이 배달부 쥐', '반가운 소식을 가장 먼저 전하고 싶은 캐릭터.', 'ENFP'],
  ['온기 제빵사 소', '말 대신 정성 들인 작은 선물을 건네는 캐릭터.', 'ISFJ'],
  ['호박빛 지킴이 호랑이', '중요한 순간에 한발 앞에 서주는 캐릭터.', 'ESTJ'],
  ['햇볕 텃밭 토끼', '작은 루틴으로 하루를 단단하게 만드는 캐릭터.', 'ISTJ'],
  ['은방패 기사 용', '자기 기준을 세우고 끝까지 지켜보는 캐릭터.', 'INTJ'],
  ['보석 보관인 뱀', '진짜 소중한 것을 쉽게 드러내지 않는 캐릭터.', 'ISTP'],
  ['물결 여행가 말', '익숙한 길에서도 다른 풍경을 찾는 캐릭터.', 'ENFP'],
  ['달베개 꿈꾸미 양', '혼자만의 시간을 상상으로 채우는 캐릭터.', 'INFP'],
  ['대나무 공예가 원숭이', '아이디어를 직접 손으로 완성하는 캐릭터.', 'ISTP'],
  ['들꽃 꽃집지기 닭', '취향을 나눌 때 가장 즐거워하는 캐릭터.', 'ESFP'],
  ['햇살 요리사 강아지', '모두가 한자리에 모이면 신나는 캐릭터.', 'ESFJ'],
  ['밤등불 이야기꾼 돼지', '조용히 앉아 이야기를 끝까지 들어주는 캐릭터.', 'INFJ'],
  ['도토리 보물꾼 쥐', '남이 놓친 기회를 작은 보물처럼 챙기는 캐릭터.', 'ENTP'],
  ['포근한 도예가 소', '서두르지 않고 내 손에 맞는 모양을 만드는 캐릭터.', 'ISFP'],
  ['은별 대장 호랑이', '목표가 생기면 사람들과 방향을 맞추는 캐릭터.', 'ENTJ'],
  ['보랏빛 화가 토끼', '자세히 보고 나만의 색으로 표현하는 캐릭터.', 'ISFP'],
  ['깊은바다 수호룡', '큰 흐름 속에서 다음 움직임을 생각하는 캐릭터.', 'INTJ'],
  ['봄비 우산지기 뱀', '필요한 거리를 지키며 곁을 내어주는 캐릭터.', 'INFJ'],
  ['숲바람 전령 말', '재미있는 발견을 혼자 간직하지 못하는 캐릭터.', 'ENFP'],
  ['클로버 목장지기 양', '편안한 분위기를 오래 지키고 싶은 캐릭터.', 'ISFJ'],
  ['노을 공연가 원숭이', '같은 일도 재미있게 바꿔보는 캐릭터.', 'ESFP'],
  ['촛불 점등사 닭', '눈에 띄지 않아도 자기 역할을 다하는 캐릭터.', 'ISTJ'],
  ['든든한 건축가 강아지', '막연한 계획을 실제 순서로 바꾸는 캐릭터.', 'ESTJ'],
  ['따뜻한 여관지기 돼지', '지친 친구가 잠깐 쉬어갈 자리를 만드는 캐릭터.', 'ESFJ'],
  ['별자리 관측가 쥐', '겉으로 다른 일 사이의 연결을 찾는 캐릭터.', 'INTP'],
  ['은실 재봉사 소', '작은 어긋남을 놓치지 않고 다듬는 캐릭터.', 'ISTJ'],
  ['강물 탐험대 호랑이', '정답이 없어도 직접 확인하러 가는 캐릭터.', 'ESTP'],
  ['새벽비 정원사 토끼', '천천히 가까워지며 마음을 돌보는 캐릭터.', 'INFP'],
  ['초록숲 현자 용', '함께 자랄 수 있는 방향을 고민하는 캐릭터.', 'ENFJ'],
  ['꽃잎 마법사 뱀', '평범한 순간에 자기만의 장면을 더하는 캐릭터.', 'ISFP'],
  ['태양 질주마', '시작한 일에 에너지를 시원하게 쏟는 캐릭터.', 'ESTP'],
  ['포근한 난로 양', '가까운 사람에게 은근한 온기를 나누는 캐릭터.', 'ISFJ'],
  ['산길 정찰꾼 원숭이', '발로 확인한 정보로 길을 안내하는 캐릭터.', 'ISTP'],
  ['황금 수확꾼 닭', '흩어진 일을 정리해 결과로 모으는 캐릭터.', 'ESTJ'],
  ['진주빛 경비대 강아지', '상대의 선과 내 기준을 함께 존중하는 캐릭터.', 'ISTJ'],
  ['조개 보석 수집가 돼지', '크고 화려한 것보다 마음에 남는 것을 고르는 캐릭터.', 'ISFP'],
  ['한밤 항해사 쥐', '조용한 시간에 복잡한 생각을 풀어내는 캐릭터.', 'INTP'],
  ['빗소리 차지기 소', '차분하게 살핀 뒤 자기 속도로 움직이는 캐릭터.', 'ISFJ'],
  ['초록 깃발 대장 호랑이', '함께 가고 싶은 방향을 먼저 보여주는 캐릭터.', 'ENFJ'],
  ['새싹 요정 토끼', '작은 가능성에도 기꺼이 마음을 주는 캐릭터.', 'ENFP'],
  ['아침해 춤꾼 용', '상상이 떠오르면 몸부터 움직이는 캐릭터.', 'ENFP'],
  ['작은 불씨지기 뱀', '좋아하는 일에는 오래 집중하는 캐릭터.', 'INTJ'],
  ['햇볕 산행가 말', '멈추지 않고 자기 페이스를 찾아가는 캐릭터.', 'ESTP'],
  ['호박 농장지기 양', '가진 것을 나누며 일상의 즐거움을 찾는 캐릭터.', 'ESFJ'],
  ['은톱니 발명가 원숭이', '왜 그런지 궁금하면 직접 구조를 열어보는 캐릭터.', 'ENTP'],
  ['별빛 가수 닭', '내가 좋아하는 것을 자신 있게 보여주는 캐릭터.', 'ESFP'],
  ['달바다 망꾼 강아지', '말수가 적어도 오래 곁을 지키는 캐릭터.', 'INFJ'],
  ['구름 꿈지기 돼지', '마음속 여백에서 새로운 이야기를 꺼내는 캐릭터.', 'INFP'],
]

export function createSajuResults(): TestResult[] {
  return ROWS.map(([title, description, mbti], index) => {
    const matches = findCharacterMatches(index)
    return {
      id: `saju-${String(index + 1).padStart(2, '0')}`, min: 0, max: 100,
      title, description, emoji: ['🐭', '🐮', '🐯', '🐰', '🐲', '🐍', '🐴', '🐑', '🐵', '🐔', '🐶', '🐷'][index % 12],
      keyword: pillarName(pillarForIndex(index)) + '일주',
      oneLiner: description,
      strengths: [ELEMENTS[Math.floor((index % 10) / 2)] + '의 이미지를 살린 나만의 강점', '내 속도를 알아갈수록 편안해지는 캐릭터'],
      blindSpots: ['캐릭터 설명에 나를 모두 맞추지 않아도 괜찮아요.'],
      advice: '타고난 캐릭터 위에 오늘의 선택을 하나씩 더해보세요.',
      saju: { index, pillar: pillarForIndex(index), mbti, atlasUrl: '', modifiers: [...MODIFIERS], elementStories: [...ELEMENT_STORIES], good: matches.good, tension: matches.tension },
    }
  })
}

export function validateSajuResults(results: TestResult[], requireImages = false): void {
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
    if (requireImages && !result.characterImage?.trim() && !data.atlasUrl?.trim()) {
      throw new Error('공개 전에 모든 캐릭터 이미지 또는 전체 시안을 등록해주세요.')
    }
  }
}
