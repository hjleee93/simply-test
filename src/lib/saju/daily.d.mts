import type { ReadingCard } from './engine.mjs'
import type { TenGod } from './interpretation.mjs'
export const DAILY_VERSION: string
export type ElementStory = {
  element: string; emoji: string; name: string; color: string; ability: string;
  items: string[]; mission: string; story: string;
}
export const ELEMENT_STORIES: ElementStory[]
export type ElementInventoryItem = ElementStory & { index: number; count: number; lowest: boolean; highest: boolean; empty: boolean }
export function elementInventory(counts: number[]): ElementInventoryItem[]
export function koreanDateKey(now?: Date): string
export type DailyFortune = {
  version: string; dateKey: string; dayPillar: string; dayName: string; role: TenGod;
  title: string; message: string; work: string; relationship: string; mission: string;
  item: string; color: string; element: string;
}
export function dailyFortune(reading: ReadingCard, now?: Date): DailyFortune
