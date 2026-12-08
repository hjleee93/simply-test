export type Gender = 'male' | 'female'

export type TestCategoryId = 'workplace' | 'relationship' | 'romance' | 'self'

export type TestScoringMode = 'category' | 'simple' | 'pattern'

export type TestResultTemplate =
  | 'category'
  | 'movie'
  | 'gender'
  | 'kkondae'
  | 'jinsang'
  | 'relationship'
  | 'company'
  | 'halloween'
  | 'meme'
  | 'sage'
  | 'saju'

/** pattern 채점 모드에서 결과 유형을 식별하는 id. 테스트마다 다른 유형 집합을 쓸 수 있다. */
export type PatternId = string

export type PatternScoreMap = Partial<Record<PatternId, number>>

export type ScoreCategory =
  | 'work'
  | 'money'
  | 'people'
  | 'growth'
  | 'workLifeBalance'

export type ScoreMap = Partial<Record<ScoreCategory, number>>

export type Answer = {
  id: string
  text: string
  scores?: ScoreMap
  score?: number
  patternScores?: PatternScoreMap
}

export type Question = {
  id: number
  question: string
  /** 시험지형 UI에서 크게 강조할 밈 이름/한 줄 */
  highlight?: string
  /** 질문 위에 보여줄 이미지. CDN URL 또는 / 로 시작하는 경로 */
  image?: string
  answers: Answer[]
  /** 상황 퀴즈의 대화 및 정답 해설. 기존 일반 테스트에는 영향 없음. */
  quiz?: {
    context: string
    messages: { who: string; text: string }[]
    correctAnswerId: string
    clue: string
    trap: string
    explanation: string
    action: string
    sources: { name: string; url: string }[]
  }
}

export type SajuCharacterData = {
  index: number
  pillar: string
  mbti: string
  interpretationVersion?: string
  sourceIds?: string[]
  /** 구형 데이터 호환용. 오행 개수를 성격 판정에 사용하지 않는다. */
  modifiers?: string[]
  elementStories?: string[]
  /** 6열 x 10행 시안. 개별 이미지가 있으면 개별 이미지를 우선한다. */
  atlasUrl: string
  atlasLayout?: 'original' | 'grid'
  good: number[]
  tension: number[]
}

export type TestResult = {
  saju?: SajuCharacterData
  id: string
  min: number
  max: number
  title: string
  emoji: string
  description: string
  keyword: string
  oneLiner?: string
  /** 결과 캐릭터 이미지. public 기준 경로 또는 http(s):// 이미지 URL. 없으면 /characters/{id}.png 시도 후 emoji 폴백 */
  characterImage?: string
  characteristics?: string[]
  warning?: string
  advice?: string
  shareText?: string
  strengths?: string[]
  blindSpots?: string[]
  situations?: string[]
  viralHint?: string
}

export type TestDefinition = {
  id: string
  title: string
  description: string
  category: TestCategoryId
  questions: Question[]
  results: TestResult[]
  scoringMode?: TestScoringMode
  resultTemplate?: TestResultTemplate
  requiresGender?: boolean
  thumbnailCharacter?: string
  /** 공유 카드 제목. 비어 있으면 title을 쓴다 */
  ogTitle?: string
  /** 공유용 og:image. 비어 있으면 thumbnailCharacter로 폴백 */
  ogImage?: string
  ogImageWidth?: number
  ogImageHeight?: number
  resultLabel?: string
  /** 문항당 최소 점수. 기본 1(1~4점), 꼰대 테스트처럼 0점부터면 0 */
  minScorePerAnswer?: number
  /** 공개 시각(ISO). 신규 배지·트렌딩 정렬에 쓴다 */
  publishAt?: string
  /** 상세 페이지 누적 조회수. 목록용으로만 채워진다 */
  viewCount?: number
}

export type SelectedAnswer = {
  answerId: string
  scores?: ScoreMap
  score?: number
  patternScores?: PatternScoreMap
}

export type TestAnswers = Record<number, SelectedAnswer>
