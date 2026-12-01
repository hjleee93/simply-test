import type { SajuReading } from './engine.mjs'
export const INTERPRETATION_VERSION: string
export type Source = { id: string; title: string; url: string; principle: string }
export const CLASSICAL_SOURCES: Source[]
export const HIDDEN_STEMS: string[][]
export type TenGod = '비견' | '겁재' | '식신' | '상관' | '편재' | '정재' | '편관' | '정관' | '편인' | '정인'
export type RoleProfile = { tag: string; trait: string; strength: string; caution: string; advice: string; mbti: string }
export const TEN_GOD_PROFILES: Record<TenGod, RoleProfile>
export function tenGod(dayStem: string, otherStem: string): TenGod
export type HiddenStem = { stem: string; role: TenGod; principal: boolean }
export type BasicInterpretation = {
  version: string; dayPillar: string; dayName: string; dayStem: string; stemName: string;
  polarity: string; element: string; classicalPhrase: string; image: string; hidden: HiddenStem[];
  principalRole: TenGod; tag: string; description: string; oneLiner: string;
  strengths: string[]; blindSpots: string[]; advice: string; mbtiAnalogy: string; mbtiReason: string; sources: string[];
}
export function basicInterpretation(index: number): BasicInterpretation
export type ContextualInterpretation = BasicInterpretation & {
  facets: { title: string; observed: string; role: TenGod; trait: string; strength: string; caution: string; advice: string }[];
  relations: ChartRelation[];
  complements: { title: string; observed: string; caution: string; advice: string }[];
  relationshipStory: { observed: string; trait: string; advice: string };
  visible: { position: string; stem: string; role: TenGod }[];
  branches: { position: string; branch: string; stems: HiddenStem[] }[];
  month: { branch: string; name: string; context: string; principalRole: TenGod; adaptation: string };
  rootPositions: string[];
  evidence: { rule: string; observed: string; source: string }[];
}
export function contextualInterpretation(reading: SajuReading): ContextualInterpretation
export type ChartRelation = { leftPosition: string; rightPosition: string; leftBranch: string; rightBranch: string; kind: 'harmony' | 'tension' }
export function compareChartContext(left: SajuReading, right: SajuReading): {
  observations: ChartRelation[]; leftRole: TenGod; rightRole: TenGod; story: string; advice: string; partial: boolean;
}
