export type BirthInput = {
  date: string; time: string | null; calendar: 'solar' | 'lunar'; leapMonth: boolean;
  gender: 'male' | 'female'; dayBoundary: 'midnight' | 'zi';
}
export type ReadingCard = {
  version: string; characterIndex: number; counts: number[]; knownTime: boolean;
  dominant: number | null; shared?: boolean;
}
export type SajuReading = ReadingCard & {
  pillars: [string, string, string, string | null]; warnings: string[];
  solarDate: string; dayBoundary: BirthInput['dayBoundary']; flowDirection: '순행' | '역행';
}
export const STEMS: string[];
export const BRANCHES: string[];
export const STEM_NAMES: string[];
export const BRANCH_NAMES: string[];
export const ELEMENTS: string[];
export const CALCULATION_VERSION: string;
export function pillarForIndex(index: number): string;
export function pillarName(pillar: string): string;
export function pillarIndex(pillar: string): number;
export function elementCounts(pillars: (string | null)[]): number[];
export function dominantElement(counts: number[]): number | null;
export function calculateSaju(input: BirthInput): SajuReading;
export type Affinity = { kind: 'harmony' | 'tension' | 'support' | 'different'; reason: string };
export function characterAffinity(leftIndex: number, rightIndex: number): Affinity;
export function branchRelation(left: string, right: string): 'harmony' | 'tension' | null;
export function findCharacterMatches(index: number): { good: number[]; tension: number[] };
export function encodeReading(reading: ReadingCard): string;
export function decodeReading(search: string): (ReadingCard & { shared: true }) | null;
