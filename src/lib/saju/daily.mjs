import lunarLibrary from 'lunar-javascript'
import { pillarForIndex, pillarName } from './engine.mjs'
import { tenGod } from './interpretation.mjs'

export const DAILY_VERSION = 'character-day-v1'

// Items, abilities and missions are editorial character settings, not useful-god prescriptions.
export const ELEMENT_STORIES = [
  { element: '목', emoji: '🌱', name: '새싹의 성장력', color: '새싹 초록', ability: '새로운 것을 배우고 작은 시작을 해보는 힘',
    items: ['초록 키링', '나무 책갈피', '잎사귀 스티커'],
    mission: '미뤄둔 관심사 하나를 골라 10분만 구경해보세요. 시작은 작아도 괜찮아요.',
    story: '목은 자라는 나무처럼, 아직 해보지 않은 일에 손을 뻗는 모습으로 상상했어요. 초록 소품 하나를 새 출발 버튼으로 삼아볼까요?' },
  { element: '화', emoji: '🔥', name: '햇살의 표현력', color: '따뜻한 코랄', ability: '마음을 표현하고 분위기를 밝히는 힘',
    items: ['주황색 파우치', '해 모양 배지', '코랄색 머리끈'],
    mission: '고마웠던 사람에게 구체적인 칭찬 한 문장을 보내보세요. 이모티콘 하나로 시작해도 좋아요.',
    story: '화는 장면을 환하게 비추는 불빛의 이미지예요. 따뜻한 색 소품을 눈에 보이는 곳에 두고, 하고 싶었던 말을 조금 꺼내보세요.' },
  { element: '토', emoji: '🧺', name: '포근한 안정력', color: '포근한 베이지', ability: '내 자리를 정돈하고 일상을 꾸준히 돌보는 힘',
    items: ['베이지색 파우치', '컵 받침', '작은 메모장'],
    mission: '책상 한 칸만 정리하고 자주 쓰는 물건의 자리를 정해보세요. 전부 치울 필요는 없어요.',
    story: '토는 발을 편하게 내려놓을 수 있는 땅으로 그렸어요. 익숙한 물건에 제자리를 만들어주며 나만의 작은 베이스캠프를 꾸며보세요.' },
  { element: '금', emoji: '📎', name: '반짝이는 정리력', color: '은은한 실버', ability: '기준을 세우고 필요한 것을 골라내는 힘',
    items: ['은색 클립', '금속 펜', '체크리스트 카드'],
    mission: '오늘 끝낼 일 딱 하나에 동그라미를 쳐보세요. 완료하면 크게 체크해도 좋아요.',
    story: '금은 복잡한 것 사이에서 필요한 것을 또렷하게 고르는 이미지예요. 반짝이는 작은 소품을 마무리 버튼처럼 써보세요.' },
  { element: '수', emoji: '💧', name: '물결의 회복력', color: '잔잔한 파랑', ability: '잠깐 멈춰 관찰하고 생각을 이어가는 힘',
    items: ['파란 컵', '물결 키링', '남색 손수건'],
    mission: '화면을 잠깐 내려놓고 5분 쉬어보세요. 떠오르는 생각 한 줄만 적어도 충분해요.',
    story: '수는 서두르지 않고 흐르는 물의 이미지예요. 파란 소품을 잠시 쉬어가는 신호로 정하고 내 속도를 확인해보세요.' },
]

export function elementInventory(counts) {
  if (!Array.isArray(counts) || counts.length !== 5 || counts.some(value => !Number.isInteger(value) || value < 0 || value > 8) || ![6, 8].includes(counts.reduce((a, b) => a + b, 0))) {
    throw new Error('오행 분포를 확인해주세요.')
  }
  const lowest = Math.min(...counts)
  const highest = Math.max(...counts)
  return ELEMENT_STORIES.map((story, index) => ({ ...story, index, count: counts[index],
    lowest: counts[index] === lowest, highest: counts[index] === highest, empty: counts[index] === 0 }))
}

const DAILY_ROLES = {
  비견: { title: '내 페이스를 되찾는 날', messages: ['남의 속도보다 내 기준이 필요한 장면을 떠올려보세요.', '작은 결정 하나를 직접 내리는 주인공으로 하루를 시작해볼까요?'], work: '할 일 목록에서 내가 먼저 끝내고 싶은 것 하나를 골라보세요.', relationship: '의견이 다르면 결론부터 설득하기보다 내가 원하는 이유를 먼저 말해보세요.' },
  겁재: { title: '혼자보다 함께 판을 여는 날', messages: ['혼자 끌어안은 일에 같이할 사람을 떠올려보세요.', '작은 아이디어를 누군가와 주고받는 장면이 오늘의 테마예요.'], work: '협업할 일이 있다면 역할과 마감부터 짧게 맞춰보세요.', relationship: '같이하고 싶은 일이 있다면 부담 없는 제안 하나를 건네보세요.' },
  식신: { title: '좋아하는 일을 조금 키우는 날', messages: ['거창한 성과보다 손에 남는 작은 결과물에 집중해볼까요?', '익숙한 취미를 딱 10분 즐기는 장면을 떠올렸어요.'], work: '이미 잘하는 방식으로 작은 작업 하나를 마무리해보세요.', relationship: '함께 좋아하는 음식이나 취미로 편하게 대화를 열어보세요.' },
  상관: { title: '평소와 다른 표현을 꺼내는 날', messages: ['당연하게 하던 일에 다른 방법 하나를 더해볼까요?', '머릿속 아이디어에 짧은 이름을 붙이는 장면이 오늘의 테마예요.'], work: '바꾸고 싶은 것이 있다면 이유와 예시를 한 쌍으로 정리해보세요.', relationship: '솔직한 말 앞에 상대가 이해할 수 있는 상황 설명을 붙여보세요.' },
  편재: { title: '주변의 작은 기회를 줍는 날', messages: ['익숙한 공간에서 처음 눈에 들어오는 단서를 찾아볼까요?', '관심사를 넓히되 오늘 쓸 수 있는 시간 안에서 한 가지만 골라보세요.'], work: '새로 해보고 싶은 일을 메모하고, 당장 할 일과 나중 할 일을 나눠보세요.', relationship: '오랜만에 떠오른 사람에게 짧게 안부를 전해보세요.' },
  정재: { title: '작은 약속을 차곡차곡 쌓는 날', messages: ['한 번에 크게 바꾸기보다 지킬 수 있는 약속 하나를 정해볼까요?', '늘 하던 일을 편하게 끝내는 장면을 오늘의 테마로 골랐어요.'], work: '일정 사이에 여유 시간을 한 칸 넣고, 가장 작은 일부터 끝내보세요.', relationship: '함께 정한 약속을 확인하고 애매한 부분은 미리 물어보세요.' },
  편관: { title: '부담을 작은 도전으로 나누는 날', messages: ['신경 쓰이는 일을 첫 단계만 남겨 작게 나눠보세요.', '미뤄둔 일의 시작 버튼을 찾는 장면이 오늘의 테마예요.'], work: '어려운 일은 15분만 해보고 다음 단계를 정해보세요.', relationship: '무리해서 괜찮다고 하기보다 가능한 범위를 분명하게 말해보세요.' },
  정관: { title: '기준 하나로 하루를 정리하는 날', messages: ['모두를 만족시키려 하기보다 내가 지킬 약속 하나를 정해볼까요?', '해야 하는 일과 하고 싶은 일 사이의 선을 그어보세요.'], work: '오늘 꼭 필요한 기준 하나를 정하고 나머지는 여지를 남겨두세요.', relationship: '상대를 챙기기 전에 원하는 도움이 무엇인지 먼저 물어보세요.' },
  편인: { title: '낯선 관점에서 힌트를 찾는 날', messages: ['다른 분야의 이야기에서 작은 아이디어를 찾아볼까요?', '혼자 떠올린 생각을 간단한 그림으로 꺼내보는 날로 상상했어요.'], work: '막힌 일이 있다면 다른 사람이 쓰는 방법을 하나 구경해보세요.', relationship: '내가 이해한 뜻이 맞는지 짧은 질문으로 확인해보세요.' },
  정인: { title: '배운 것을 내 편으로 만드는 날', messages: ['전에 적어둔 메모에서 지금 쓸 수 있는 한 줄을 찾아보세요.', '새로운 것을 더 모으기보다 이미 아는 것을 편하게 정리해볼까요?'], work: '자료 하나를 다시 읽고 바로 써볼 수 있는 내용을 한 줄로 남겨보세요.', relationship: '조언이 먼저 떠올라도 상대의 이야기를 한 번 더 들어보세요.' },
}

const QUESTS = [
  '가방 안에서 안 쓰는 물건 하나를 꺼내기', '좋아하는 노래 한 곡을 끝까지 듣기',
  '오늘 고마웠던 일을 한 줄 적기', '미뤄둔 답장 하나를 편하게 보내기',
  '책상 위 물건 세 개만 제자리에 놓기', '처음 눈에 들어온 예쁜 색을 사진으로 남기기',
  '오늘 마무리한 일 하나에 체크하기', '내일의 나에게 짧은 응원 한 줄 남기기',
  '관심 가는 책이나 글을 5분 읽기', '오늘 꼭 하고 싶은 일 하나만 고르기',
  '창밖을 보며 화면에서 잠깐 눈 떼기', '마음에 드는 작은 소품 하나를 눈에 보이게 두기',
]

export function koreanDateKey(now = new Date()) {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) throw new Error('오늘 날짜를 확인해주세요.')
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

// Real calendar day + traditional stem relation; all advice is fixed editorial copy.
// Only already-derived character/counts are used. No birth input, network, storage or AI call.
export function dailyFortune(reading, now = new Date()) {
  const ownPillar = pillarForIndex(reading.characterIndex)
  const inventory = elementInventory(reading.counts)
  const dateKey = koreanDateKey(now)
  const [year, month, day] = dateKey.split('-').map(Number)
  const ordinal = Math.floor(Date.UTC(year, month - 1, day) / 86400000)
  const chart = lunarLibrary.Solar.fromYmdHms(year, month, day, 12, 0, 0).getLunar().getEightChar()
  chart.setSect(2)
  const dayPillar = chart.getDay()
  const role = tenGod(ownPillar[0], dayPillar[0])
  const story = DAILY_ROLES[role]
  const seed = ordinal + reading.characterIndex * 37 + reading.counts.reduce((sum, count, index) => sum + count * (index + 11), 0)
  const choose = (length, offset = 0) => ((seed + offset) % length + length) % length
  const candidates = inventory.filter(item => item.lowest)
  const item = candidates[choose(candidates.length)]
  return {
    version: DAILY_VERSION, dateKey, dayPillar, dayName: pillarName(dayPillar), role,
    title: story.title, message: story.messages[choose(story.messages.length, Math.floor(ordinal / 10))],
    work: story.work, relationship: story.relationship,
    mission: QUESTS[choose(QUESTS.length)], item: item.items[choose(item.items.length, 1)], color: item.color,
    element: item.element,
  }
}
