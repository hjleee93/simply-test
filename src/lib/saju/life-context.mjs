import { TEN_GOD_PROFILES } from './interpretation.mjs'

export const ACTIVITY_OPTIONS = [
  { value: 'student', label: '학생·수험생', scene: '공부 계획을 세우고 복습하거나 과제를 마무리하는 일상' },
  { value: 'employee', label: '직장인', scene: '업무의 우선순위를 정하고 동료와 역할을 맞추는 일상' },
  { value: 'business', label: '사업·자영업', scene: '고객과의 약속, 운영 일정과 여러 사람의 요청을 함께 챙기는 일상' },
  { value: 'freelance', label: '프리랜서·창작 활동', scene: '내 작업의 방향을 정하고 의뢰인과 마감·범위를 조율하는 일상' },
  { value: 'jobseeker', label: '취업·이직 준비', scene: '지원할 곳을 고르고 준비한 경험을 나만의 말로 정리하는 일상' },
  { value: 'home', label: '가사·돌봄', scene: '생활의 흐름을 만들고 가족의 필요와 내 시간을 함께 챙기는 일상' },
  { value: 'other', label: '그 밖의 활동·쉬는 중', scene: '나에게 필요한 속도를 찾고 하루의 작은 목표를 정하는 일상' },
]
export const RELATIONSHIP_OPTIONS = [
  { value: 'single', label: '현재 연애하지 않음', story: '새로운 인연을 서두르기보다 어떤 대화와 거리가 나를 편하게 하는지 적어보세요. 연애 여부와 별개로 친구와 가족에게 원하는 배려도 함께 떠올려볼 수 있어요.' },
  { value: 'dating', label: '연애 중', story: '상대가 나와 같은 방식으로 표현하지 않을 수 있어요. 자주 어긋나는 약속 하나를 골라 각자 기대한 것을 말해보면, 이 캐릭터의 관계 이야기를 일상에 연결하기 쉬워져요.' },
  { value: 'married', label: '결혼·동반 생활 중', story: '함께 지내는 일상에서는 애정과 역할 분담을 따로 이야기해보세요. 눈에 잘 보이지 않는 준비와 돌봄까지 누가 맡고 있는지 확인하는 대화가 도움이 될 수 있어요.' },
  { value: 'other', label: '그 밖의 관계 상황', story: '관계의 이름보다 지금 편안하게 지키고 싶은 거리와 약속을 살펴보세요. 내 이야기를 어떤 속도로 나누고 싶은지 말해보는 것부터 시작해도 좋아요.' },
]
export const FOCUS_OPTIONS = [
  { value: 'self', label: '나의 성향·장점', action: '최근 편하게 해낸 일 하나에서 어떤 준비와 도움이 있었는지 적어보세요.', question: '남의 평가를 빼고도 내가 좋아했던 내 모습은 무엇인가요?' },
  { value: 'work', label: '일·취업·이직', action: '지금 맡은 일과 앞으로 해보고 싶은 일을 나눠 적고, 이번 주 확인할 정보 하나만 골라보세요.', question: '불만의 중심은 일의 내용, 함께하는 사람, 일하는 방식 중 어디에 가까운가요?' },
  { value: 'study', label: '공부·시험', action: '공부 시간만 늘리기보다 기억이 잘 남았던 방법을 하나 골라 작은 복습 루틴으로 만들어보세요.', question: '지금 필요한 것은 새 내용을 늘리는 일인가요, 이미 본 내용을 확인하는 일인가요?' },
  { value: 'money', label: '돈·소비 습관', action: '최근 반복한 지출이나 돈과 관련한 약속 하나를 기록하고, 그때의 필요와 부담을 살펴보세요.', question: '내가 돈을 쓸 때 가장 지키고 싶은 기준은 무엇인가요?' },
  { value: 'love', label: '연애·가까운 관계', action: '서운했던 장면을 성격 이름으로 설명하기보다, 그때 기대했던 행동을 구체적으로 말해보세요.', question: '상대가 알아주길 기다리고 있지만 아직 말하지 않은 바람이 있나요?' },
  { value: 'people', label: '친구·동료·가족', action: '도와줄 수 있는 일과 어려운 일을 구분해서 알려주세요. 가까운 사이에도 부탁과 동의는 따로 확인해보면 좋아요.', question: '관계를 지키기 위해 내가 혼자 맡고 있는 역할은 무엇인가요?' },
  { value: 'rest', label: '휴식·생활의 균형', action: '쉬는 시간에 해야 할 일을 더 채우지 말고, 잠시 덜어낼 약속 하나를 골라보세요.', question: '지금 나를 가장 소모시키는 일과 다시 편안하게 만드는 일은 무엇인가요?' },
]

export function lifeContextStory(input, analysis) {
  if (!input) return null
  const groups = [['activity', ACTIVITY_OPTIONS], ['relationship', RELATIONSHIP_OPTIONS], ['focus', FOCUS_OPTIONS]]
  for (const [field, options] of groups) {
    if (input[field] && !options.some(item => item.value === input[field])) throw new Error('선택한 생활 상황을 확인해주세요.')
  }
  const activity = ACTIVITY_OPTIONS.find(item => item.value === input.activity)
  const relationship = RELATIONSHIP_OPTIONS.find(item => item.value === input.relationship)
  const focus = FOCUS_OPTIONS.find(item => item.value === input.focus)
  if (!activity && !relationship && !focus && !input.twins) return null
  const role = TEN_GOD_PROFILES[analysis.month.principalRole]
  const paragraphs = []
  if (activity) paragraphs.push({ title: activity.label + '의 일상에 연결하면',
    text: '이 캐릭터의 ‘' + role.trait + '’을 ' + activity.scene + '에 비춰 읽어보세요. ' + role.advice })
  if (relationship) paragraphs.push({ title: '지금의 관계에서 생각해볼 점', text: relationship.story })
  if (focus) paragraphs.push({ title: focus.label + '에서 해볼 작은 실천', text: focus.action })
  return {
    labels: [activity?.label, relationship?.label, focus?.label].filter(Boolean), paragraphs,
    reflection: focus?.question ?? '지금의 일상에서 이 캐릭터와 닮은 장면과 다른 장면을 하나씩 떠올려보세요.',
    twinsNote: input.twins ? '쌍둥이처럼 명식이 같아도 경험과 지금의 생활은 다를 수 있어요. 출생 순서로 캐릭터를 바꾸거나 운명을 나누지 않고, 입력한 현재 상황에 맞춰 읽을 거리를 더했어요.' : null,
    basis: '이야기에서 참고한 원국의 관계: 월지 본기 ' + analysis.month.principalRole + '. 직업·관계 상태·관심 분야는 직접 선택한 정보예요.',
  }
}
