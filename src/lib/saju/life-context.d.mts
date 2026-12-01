import type { ContextualInterpretation } from './interpretation.mjs'
export type LifeContext = { activity: string; relationship: string; focus: string; twins: boolean }
export const ACTIVITY_OPTIONS: { value: string; label: string; scene: string }[]
export const RELATIONSHIP_OPTIONS: { value: string; label: string; story: string }[]
export const FOCUS_OPTIONS: { value: string; label: string; action: string; question: string }[]
export function lifeContextStory(input: LifeContext | undefined, analysis: ContextualInterpretation): {
  labels: string[]; paragraphs: { title: string; text: string }[]; reflection: string; twinsNote: string | null; basis: string;
} | null
