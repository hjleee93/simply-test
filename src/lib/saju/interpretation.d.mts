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
  visible: { position: string; stem: string; role: TenGod }[];
  branches: { position: string; branch: string; stems: HiddenStem[] }[];
  month: { branch: string; name: string; context: string; principalRole: TenGod; adaptation: string };
  rootPositions: string[];
  evidence: { rule: string; observed: string; source: string }[];
}
export function contextualInterpretation(reading: SajuReading): ContextualInterpretation
