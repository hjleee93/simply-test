export const DUAL_TEST_ID = 'saju-main-vs-alt'
export const DUAL_THUMBNAIL = '/characters/saju-main-vs-alt/thumbnail-memoment-v3.png'
export const DUAL_THUMBNAIL_WEBP = '/characters/saju-main-vs-alt/thumbnail-memoment-v3.webp'
export const DUAL_THUMBNAIL_SIZE = 1000
export const DUAL_TITLE = '사주 본캐 vs 현실 부캐'
export const DUAL_DESCRIPTION = '사주 속 나는 이런데, 현실의 나는 어떨까? 생년월일시로 만나는 본캐와 일상 속 8가지 선택으로 찾는 부캐를 나란히 비교해요.'
export const DUAL_LAUNCH_AT = '2026-12-02T00:00:00.000Z'
export type DualScores = [number, number, number]
type Choice = { id: string; text: string; scores: DualScores }
type Scenario = { id: number; question: string; answers: Choice[] }
// 속도(실행/확인), 초점(과제/관계), 생각 정리(혼자/함께)를 섞어 묻는다. 선택지 한 개가 특정 부캐를 지정하지 않는다.
export const DUAL_QUESTIONS: Scenario[] = [
  { id: 1, question: '친구와 만났는데 가려던 곳이 갑자기 문을 닫았다. 나는?', answers: [
    { id: 'a', text: '일단 근처를 걸어본다. 괜찮은 곳이 눈에 들어올 것 같다.', scores: [2, 0, -1] },
    { id: 'b', text: '배고픈 사람부터 확인하고 다 같이 대안을 고른다.', scores: [1, 2, 2] },
    { id: 'c', text: '검색해서 영업 중인 곳 몇 개를 추려 보여준다.', scores: [-2, -2, -1] },
    { id: 'd', text: '오늘 꼭 하고 싶었던 게 뭔지 서로 다시 물어본다.', scores: [-1, 2, 1] },
  ] },
  { id: 2, question: '여럿이 이야기하던 아이디어가 꽤 괜찮다. 집에 돌아온 나는?', answers: [
    { id: 'a', text: '단톡방에 짧게 남겨서 이야기를 조금 더 이어간다.', scores: [0, 1, 2] },
    { id: 'b', text: '혼자 메모를 펼쳐서 해볼 수 있는 부분부터 적는다.', scores: [-1, -2, -2] },
    { id: 'c', text: '제일 작은 버전으로 바로 만들어본다.', scores: [2, -2, -1] },
    { id: 'd', text: '누가 어떤 부분에 신나 했는지 생각하며 정리한다.', scores: [-1, 2, -1] },
  ] },
  { id: 3, question: '모처럼 비어 있는 주말. 약속 제안이 두 개나 왔다.', answers: [
    { id: 'a', text: '이번 주 내 체력을 떠올리고 조금 생각할 시간을 달라고 한다.', scores: [-2, 0, -2] },
    { id: 'b', text: '사람들과 상의해 시간이나 동선을 맞춰본다.', scores: [-1, 2, 2] },
    { id: 'c', text: '지금 더 끌리는 쪽을 골라 먼저 답한다.', scores: [2, -1, 0] },
    { id: 'd', text: '둘 다 재미있을 것 같아서 가능한 조합부터 제안한다.', scores: [2, 1, 2] },
  ] },
  { id: 4, question: '친구가 새로 만든 것을 보여주며 “어때?”라고 묻는다.', answers: [
    { id: 'a', text: '어떤 느낌으로 만들었는지 먼저 이야기를 듣는다.', scores: [-1, 2, 1] },
    { id: 'b', text: '좋았던 부분과 더 다듬으면 좋을 부분을 바로 말한다.', scores: [2, -2, 1] },
    { id: 'c', text: '한 번 더 찬찬히 보고 생각을 정리해서 답한다.', scores: [-2, -1, -2] },
    { id: 'd', text: '제일 마음에 든 부분부터 반응하고 같이 아이디어를 보탠다.', scores: [1, 2, 2] },
  ] },
  { id: 5, question: '알림도 많고 할 일도 겹친 오후. 나는 보통?', answers: [
    { id: 'a', text: '동료나 친구와 짧게 상황을 나누면서 머릿속을 비운다.', scores: [0, 1, 2] },
    { id: 'b', text: '알림을 잠깐 끄고 가장 작은 일 하나를 끝낸다.', scores: [2, -2, -2] },
    { id: 'c', text: '무엇을 오늘까지 해야 하는지 목록을 다시 나눈다.', scores: [-2, -2, -1] },
    { id: 'd', text: '기다리는 사람들에게 먼저 상황을 알려두고 차례를 정한다.', scores: [-1, 2, 1] },
  ] },
  { id: 6, question: '관심 가던 취미 수업의 자리가 딱 하나 남았다.', answers: [
    { id: 'a', text: '후기와 준비물을 찾아보고 내 일정에 맞는지 확인한다.', scores: [-2, -2, -1] },
    { id: 'b', text: '혼자라도 한 번 해보고 싶어서 우선 신청한다.', scores: [2, -1, -2] },
    { id: 'c', text: '관심 있을 만한 사람에게 얘기하며 마음을 정한다.', scores: [-1, 1, 2] },
    { id: 'd', text: '신청하고 주변에도 이런 수업이 있다고 신나게 알린다.', scores: [2, 1, 2] },
  ] },
  { id: 7, question: '작은 모임을 준비하다 보니 아무도 맡지 않은 일이 남았다.', answers: [
    { id: 'a', text: '필요한 일을 적고 각자 편한 역할을 물어본다.', scores: [-1, 2, 2] },
    { id: 'b', text: '내가 바로 할 수 있는 부분부터 손을 댄다.', scores: [2, -1, -1] },
    { id: 'c', text: '빠진 조건이 더 없는지 먼저 훑어본다.', scores: [-2, -2, -1] },
    { id: 'd', text: '누가 이미 많이 맡았는지 보고 조용히 한 가지를 보탠다.', scores: [-1, 2, -2] },
  ] },
  { id: 8, question: '하루가 끝나고 머릿속에 생각이 많이 남았다. 오늘은?', answers: [
    { id: 'a', text: '편한 사람과 이야기를 주고받다가 정리가 된다.', scores: [1, 2, 2] },
    { id: 'b', text: '해야 할 것과 내려놓을 것을 혼자 적어본다.', scores: [-2, -2, -2] },
    { id: 'c', text: '짧게 산책하거나 다른 일을 하며 기분을 전환한다.', scores: [2, 0, -1] },
    { id: 'd', text: '말하지 못했던 마음이 무엇인지 조용히 돌아본다.', scores: [-1, 2, -2] },
  ] },
]

export const DUAL_AXES = [
  { name: '움직이는 속도', low: '확인한 뒤 출발', high: '움직이며 확인', same: '둘 다 편한 출발 속도가 닮았어요.', shift: '생각한 뒤 움직이는 모습과 먼저 해보는 모습이 서로 다른 장면에서 나와요.', mission: '처음 5분은 살펴보고, 다음 5분은 가장 작은 행동 하나를 해보세요.' },
  { name: '먼저 살피는 것', low: '일의 조건과 기준', high: '사람의 반응과 마음', same: '중요하게 보는 단서의 방향이 비슷해요.', shift: '캐릭터가 챙기는 기준에 현실의 배려가 더해지거나, 마음을 읽는 감각에 실행 기준이 더해져요.', mission: '“무엇을 할까?”와 “서로 괜찮을까?”를 한 번씩 따로 물어보세요.' },
  { name: '생각을 정리하는 방식', low: '혼자 정리한 뒤 공유', high: '함께 이야기하며 정리', same: '생각을 꺼내는 리듬이 닮아 있어요.', shift: '혼자 생각하는 시간과 함께 나누는 시간을 다르게 쓰는 모습이 보여요.', mission: '혼자 생각 한 줄을 적은 뒤, 편한 사람에게 한 문장으로 나눠보세요.' },
]

export const DUAL_PROFILES = [
  { id: 'quiet-planner', title: '혼자 몰입하는 설계자', index: 56, emoji: '🐵', line: '마음속 설계도가 완성되면 나만의 속도로 움직여요.', strength: '복잡한 일을 차분히 나누고 내 기준을 만드는 힘', caution: '생각이 길어질 때는 초안을 먼저 꺼내도 괜찮아요.' },
  { id: 'solo-fixer', title: '일단 해보는 해결사', index: 26, emoji: '🐯', line: '작게 시도해보면 다음 수가 보이는 쪽이에요.', strength: '막막한 상황에서도 직접 해보며 답을 찾는 추진력', caution: '다음 행동 전에 내 체력과 필요한 도움도 확인해보세요.' },
  { id: 'gentle-observer', title: '조용히 챙기는 관찰자', index: 19, emoji: '🐑', line: '작은 표정과 말 사이의 마음을 오래 기억해요.', strength: '상대의 필요와 미묘한 변화를 알아채는 세심함', caution: '배려할 때 내가 편한 방식도 함께 말해주세요.' },
  { id: 'quick-coordinator', title: '센스 있게 움직이는 조율사', index: 15, emoji: '🐰', line: '분위기를 살피고 지금 할 수 있는 배려를 먼저 골라요.', strength: '상황에 맞춰 빠르게 방법을 바꾸는 유연함', caution: '바로 맞춰주기 전에 내가 원하는 것도 하나 골라보세요.' },
  { id: 'steady-host', title: '흐름을 잡는 진행자', index: 16, emoji: '🐲', line: '이야기를 모아 모두가 따라올 수 있는 순서를 만들어요.', strength: '여러 의견을 실행 가능한 계획으로 묶는 정리력', caution: '정리한 계획에 다른 사람의 여유도 남겨주세요.' },
  { id: 'new-adventurer', title: '새 판을 여는 탐험가', index: 42, emoji: '🐴', line: '좋은 아이디어가 생기면 같이 해볼 첫 장면부터 열어요.', strength: '주저하던 일을 함께 시작하게 만드는 에너지', caution: '사람마다 출발 속도가 다르다는 점도 기억해주세요.' },
  { id: 'warm-connector', title: '편안함을 만드는 연결자', index: 35, emoji: '🐷', line: '서로의 마음이 놓이는 대화를 천천히 이어가요.', strength: '다른 의견 사이에서도 대화를 이어주는 포용력', caution: '좋은 분위기를 위해 불편한 마음까지 숨기지는 마세요.' },
  { id: 'bright-spark', title: '분위기를 밝히는 스파크', index: 57, emoji: '🐔', line: '마음이 움직이면 반응과 아이디어를 아낌없이 나눠요.', strength: '낯선 자리에도 온기를 더하는 생동감과 반응력', caution: '신나는 약속 사이에 혼자 쉬는 시간도 예약해보세요.' },
] as const
