import { BRANCHES, ELEMENTS, STEMS, STEM_NAMES, branchRelation, pillarForIndex, pillarName } from './engine.mjs'

export const INTERPRETATION_VERSION = 'classics-v1'

// 原文의 관찰 규칙과 서비스가 쓴 현대적 비유를 분리한다.
export const CLASSICAL_SOURCES = [
  { id: 'yuanhai-day', title: '연해자평 · 論日為主', url: 'https://zh.wikisource.org/wiki/淵海子平#論日為主', principle: '일간을 중심으로 다른 간지의 생극·음양 관계를 함께 살핀다.' },
  { id: 'yuanhai-hidden', title: '연해자평 · 又地支藏遁歌', url: 'https://zh.wikisource.org/wiki/淵海子平#又地支藏遁歌', principle: '지지마다 지장간을 배속한다. 본기는 대표 기운을 먼저 보여주는 표기이며 절입 후 날짜에 따른 사령을 계산한 값은 아니다.' },
  { id: 'ditiansui-stems', title: '적천수 · 天干論', url: 'https://zh.wikisource.org/wiki/滴天髓#天干論', principle: '열 천간의 서로 다른 물상을 캐릭터의 바탕 이미지로 참고한다.' },
  { id: 'sanming-seasons', title: '삼명통회 권2 · 論四時節氣', url: 'https://zh.wikisource.org/wiki/三命通會/卷二#论四时节气', principle: '태어난 절월의 계절 맥락을 확인한다. 계절 이름을 일간의 강약 점수로 바꾸지 않는다.' },
  { id: 'sanming-harmony', title: '삼명통회 권2 · 論支元六合', url: 'https://zh.wikisource.org/wiki/三命通會/卷二#论支元六合', principle: '자축·인해·묘술·진유·사신·오미의 육합 짝을 확인한다. 합화 성립이나 좋은 궁합을 자동 판정하지 않는다.' },
  { id: 'sanming-clash', title: '삼명통회 권2 · 論衝擊', url: 'https://zh.wikisource.org/wiki/三命通會/卷二#论冲击', principle: '여섯 칸 떨어진 지지의 충을 확인한다. 원문도 충의 길흉을 일괄 판단하지 않는다.' },
]

// 지장간 표기는 본기부터 배열한다. 歌訣의 나열 순서 자체를 본기 순서로 보지 않는다.
export const HIDDEN_STEMS = [
  ['癸'], ['己', '癸', '辛'], ['甲', '丙', '戊'], ['乙'],
  ['戊', '乙', '癸'], ['丙', '戊', '庚'], ['丁', '己'], ['己', '丁', '乙'],
  ['庚', '壬', '戊'], ['辛'], ['戊', '辛', '丁'], ['壬', '甲'],
]

const STEM_PROFILES = [
  ['甲木參天', '큰 나무', '방향을 세우고 시간을 들여 키워가는 모습', '정한 방향을 꾸준히 지키는 힘', '내 방식만 정답이라고 고집하지 않기'],
  ['乙木雖柔', '유연한 가지', '주변을 살피며 연결 지점을 찾는 모습', '상황에 맞춰 방법을 바꾸는 유연함', '맞춰주느라 내 바람까지 숨기지 않기'],
  ['丙火猛烈', '힘 있게 퍼지는 불빛', '생각을 밖으로 드러내고 장면을 밝히는 모습', '필요한 순간에 먼저 나서는 추진력', '내 속도와 상대의 속도를 구분하기'],
  ['丁火柔中', '가까이 비추는 온기', '하나의 관심을 오래 들여다보고 나누는 모습', '작은 변화까지 오래 살피는 집중력', '관심을 쏟은 만큼 쉴 시간도 남기기'],
  ['戊土固重', '두텁고 단단한 땅', '쉽게 흔들리지 않을 바탕을 만드는 모습', '일이 흔들릴 때 중심을 잡는 태도', '안정을 지키려다 변화를 전부 막지 않기'],
  ['中正蓄藏', '품고 기르는 흙', '필요한 것을 모아 일상을 돌보는 모습', '작은 필요를 알아채고 챙기는 세심함', '모든 사람의 몫을 혼자 떠안지 않기'],
  ['剛強為最', '힘을 가진 금속', '복잡한 상황에서 기준을 세우고 정리하는 모습', '결정을 미루지 않고 실행하는 힘', '분명하게 말하면서도 여지를 남기기'],
  ['溫潤而清', '맑게 다듬은 금속', '미세한 차이를 구별하고 완성도를 높이는 모습', '디테일과 취향을 선명하게 구분하는 감각', '작은 흠 때문에 완성한 것까지 지우지 않기'],
  ['周流不滯', '막히지 않고 흐르는 물', '여러 길을 비교하고 흐름을 연결하는 모습', '한 가지 답에 갇히지 않는 시야', '가능성을 살핀 뒤에는 선택 하나를 정하기'],
  ['達於天津', '스며들고 순환하는 물', '작은 단서를 관찰하고 생각을 깊게 잇는 모습', '겉으로 드러나지 않은 맥락을 살피는 관찰력', '생각을 충분히 했으면 작은 행동으로 옮기기'],
]

// 관계 이름은 전통 분류, trait/strength/advice/MBTI는 독립된 현대적 각색이다.
export const TEN_GOD_PROFILES = {
  비견: { tag: '내 길을 다지는', trait: '내 기준과 자율성을 지키는 장면', strength: '스스로 결정하고 책임지는 태도', caution: '혼자 해결해야 한다는 부담을 내려놓기', advice: '도움을 받는 것도 내 선택의 일부예요.', mbti: 'ISTP' },
  겁재: { tag: '함께 판을 여는', trait: '동료와 같은 무대에서 힘을 주고받는 장면', strength: '함께할 사람과 기회를 모으는 힘', caution: '함께하는 일에도 역할과 몫을 확인하기', advice: '같이 달리기 전에 각자의 페이스부터 맞춰보세요.', mbti: 'ESTP' },
  식신: { tag: '좋아하는 것을 키우는', trait: '익숙한 관심을 결과물로 천천히 만드는 장면', strength: '좋아하는 일을 지속하고 표현하는 꾸준함', caution: '편안한 방식에만 머물지 않기', advice: '편안한 루틴에 작은 새로움 하나를 더해보세요.', mbti: 'ISFP' },
  상관: { tag: '새롭게 표현하는', trait: '기존 방식을 질문하고 다른 표현을 시도하는 장면', strength: '당연한 것을 새롭게 보는 표현력', caution: '좋은 문제 제기도 전달 방식이 필요함을 기억하기', advice: '바꾸고 싶은 이유에 상대가 이해할 예시를 붙여보세요.', mbti: 'ENTP' },
  편재: { tag: '기회를 연결하는', trait: '밖에서 만난 자원과 사람을 연결하는 장면', strength: '주변의 기회를 찾아 움직이는 감각', caution: '여러 기회를 좇기 전에 여력을 점검하기', advice: '이번에 잡을 기회와 다음으로 미룰 기회를 나눠보세요.', mbti: 'ENFP' },
  정재: { tag: '차근차근 쌓아가는', trait: '눈앞의 자원을 정리하고 지속 가능한 계획을 세우는 장면', strength: '작은 약속과 계획을 실제로 쌓는 실행력', caution: '예측하지 못한 변수를 실패로 단정하지 않기', advice: '계획 안에 쉬는 시간과 여유분도 넣어보세요.', mbti: 'ISTJ' },
  편관: { tag: '도전에 응답하는', trait: '압박이 있는 상황에서 대응책을 찾는 장면', strength: '도망치고 싶은 일에도 대응하는 결단력', caution: '항상 긴장해야 잘하는 것은 아님을 기억하기', advice: '도전 뒤에 회복 시간을 예약해두세요.', mbti: 'ENTJ' },
  정관: { tag: '기준을 지켜가는', trait: '함께 지킬 약속과 역할을 분명히 하는 장면', strength: '신뢰할 수 있는 기준과 책임감', caution: '기대에 맞추다가 내 필요를 놓치지 않기', advice: '해야 하는 일 옆에 내가 원하는 일도 적어보세요.', mbti: 'ESTJ' },
  편인: { tag: '다르게 생각하는', trait: '익숙하지 않은 관점으로 혼자 탐색하는 장면', strength: '남과 다른 연결을 떠올리는 탐구력', caution: '혼자 이해한 생각을 상대도 알 것이라 여기지 않기', advice: '머릿속 아이디어를 짧은 예시 하나로 꺼내보세요.', mbti: 'INTP' },
  정인: { tag: '배움을 품는', trait: '이해하고 배운 것을 안전한 바탕으로 삼는 장면', strength: '배움을 정리하고 누군가를 돕는 태도', caution: '준비가 완벽해질 때까지 시작을 미루지 않기', advice: '충분히 배웠다면 작은 실험으로 확인해보세요.', mbti: 'INFJ' },
}

const MONTHS = [
  ['겨울 한가운데', '물을 비롯한 겨울의 계절 맥락'], ['겨울의 끝', '추위가 남은 계절의 전환점'],
  ['봄의 시작', '목의 생장 이미지가 펼쳐지는 초봄'], ['봄 한가운데', '봄의 생장 이미지가 뚜렷한 시기'],
  ['봄의 끝', '봄에서 다음 계절로 넘어가는 전환점'], ['여름의 시작', '화의 발산 이미지가 시작되는 초여름'],
  ['여름 한가운데', '여름의 열기와 발산 이미지가 뚜렷한 시기'], ['여름의 끝', '열기가 남은 계절의 전환점'],
  ['가을의 시작', '금의 수렴 이미지가 시작되는 초가을'], ['가을 한가운데', '가을의 수렴 이미지가 뚜렷한 시기'],
  ['가을의 끝', '가을에서 다음 계절로 넘어가는 전환점'], ['겨울의 시작', '수의 저장 이미지가 시작되는 초겨울'],
]

export function tenGod(dayStem, otherStem) {
  const day = STEMS.indexOf(dayStem)
  const other = STEMS.indexOf(otherStem)
  if (day < 0 || other < 0) throw new Error('십성을 계산할 천간을 확인해주세요.')
  const samePolarity = day % 2 === other % 2
  const distance = (Math.floor(other / 2) - Math.floor(day / 2) + 5) % 5
  return [samePolarity ? '비견' : '겁재', samePolarity ? '식신' : '상관',
    samePolarity ? '편재' : '정재', samePolarity ? '편관' : '정관',
    samePolarity ? '편인' : '정인'][distance]
}

export function basicInterpretation(index) {
  const dayPillar = pillarForIndex(index)
  const stemIndex = index % 10
  const stem = STEM_PROFILES[stemIndex]
  const hidden = HIDDEN_STEMS[index % 12].map((value, hiddenIndex) => ({
    stem: value, role: tenGod(dayPillar[0], value), principal: hiddenIndex === 0,
  }))
  const principalRole = hidden[0].role
  const role = TEN_GOD_PROFILES[principalRole]
  return {
    version: INTERPRETATION_VERSION,
    dayPillar, dayName: pillarName(dayPillar) + '일주', dayStem: dayPillar[0],
    stemName: STEM_NAMES[stemIndex] + ELEMENTS[Math.floor(stemIndex / 2)],
    polarity: stemIndex % 2 === 0 ? '양' : '음', element: ELEMENTS[Math.floor(stemIndex / 2)],
    classicalPhrase: stem[0], image: stem[1], hidden, principalRole,
    tag: role.tag,
    description: stem[1] + '의 물상을 ' + stem[2] + '으로 각색했어요. 일지 본기의 ' + principalRole + ' 관계는 ' + role.trait + '으로 표현했어요.',
    oneLiner: role.tag + ', ' + stem[1] + '을 닮은 캐릭터.',
    strengths: [stem[3], role.strength], blindSpots: [stem[4], role.caution], advice: role.advice,
    mbtiAnalogy: role.mbti,
    mbtiReason: principalRole + ' 관계를 ' + role.trait + '으로 각색한 뒤 붙인 편집상 비유예요. 고전의 MBTI 대응 규칙이나 실제 성격 검사 결과가 아니에요.',
    sources: ['yuanhai-day', 'yuanhai-hidden', 'ditiansui-stems'],
  }
}

export function contextualInterpretation(reading) {
  const basic = basicInterpretation(reading.characterIndex)
  const pillars = reading.pillars
  if (!Array.isArray(pillars) || pillars.length !== 4 || pillars[2] !== basic.dayPillar) throw new Error('사주 원국과 캐릭터 연결을 확인해주세요.')
  const monthBranch = BRANCHES.indexOf(pillars[1][1])
  if (monthBranch < 0) throw new Error('월지의 계절을 확인해주세요.')
  const positions = ['연간', '월간', '일간', '시간']
  const visible = [0, 1, 3].filter(position => pillars[position]).map(position => ({
    position: positions[position], stem: pillars[position][0], role: tenGod(basic.dayStem, pillars[position][0]),
  }))
  const branches = ['연지', '월지', '일지', '시지']
  const hidden = pillars.flatMap((pillar, position) => pillar ? [{
    position: branches[position], branch: pillar[1], stems: HIDDEN_STEMS[BRANCHES.indexOf(pillar[1])].map((stem, i) => ({
      stem, role: tenGod(basic.dayStem, stem), principal: i === 0,
    })),
  }] : [])
  const monthPrincipal = hidden.find(item => item.position === '월지').stems[0]
  const roots = hidden.filter(item => item.stems.some(value => Math.floor(STEMS.indexOf(value.stem) / 2) === Math.floor((reading.characterIndex % 10) / 2)))
  const facets = visible.map(item => ({
    title: ({ 연간: '사람들과 만나는 장면', 월간: '일을 풀어가는 장면', 시간: '혼자 쌓아가는 장면' })[item.position],
    observed: item.position + ' ' + item.stem + ' → ' + item.role,
    role: item.role, trait: TEN_GOD_PROFILES[item.role].trait,
    strength: TEN_GOD_PROFILES[item.role].strength,
    caution: TEN_GOD_PROFILES[item.role].caution,
    advice: TEN_GOD_PROFILES[item.role].advice,
  }))
  const relations = []
  for (let left = 0; left < hidden.length; left++) for (let right = left + 1; right < hidden.length; right++) {
    const a = hidden[left], b = hidden[right]
    const kind = branchRelation(a.branch, b.branch)
    if (kind) relations.push({ leftPosition: a.position, rightPosition: b.position, leftBranch: a.branch, rightBranch: b.branch, kind })
  }
  const monthRole = TEN_GOD_PROFILES[monthPrincipal.role]
  const hourFacet = facets.find(item => item.observed.startsWith('시간 '))
  const complements = [{ title: '일상의 균형', observed: '월지 본기 ' + monthPrincipal.stem + ' → ' + monthPrincipal.role,
    caution: monthRole.caution, advice: monthRole.advice }]
  if (hourFacet && hourFacet.role !== monthPrincipal.role) complements.push({ title: '내 페이스 챙기기', observed: hourFacet.observed,
    caution: hourFacet.caution, advice: hourFacet.advice })
  return {
    ...basic, visible, branches: hidden, facets, relations, complements,
    relationshipStory: {
      observed: '월지 본기 ' + monthPrincipal.role + ' · ' + visible.map(item => item.position + ' ' + item.role).join(' / '),
      trait: monthRole.trait + '을 관계 이야기의 중심으로 삼았어요. ' + (facets[0] ? facets[0].strength + '도 함께 떠올려볼 수 있어요.' : ''),
      advice: relations.some(item => item.kind === 'tension')
        ? '원국 안의 충은 서로 다른 리듬을 가진 캐릭터 설정으로 풀었어요. 급하게 결론을 내리기 전에 각자 원하는 속도를 말해보세요.'
        : '계산된 십성은 대화 소재로만 참고하고, 실제 관계에서는 상대가 원하는 도움을 직접 물어보세요.',
    },
    month: { branch: pillars[1][1], name: MONTHS[monthBranch][0], context: MONTHS[monthBranch][1], principalRole: monthPrincipal.role,
      adaptation: TEN_GOD_PROFILES[monthPrincipal.role].trait + '을 계절 카드의 표현 재료로 더했어요. 월지 본기의 십성 하나로 격국이나 용신을 정하지 않아요. 여기서 본기는 지지의 대표 기운이며, 절입 후 날짜에 따라 달리 살피는 사령(司令)을 계산한 값은 아니에요.' },
    rootPositions: roots.map(item => item.position),
    sources: [...basic.sources, 'sanming-seasons', 'sanming-harmony', 'sanming-clash'],
    evidence: [
      { rule: 'day-stem', observed: '일간 ' + basic.dayStem + ' · ' + basic.polarity + '의 ' + basic.element, source: 'ditiansui-stems' },
      { rule: 'day-branch-principal', observed: '일지 ' + basic.dayPillar[1] + '의 본기 ' + basic.hidden[0].stem + ' → ' + basic.principalRole, source: 'yuanhai-hidden' },
      { rule: 'month-context', observed: '월지 ' + pillars[1][1] + ' · ' + MONTHS[monthBranch][0], source: 'sanming-seasons' },
      { rule: 'visible-ten-gods', observed: visible.map(item => item.position + ' ' + item.stem + ' → ' + item.role).join(' / '), source: 'yuanhai-day' },
    ],
  }
}

// Compare all available branches rather than presenting two day branches as a full-chart verdict.
// No birth data, percentage, good/bad score or combined useful-god claim is produced.
export function compareChartContext(left, right) {
  const a = contextualInterpretation(left)
  const b = contextualInterpretation(right)
  const observations = []
  for (const first of a.branches) for (const second of b.branches) {
    const kind = branchRelation(first.branch, second.branch)
    if (kind) observations.push({ leftPosition: first.position, rightPosition: second.position,
      leftBranch: first.branch, rightBranch: second.branch, kind })
  }
  return {
    observations,
    leftRole: a.month.principalRole, rightRole: b.month.principalRole,
    story: '나는 ' + TEN_GOD_PROFILES[a.month.principalRole].trait + ', 친구는 ' + TEN_GOD_PROFILES[b.month.principalRole].trait + '으로 비유했어요.',
    advice: a.month.principalRole === b.month.principalRole
      ? '비슷한 표현을 가진 캐릭터여도 원하는 도움은 다를 수 있어요. 지금 필요한 것이 공감인지 해결인지 먼저 물어보세요.'
      : '각자 편한 방식부터 이야기해보세요. 한 사람의 속도를 두 사람의 기준으로 삼지 않는 연습이 좋아요.',
    partial: !left.knownTime || !right.knownTime || [...left.warnings, ...right.warnings].some(warning => warning.includes('절기') || warning.includes('절입')),
  }
}
